"use client";

import { useEffect, useState } from "react";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

interface LocationPreset {
  id: string;
  name: string;
  lat: number;
  lon: number;
  elevation_m: number;
}

interface ClimateResponse {
  source?: string;
  location: { lat: number; lon: number; elevation_m?: number | null };
  annual_average_temperature_c: number;
  annual_average_solar_radiation_kwh_m2_day: number;
  note?: string;
  error?: string;
  raw_data?: {
    T2M?: Record<string, number>;
    ALLSKY_SFC_SW_DWN?: Record<string, number>;
  };
}

export default function Dashboard() {
  const [lat, setLat] = useState("34.1526"); // Leh, Ladakh
  const [lon, setLon] = useState("77.5771");
  const [locations, setLocations] = useState<LocationPreset[]>([]);
  const [climateData, setClimateData] = useState<ClimateResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchClimateData = async (targetLat = lat, targetLon = lon) => {
    const parsedLat = Number(targetLat);
    const parsedLon = Number(targetLon);
    if (Number.isNaN(parsedLat) || Number.isNaN(parsedLon)) {
      setError("Please enter valid numeric latitude and longitude coordinates.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/climate?lat=${encodeURIComponent(parsedLat)}&lon=${encodeURIComponent(parsedLon)}`);
      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        throw new Error(errBody?.detail || `API request failed with status ${res.status}`);
      }
      const data: ClimateResponse = await res.json();
      setClimateData(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to fetch climate data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch("/api/locations")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setLocations(data);
      })
      .catch(() => {});
    fetchClimateData("34.1526", "77.5771");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectPreset = (loc: LocationPreset) => {
    const nextLat = String(loc.lat);
    const nextLon = String(loc.lon);
    setLat(nextLat);
    setLon(nextLon);
    fetchClimateData(nextLat, nextLon);
  };

  const t2mMonthly = climateData?.raw_data?.T2M;
  const solarMonthly = climateData?.raw_data?.ALLSKY_SFC_SW_DWN;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-brand-text">Climate Intelligence Dashboard</h1>
          <p className="text-brand-muted text-sm mt-1">
            Live NASA POWER satellite climatology for temperature (T2M) and solar irradiance (ALLSKY_SFC_SW_DWN).
          </p>
        </div>
        {climateData?.source && (
          <span
            className={`text-xs font-mono px-3 py-1.5 rounded border self-start ${
              climateData.note
                ? "bg-amber-900/30 border-amber-700/50 text-amber-200"
                : "bg-emerald-950/40 border-emerald-500/40 text-emerald-300"
            }`}
          >
            {climateData.source}
          </span>
        )}
      </div>

      <div className="glass-panel p-6 rounded-lg max-w-3xl space-y-4">
        <h2 className="text-xl font-semibold text-brand-accent">Location Coordinates</h2>

        {locations.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {locations.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => selectPreset(loc)}
                className="px-3 py-1.5 text-xs rounded border border-brand-border bg-brand-surface hover:border-brand-accent hover:text-brand-accent transition-colors"
              >
                {loc.name}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm text-brand-muted mb-1">Latitude</label>
            <input
              type="text"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              className="w-full bg-brand-surface-light border border-brand-border rounded p-2 text-brand-text focus:border-brand-accent outline-none"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm text-brand-muted mb-1">Longitude</label>
            <input
              type="text"
              value={lon}
              onChange={(e) => setLon(e.target.value)}
              className="w-full bg-brand-surface-light border border-brand-border rounded p-2 text-brand-text focus:border-brand-accent outline-none"
            />
          </div>
        </div>
        <button
          onClick={() => fetchClimateData()}
          disabled={loading}
          className="w-full py-3 bg-brand-accent text-brand-bg font-bold rounded hover:bg-brand-accent-hover transition-colors shadow-[0_0_10px_rgba(0,229,255,0.2)] disabled:opacity-60"
        >
          {loading ? "Analyzing NASA Data..." : "Run Climate Analysis"}
        </button>
        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
      </div>

      {climateData && (
        <div className="space-y-6 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-panel p-6 rounded-lg border-t-4 border-brand-accent">
              <h3 className="text-sm text-brand-muted mb-2">Annual Avg Temperature</h3>
              <p className="text-4xl font-bold text-brand-text">{climateData.annual_average_temperature_c}°C</p>
            </div>
            <div className="glass-panel p-6 rounded-lg border-t-4 border-amber-400">
              <h3 className="text-sm text-brand-muted mb-2">Solar Radiation</h3>
              <p className="text-4xl font-bold text-brand-text">
                {climateData.annual_average_solar_radiation_kwh_m2_day}{" "}
                <span className="text-lg font-normal text-brand-muted">kWh/m²/day</span>
              </p>
            </div>
            <div className="glass-panel p-6 rounded-lg border-t-4 border-emerald-400">
              <h3 className="text-sm text-brand-muted mb-2">NASA Grid Elevation</h3>
              <p className="text-4xl font-bold text-brand-text">
                {climateData.location.elevation_m !== null && climateData.location.elevation_m !== undefined
                  ? `${climateData.location.elevation_m} m`
                  : "N/A"}
              </p>
            </div>
          </div>

          {climateData.note && (
            <div className="p-4 bg-amber-900/30 border border-amber-700/50 rounded text-amber-200 text-sm space-y-1">
              <p>Demo Reliability Notice: {climateData.note}</p>
              {climateData.error && <p className="text-xs font-mono text-amber-300/80">Detail: {climateData.error}</p>}
            </div>
          )}

          {t2mMonthly && solarMonthly && (
            <div className="glass-panel p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-brand-text mb-4">Monthly NASA POWER Climatology</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono text-brand-muted">
                  <thead className="border-b border-brand-border text-brand-text uppercase">
                    <tr>
                      <th className="py-2 pr-4">Metric</th>
                      {MONTHS.map((m) => (
                        <th key={m} className="py-2 px-2 text-right">{m}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border">
                    <tr>
                      <td className="py-3 pr-4 text-brand-accent font-semibold">Temp (°C)</td>
                      {MONTHS.map((m) => (
                        <td key={m} className="py-3 px-2 text-right text-brand-text">
                          {t2mMonthly[m] !== undefined ? t2mMonthly[m].toFixed(1) : "-"}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 text-amber-400 font-semibold">Solar (kWh/m²/d)</td>
                      {MONTHS.map((m) => (
                        <td key={m} className="py-3 px-2 text-right text-brand-text">
                          {solarMonthly[m] !== undefined ? solarMonthly[m].toFixed(2) : "-"}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
