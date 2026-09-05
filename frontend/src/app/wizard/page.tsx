"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function WizardPage() {
  const [step, setStep] = useState(1);
  const [locations, setLocations] = useState<any[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<any>(null);
  const [area, setArea] = useState(50);
  const [occupants, setOccupants] = useState(4);
  const [priority, setPriority] = useState("balanced");
  const [loading, setLoading] = useState(false);
  const [wizardResult, setWizardResult] = useState<any>(null);

  useEffect(() => {
    fetch("http://localhost:8000/api/locations")
      .then((res) => res.json())
      .then((data) => {
        setLocations(data);
        if (data.length > 0) setSelectedLocation(data[0]);
      })
      .catch(console.error);
  }, []);

  const generateDesign = async () => {
    if (!selectedLocation) return;
    setLoading(true);
    try {
      // 1. Run Optimization
      const optRes = await fetch("http://localhost:8000/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          area_sqm: area,
          outside_temp_c: selectedLocation.winter_min_temp_c,
          target_inside_temp_c: 20.0,
          priority: priority,
        }),
      });
      const optData = await optRes.json();
      const best = optData.best_recommendation;

      // 2. Run ROI Calculation (comparing against uninsulated baseline heat loss ~ 4500W)
      const roiRes = await fetch("http://localhost:8000/api/roi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heat_loss_watts: best.metrics.heat_loss_watts,
          uninsulated_heat_loss_watts: 4500.0,
          initial_cost_inr: best.metrics.estimated_cost_inr,
          heating_days_per_year: 150,
        }),
      });
      const roiData = await roiRes.json();

      setWizardResult({
        location: selectedLocation,
        optimization: optData,
        roi: roiData,
      });
      setStep(4); // Move to final report step
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-brand-text">Guided Shelter Design Assistant</h1>
        <p className="text-brand-muted mt-1">
          Automated 4-step wizard to design extreme climate shelters in under 2 minutes.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="flex items-center justify-between glass-panel p-4 rounded-lg text-sm">
        <div className={`flex items-center space-x-2 ${step >= 1 ? "text-brand-accent font-bold" : "text-brand-muted"}`}>
          <span className="w-6 h-6 rounded-full bg-brand-surface border border-current flex items-center justify-center">1</span>
          <span>Region</span>
        </div>
        <div className="h-0.5 w-12 bg-brand-border" />
        <div className={`flex items-center space-x-2 ${step >= 2 ? "text-brand-accent font-bold" : "text-brand-muted"}`}>
          <span className="w-6 h-6 rounded-full bg-brand-surface border border-current flex items-center justify-center">2</span>
          <span>Requirements</span>
        </div>
        <div className="h-0.5 w-12 bg-brand-border" />
        <div className={`flex items-center space-x-2 ${step >= 3 ? "text-brand-accent font-bold" : "text-brand-muted"}`}>
          <span className="w-6 h-6 rounded-full bg-brand-surface border border-current flex items-center justify-center">3</span>
          <span>Goal</span>
        </div>
        <div className="h-0.5 w-12 bg-brand-border" />
        <div className={`flex items-center space-x-2 ${step === 4 ? "text-brand-accent font-bold" : "text-brand-muted"}`}>
          <span className="w-6 h-6 rounded-full bg-brand-surface border border-current flex items-center justify-center">4</span>
          <span>Complete Report</span>
        </div>
      </div>

      {/* Step 1: Select Region */}
      {step === 1 && (
        <div className="glass-panel p-6 rounded-lg space-y-6">
          <h2 className="text-xl font-bold text-brand-accent">Step 1: Select Project Location</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {locations.map((loc) => (
              <div
                key={loc.id}
                onClick={() => setSelectedLocation(loc)}
                className={`p-4 rounded-lg border cursor-pointer transition-all ${
                  selectedLocation?.id === loc.id
                    ? "border-brand-accent bg-brand-accent/10 shadow-[0_0_12px_rgba(0,229,255,0.2)]"
                    : "border-brand-border bg-brand-surface hover:bg-brand-surface-light"
                }`}
              >
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-brand-text">{loc.name}</h3>
                  <span className="text-xs font-mono text-cyan-400">{loc.elevation_m}m Alt</span>
                </div>
                <p className="text-xs text-brand-muted mt-2">{loc.description}</p>
                <div className="mt-3 flex space-x-4 text-xs font-mono">
                  <span className="text-rose-400">Min: {loc.winter_min_temp_c}°C</span>
                  <span className="text-amber-400">Solar: {loc.solar_irradiance_kwh} kWh</span>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => setStep(2)}
            className="w-full py-3 bg-brand-accent text-brand-bg font-bold rounded hover:bg-brand-accent-hover transition-colors"
          >
            Continue to Requirements →
          </button>
        </div>
      )}

      {/* Step 2: Shelter Requirements */}
      {step === 2 && (
        <div className="glass-panel p-6 rounded-lg space-y-6">
          <h2 className="text-xl font-bold text-brand-accent">Step 2: Shelter Specifications</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-brand-muted mb-1">Floor Area: {area} m²</label>
              <input
                type="range"
                min="20"
                max="200"
                step="5"
                value={area}
                onChange={(e) => setArea(parseInt(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-sm text-brand-muted mb-1">Number of Occupants: {occupants} Persons</label>
              <input
                type="range"
                min="1"
                max="25"
                step="1"
                value={occupants}
                onChange={(e) => setOccupants(parseInt(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex space-x-4">
            <button
              onClick={() => setStep(1)}
              className="w-1/3 py-3 glass-panel text-brand-text font-bold rounded hover:bg-brand-surface-light"
            >
              ← Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="w-2/3 py-3 bg-brand-accent text-brand-bg font-bold rounded hover:bg-brand-accent-hover"
            >
              Continue to Optimization Goal →
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Priority */}
      {step === 3 && (
        <div className="glass-panel p-6 rounded-lg space-y-6">
          <h2 className="text-xl font-bold text-brand-accent">Step 3: Optimization Goal</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { id: "balanced", label: "Balanced", desc: "Best compromise between budget and winter warmth." },
              { id: "efficiency", label: "Thermal Maximum", desc: "Highest heat preservation for extreme sub-zero zones." },
              { id: "cost", label: "Budget First", desc: "Lowest upfront construction cost for rapid deployment." },
            ].map((p) => (
              <div
                key={p.id}
                onClick={() => setPriority(p.id)}
                className={`p-4 rounded-lg border cursor-pointer transition-all ${
                  priority === p.id
                    ? "border-brand-accent bg-brand-accent/10 shadow-[0_0_12px_rgba(0,229,255,0.2)]"
                    : "border-brand-border bg-brand-surface hover:bg-brand-surface-light"
                }`}
              >
                <h3 className="font-bold text-brand-text mb-1">{p.label}</h3>
                <p className="text-xs text-brand-muted">{p.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex space-x-4">
            <button
              onClick={() => setStep(2)}
              className="w-1/3 py-3 glass-panel text-brand-text font-bold rounded hover:bg-brand-surface-light"
            >
              ← Back
            </button>
            <button
              onClick={generateDesign}
              disabled={loading}
              className="w-2/3 py-3 bg-brand-accent text-brand-bg font-bold rounded hover:bg-brand-accent-hover shadow-[0_0_15px_rgba(0,229,255,0.3)]"
            >
              {loading ? "Generating AI Design Report..." : "⚡ Generate Complete Shelter Design"}
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Final Complete Report */}
      {step === 4 && wizardResult && (
        <div className="space-y-6">
          {/* Executive Summary Card */}
          <div className="glass-panel p-6 rounded-lg border-2 border-brand-accent space-y-4">
            <div className="flex justify-between items-center border-b border-brand-border pb-3">
              <h2 className="text-2xl font-bold text-brand-text">Generated Shelter Design Blueprint</h2>
              <span className="text-xs font-mono bg-brand-accent/20 text-brand-accent px-3 py-1 rounded">
                Location: {wizardResult.location.name}
              </span>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="bg-brand-surface p-3 rounded">
                <span className="text-xs text-brand-muted block">Wall Material</span>
                <span className="text-sm font-bold text-brand-text">{wizardResult.optimization.best_recommendation.configuration.wall}</span>
              </div>
              <div className="bg-brand-surface p-3 rounded">
                <span className="text-xs text-brand-muted block">Insulation Layer</span>
                <span className="text-sm font-bold text-brand-text">{wizardResult.optimization.best_recommendation.configuration.insulation}</span>
              </div>
              <div className="bg-brand-surface p-3 rounded">
                <span className="text-xs text-brand-muted block">Heat Loss Q(W)</span>
                <span className="text-sm font-bold text-brand-accent">{wizardResult.optimization.best_recommendation.metrics.heat_loss_watts} W</span>
              </div>
              <div className="bg-brand-surface p-3 rounded">
                <span className="text-xs text-brand-muted block">Total Est. Cost</span>
                <span className="text-sm font-bold text-emerald-400">₹{wizardResult.optimization.best_recommendation.metrics.estimated_cost_inr}</span>
              </div>
            </div>

            {/* Financial ROI & Fuel Savings Box */}
            <div className="bg-emerald-950/30 border border-emerald-500/40 p-4 rounded-lg space-y-2">
              <h3 className="text-emerald-300 font-bold text-sm">💡 Financial ROI & Heating Fuel Savings Summary</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-brand-muted">Kerosene Saved / Winter:</span>{" "}
                  <span className="font-mono text-emerald-300 font-bold">{wizardResult.roi.fuel_saved_liters_kerosene} Liters</span>
                </div>
                <div>
                  <span className="text-brand-muted">Annual Cost Savings:</span>{" "}
                  <span className="font-mono text-emerald-300 font-bold">₹{wizardResult.roi.annual_cost_savings_inr}</span>
                </div>
                <div>
                  <span className="text-brand-muted">Investment Payback Period:</span>{" "}
                  <span className="font-mono text-cyan-400 font-bold">{wizardResult.roi.payback_period_years} Years</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/3d-design" className="px-5 py-2.5 bg-brand-accent text-brand-bg font-bold rounded hover:bg-brand-accent-hover text-sm">
                🧊 Render in 3D CAD Viewer
              </Link>
              <Link href="/impact" className="px-5 py-2.5 glass-panel text-brand-text font-bold rounded hover:bg-brand-surface-light text-sm">
                📄 Export Official PDF Report
              </Link>
              <button onClick={() => setStep(1)} className="px-5 py-2.5 text-brand-muted text-sm hover:text-white">
                Start Over
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
