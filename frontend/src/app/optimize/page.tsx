"use client";

import { useState } from "react";

export default function OptimizePage() {
  const [area, setArea] = useState("50");
  const [outsideTemp, setOutsideTemp] = useState("-5.2"); // Ladakh avg temp
  const [priority, setPriority] = useState("balanced");
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const runOptimization = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          area_sqm: parseFloat(area),
          outside_temp_c: parseFloat(outsideTemp),
          target_inside_temp_c: 20.0,
          priority: priority
        })
      });
      const data = await res.json();
      setResults(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-brand-text">Shelter Design Optimization Engine</h1>
        <p className="text-brand-muted mt-1">Multi-objective analysis for extreme climate efficiency.</p>
      </div>

      {/* Input Parameters */}
      <div className="glass-panel p-6 rounded-lg space-y-6">
        <h2 className="text-xl font-semibold text-brand-accent">Design Parameters</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-brand-muted mb-1">Shelter Floor Area (m²)</label>
            <input type="number" value={area} onChange={(e) => setArea(e.target.value)} className="w-full bg-brand-surface-light border border-brand-border rounded p-2 text-brand-text focus:border-brand-accent outline-none" />
          </div>
          <div>
            <label className="block text-sm text-brand-muted mb-1">Ext. Design Temp (°C)</label>
            <input type="number" value={outsideTemp} onChange={(e) => setOutsideTemp(e.target.value)} className="w-full bg-brand-surface-light border border-brand-border rounded p-2 text-brand-text focus:border-brand-accent outline-none" />
          </div>
          <div>
            <label className="block text-sm text-brand-muted mb-1">Optimization Goal</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full bg-brand-surface-light border border-brand-border rounded p-2 text-brand-text focus:border-brand-accent outline-none">
              <option value="balanced">Balanced (Cost + Thermal + Eco)</option>
              <option value="efficiency">Maximum Thermal Efficiency</option>
              <option value="cost">Minimum Cost</option>
              <option value="eco">Maximum Eco-Score</option>
            </select>
          </div>
        </div>
        <button onClick={runOptimization} disabled={loading} className="w-full py-3 bg-brand-accent text-brand-bg font-bold rounded hover:bg-brand-accent-hover transition-colors shadow-[0_0_15px_rgba(0,229,255,0.25)]">
          {loading ? "Evaluating Configurations..." : "Run Multi-Objective Optimization"}
        </button>
      </div>

      {/* Results Display */}
      {results && (
        <div className="space-y-6">
          {/* Best Recommendation Card */}
          <div className="glass-panel p-6 rounded-lg border-2 border-brand-accent relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-brand-accent text-brand-bg font-bold text-xs uppercase px-3 py-1 rounded-bl">
              Best Recommendation
            </div>
            
            <h2 className="text-2xl font-bold text-brand-text mb-4">Optimal Shelter System</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-brand-surface-light p-4 rounded border border-brand-border">
                <span className="text-xs text-brand-muted block uppercase tracking-wider">Wall Material</span>
                <span className="text-lg font-semibold text-brand-text">{results.best_recommendation.configuration.wall}</span>
              </div>
              <div className="bg-brand-surface-light p-4 rounded border border-brand-border">
                <span className="text-xs text-brand-muted block uppercase tracking-wider">Roof System</span>
                <span className="text-lg font-semibold text-brand-text">{results.best_recommendation.configuration.roof}</span>
              </div>
              <div className="bg-brand-surface-light p-4 rounded border border-brand-border">
                <span className="text-xs text-brand-muted block uppercase tracking-wider">Insulation Layer</span>
                <span className="text-lg font-semibold text-brand-text">{results.best_recommendation.configuration.insulation}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center border-t border-brand-border pt-4">
              <div>
                <span className="text-sm text-brand-muted block">Est. Heat Loss</span>
                <span className="text-2xl font-bold text-brand-accent">{results.best_recommendation.metrics.heat_loss_watts} W</span>
              </div>
              <div>
                <span className="text-sm text-brand-muted block">Est. Material Cost</span>
                <span className="text-2xl font-bold text-emerald-400">₹{results.best_recommendation.metrics.estimated_cost_inr}</span>
              </div>
              <div>
                <span className="text-sm text-brand-muted block">Eco-Score</span>
                <span className="text-2xl font-bold text-amber-400">{results.best_recommendation.metrics.eco_score} / 10</span>
              </div>
            </div>
          </div>

          {/* Alternatives Table */}
          <div className="glass-panel p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-brand-text mb-4">Ranked Alternatives</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-brand-muted">
                <thead className="border-b border-brand-border text-brand-text uppercase text-xs">
                  <tr>
                    <th className="py-2">Rank</th>
                    <th className="py-2">Wall</th>
                    <th className="py-2">Roof</th>
                    <th className="py-2">Insulation</th>
                    <th className="py-2">Heat Loss (W)</th>
                    <th className="py-2">Cost (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {results.alternatives.map((alt: any, idx: number) => (
                    <tr key={idx} className="hover:bg-brand-surface-light/50">
                      <td className="py-3 font-bold text-brand-text">#{idx + 2}</td>
                      <td className="py-3">{alt.configuration.wall}</td>
                      <td className="py-3">{alt.configuration.roof}</td>
                      <td className="py-3">{alt.configuration.insulation}</td>
                      <td className="py-3 text-brand-text">{alt.metrics.heat_loss_watts} W</td>
                      <td className="py-3 text-brand-text">₹{alt.metrics.estimated_cost_inr}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
