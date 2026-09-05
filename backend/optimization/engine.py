from simulation.thermal import run_thermal_simulation

def run_optimization(materials_data: dict, area_sqm: float, temp_outside: float, target_temp: float, priority: str = "balanced"):
    """
    Evaluates all combinations of Wall + Roof + Insulation.
    Priority can be: 'cost', 'efficiency', 'eco', or 'balanced'.
    """
    results = []
    
    # Generate all combinations
    for wall in materials_data["walls"]:
        for roof in materials_data["roofs"]:
            for ins in materials_data["insulation"]:
                
                # Run the simulation for this combo
                sim_result = run_thermal_simulation(
                    materials_data, 
                    wall["id"], 
                    roof["id"], 
                    ins["id"], 
                    area_sqm, 
                    temp_outside, 
                    target_temp
                )
                
                metrics = sim_result["metrics"]
                heat_loss = metrics["heat_loss_watts"]
                cost = metrics["estimated_cost_inr"]
                eco = metrics["eco_score"]
                
                # Simple normalization heuristics (lower is better for heat loss and cost)
                # Max expected heat loss ~5000W, Max expected cost ~100000 INR for 50sqm
                norm_heat_loss = min(heat_loss / 5000.0, 1.0)
                norm_cost = min(cost / 150000.0, 1.0)
                norm_eco = 1.0 - (eco / 10.0) # Invert so lower is better for the math below
                
                # Apply weights based on priority
                if priority == "cost":
                    score = (norm_cost * 0.6) + (norm_heat_loss * 0.3) + (norm_eco * 0.1)
                elif priority == "efficiency":
                    score = (norm_heat_loss * 0.7) + (norm_cost * 0.2) + (norm_eco * 0.1)
                elif priority == "eco":
                    score = (norm_eco * 0.6) + (norm_heat_loss * 0.3) + (norm_cost * 0.1)
                else: # balanced
                    score = (norm_heat_loss * 0.4) + (norm_cost * 0.4) + (norm_eco * 0.2)
                    
                results.append({
                    "wall_id": wall["id"],
                    "roof_id": roof["id"],
                    "insulation_id": ins["id"],
                    "configuration": sim_result["configuration"],
                    "metrics": metrics,
                    "score": round(score, 4) # Lower score is better
                })
                
    # Sort by score ascending (lowest score = best fit)
    results.sort(key=lambda x: x["score"])
    
    return {
        "priority": priority,
        "total_combinations_evaluated": len(results),
        "best_recommendation": results[0],
        "alternatives": results[1:4] # Next top 3
    }
