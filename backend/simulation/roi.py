def calculate_roi_and_fuel_savings(
    heat_loss_watts: float,
    uninsulated_heat_loss_watts: float,
    initial_cost_inr: float,
    heating_days_per_year: int = 150
):
    """
    Calculates Kerosene/Diesel fuel savings and Financial ROI payback period.
    - Kerosene heating value: ~10.4 kWh/liter (~37.4 MJ/liter)
    - Kerosene cost in remote Ladakh: ~₹85/liter
    """
    # Hours of heating needed per winter season (150 days * 24 hours)
    heating_hours = heating_days_per_year * 24
    
    # Energy required in kWh
    energy_saved_kwh_per_year = ((uninsulated_heat_loss_watts - heat_loss_watts) * heating_hours) / 1000.0
    if energy_saved_kwh_per_year < 0:
        energy_saved_kwh_per_year = 0

    # Fuel equivalent saved (1 liter kerosene = ~10.4 kWh thermal output at 75% stove efficiency -> ~7.8 kWh usable)
    usable_kwh_per_liter = 7.8
    fuel_saved_liters = energy_saved_kwh_per_year / usable_kwh_per_liter
    
    fuel_cost_per_liter = 85.0 # INR
    annual_cost_savings_inr = fuel_saved_liters * fuel_cost_per_liter
    
    # Payback period in years
    payback_years = (initial_cost_inr / annual_cost_savings_inr) if annual_cost_savings_inr > 0 else 0
    
    # 10-year Net Savings
    ten_year_savings_inr = (annual_cost_savings_inr * 10) - initial_cost_inr

    return {
        "annual_energy_saved_kwh": round(energy_saved_kwh_per_year, 1),
        "fuel_saved_liters_kerosene": round(fuel_saved_liters, 1),
        "annual_cost_savings_inr": round(annual_cost_savings_inr, 2),
        "payback_period_years": round(payback_years, 1),
        "ten_year_net_savings_inr": round(ten_year_savings_inr, 2),
        "co2_emissions_reduced_kg": round(fuel_saved_liters * 2.54, 1) # ~2.54 kg CO2 per liter
    }
