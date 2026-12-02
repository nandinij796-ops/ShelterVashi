from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
import json
import os
from simulation.thermal import run_thermal_simulation
from simulation.ansys_validation import run_ansys_validation
from simulation.roi import calculate_roi_and_fuel_savings
from optimization.engine import run_optimization

app = FastAPI(title="Sheetlawashi API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


def load_materials():
    file_path = os.path.join(os.path.dirname(__file__), "database", "materials.json")
    try:
        with open(file_path, "r") as f:
            return json.load(f)
    except FileNotFoundError:
        return {"error": "Material database not found"}


def load_locations():
    file_path = os.path.join(os.path.dirname(__file__), "database", "locations.json")
    try:
        with open(file_path, "r") as f:
            return json.load(f)
    except FileNotFoundError:
        return []


def _extract_annual_metric(series: dict) -> float | None:
    """Extract annual average value from a NASA POWER parameter dict, skipping -999 fill values."""
    if not isinstance(series, dict):
        return None
    ann = series.get("ANN")
    if isinstance(ann, (int, float)) and ann > -900:
        return round(float(ann), 2)
    monthly = [
        float(v)
        for k, v in series.items()
        if k != "ANN" and isinstance(v, (int, float)) and v > -900
    ]
    if monthly:
        return round(sum(monthly) / len(monthly), 2)
    return None


class AnalysisRequest(BaseModel):
    wall_id: str
    roof_id: str
    insulation_id: str
    area_sqm: float
    outside_temp_c: float
    target_inside_temp_c: float = 20.0


class OptimizationRequest(BaseModel):
    area_sqm: float
    outside_temp_c: float
    target_inside_temp_c: float = 20.0
    priority: str = "balanced"


class AnsysValidationRequest(BaseModel):
    length_m: float = 8.0
    width_m: float = 6.0
    height_m: float = 3.2
    k_wall: float = 0.16
    temp_inside_c: float = 20.0
    temp_outside_c: float = -5.2
    python_heat_loss_w: float = 1250.0


class RoiRequest(BaseModel):
    heat_loss_watts: float
    uninsulated_heat_loss_watts: float
    initial_cost_inr: float
    heating_days_per_year: int = 150


@app.get("/")
def read_root():
    return {"status": "ok", "message": "Sheetlawashi Backend is running"}


@app.get("/api/materials")
def get_materials():
    return load_materials()


@app.get("/api/locations")
def get_locations():
    return load_locations()


@app.get("/api/climate")
async def get_climate_data(lat: float, lon: float):
    if not (-90.0 <= lat <= 90.0) or not (-180.0 <= lon <= 180.0):
        raise HTTPException(status_code=400, detail="Latitude must be between -90 and 90, and Longitude between -180 and 180.")

    url = "https://power.larc.nasa.gov/api/temporal/climatology/point"
    params = {
        "parameters": "T2M,ALLSKY_SFC_SW_DWN",
        "community": "RE",
        "longitude": lon,
        "latitude": lat,
        "format": "JSON",
    }
    headers = {"User-Agent": "Sheetlawashi/1.0"}
    transport = httpx.AsyncHTTPTransport(local_address="0.0.0.0", retries=2)

    async with httpx.AsyncClient(timeout=25.0, follow_redirects=True, transport=transport) as client:
        try:
            response = await client.get(url, params=params, headers=headers)
            response.raise_for_status()
            data = response.json()

            params_data = data.get("properties", {}).get("parameter", {})
            t2m_data = params_data.get("T2M", {})
            solar_data = params_data.get("ALLSKY_SFC_SW_DWN", {})

            annual_temp = _extract_annual_metric(t2m_data)
            annual_solar = _extract_annual_metric(solar_data)

            if annual_temp is None or annual_solar is None:
                raise ValueError("NASA POWER returned missing/fill climate values for these coordinates.")

            coords = data.get("geometry", {}).get("coordinates", [])
            elevation_m = round(float(coords[2]), 1) if len(coords) >= 3 else None

            return {
                "source": "NASA POWER API (Live)",
                "location": {"lat": lat, "lon": lon, "elevation_m": elevation_m},
                "annual_average_temperature_c": annual_temp,
                "annual_average_solar_radiation_kwh_m2_day": annual_solar,
                "raw_data": params_data,
            }
        except Exception as e:
            return {
                "source": "Fallback Demo Data",
                "location": {"lat": lat, "lon": lon, "elevation_m": None},
                "annual_average_temperature_c": -5.2,
                "annual_average_solar_radiation_kwh_m2_day": 4.5,
                "note": "Failed to reach NASA API. Returning reliable fallback demo data.",
                "error": str(e),
                "raw_data": {},
            }


@app.post("/api/analyze")
def analyze_shelter(req: AnalysisRequest):
    materials = load_materials()
    if "error" in materials:
        raise HTTPException(status_code=500, detail="Materials DB not found")

    result = run_thermal_simulation(
        materials_data=materials,
        selected_wall_id=req.wall_id,
        selected_roof_id=req.roof_id,
        selected_insulation_id=req.insulation_id,
        area_sqm=req.area_sqm,
        temp_outside=req.outside_temp_c,
        temp_inside_target=req.target_inside_temp_c,
    )
    return result


@app.post("/api/optimize")
def optimize_shelter(req: OptimizationRequest):
    materials = load_materials()
    if "error" in materials:
        raise HTTPException(status_code=500, detail="Materials DB not found")

    result = run_optimization(
        materials_data=materials,
        area_sqm=req.area_sqm,
        temp_outside=req.outside_temp_c,
        target_temp=req.target_inside_temp_c,
        priority=req.priority,
    )
    return result


@app.post("/api/ansys/validate")
def validate_with_ansys(req: AnsysValidationRequest):
    return run_ansys_validation(
        length_m=req.length_m,
        width_m=req.width_m,
        height_m=req.height_m,
        k_wall=req.k_wall,
        temp_inside_c=req.temp_inside_c,
        temp_outside_c=req.temp_outside_c,
        python_heat_loss_w=req.python_heat_loss_w,
    )


@app.post("/api/roi")
def calculate_roi(req: RoiRequest):
    return calculate_roi_and_fuel_savings(
        heat_loss_watts=req.heat_loss_watts,
        uninsulated_heat_loss_watts=req.uninsulated_heat_loss_watts,
        initial_cost_inr=req.initial_cost_inr,
        heating_days_per_year=req.heating_days_per_year,
    )
