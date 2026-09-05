def calculate_thermal_resistance(thickness_m: float, k_value: float) -> float:
    """Calculate R-value (Thermal Resistance) = Thickness / Thermal Conductivity"""
    if k_value <= 0:
        return 0
    return thickness_m / k_value

def calculate_heat_loss(area_sqm: float, u_value: float, temp_inside_c: float, temp_outside_c: float) -> float:
    """Calculate Heat Loss Q (Watts) = U-value * Area * Delta T"""
    delta_t = temp_inside_c - temp_outside_c
    if delta_t < 0:
        return 0 # No heating required if outside is hotter
    return u_value * area_sqm * delta_t

def run_thermal_simulation(materials_data: dict, selected_wall_id: str, selected_roof_id: str, selected_insulation_id: str, area_sqm: float, temp_outside: float, temp_inside_target: float = 20.0):
    """
    Run a simplified thermal simulation for a given shelter configuration.
    Returns heat loss in Watts, total cost, and total eco score.
    """
    wall = next((m for m in materials_data["walls"] if m["id"] == selected_wall_id), materials_data["walls"][0])
    roof = next((m for m in materials_data["roofs"] if m["id"] == selected_roof_id), materials_data["roofs"][0])
    insulation = next((m for m in materials_data["insulation"] if m["id"] == selected_insulation_id), materials_data["insulation"][0])
    
    # Calculate R-values
    r_wall = calculate_thermal_resistance(wall["thickness_m"], wall["k_value"])
    r_roof = calculate_thermal_resistance(roof["thickness_m"], roof["k_value"])
    r_insulation = calculate_thermal_resistance(insulation["thickness_m"], insulation["k_value"])
    
    # Simplified assumptions:
    # 70% of area is wall, 30% is roof. Insulation applied to walls and roof.
    wall_area = area_sqm * 0.7
    roof_area = area_sqm * 0.3
    
    # Total R value for sections
    total_r_wall = r_wall + r_insulation
    total_r_roof = r_roof + (r_insulation * 0.5) # assume half insulation on roof for demo
    
    # U-values (U = 1/R)
    u_wall = 1 / total_r_wall if total_r_wall > 0 else 5.0 # fallback poor u-value
    u_roof = 1 / total_r_roof if total_r_roof > 0 else 5.0
    
    # Heat loss
    q_wall = calculate_heat_loss(wall_area, u_wall, temp_inside_target, temp_outside)
    q_roof = calculate_heat_loss(roof_area, u_roof, temp_inside_target, temp_outside)
    total_heat_loss_watts = q_wall + q_roof
    
    # Cost calculation
    total_cost = (wall["cost_per_sqm"] * wall_area) + (roof["cost_per_sqm"] * roof_area) + (insulation["cost_per_sqm"] * area_sqm)
    
    # Eco score average
    eco_score = (wall["eco_friendly_score"] + roof["eco_friendly_score"] + insulation["eco_friendly_score"]) / 3.0
    
    return {
        "configuration": {
            "wall": wall["name"],
            "roof": roof["name"],
            "insulation": insulation["name"]
        },
        "metrics": {
            "heat_loss_watts": round(total_heat_loss_watts, 2),
            "estimated_cost_inr": round(total_cost, 2),
            "eco_score": round(eco_score, 1),
            "u_value_wall": round(u_wall, 3),
            "u_value_roof": round(u_roof, 3)
        }
    }
