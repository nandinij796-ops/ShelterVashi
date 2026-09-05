"use client";

import { useState } from "react";

export default function Dashboard() {
  const [lat, setLat] = useState("34.1526"); // Leh, Ladakh
  const [lon, setLon] = useState("77.5771");
  const [climateData, setClimateData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchClimateData = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`http://localhost:8000/api/climate?lat=${lat}&lon=${lon}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setClimateData(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-brand-text">Climate Intelligence Dashboard</h1>
      
      <div className="glass-panel p-6 rounded-lg max-w-2xl space-y-4">
        <h2 className="text-xl font-semibold text-brand-accent">Location Coordinates</h2>
        <div className="flex space-x-4">
          <div className="flex-1">
            <label className="block text-sm text-brand-muted mb-1">Latitude</label>
            <input type="text" value={lat} onChange={(e) => setLat(e.target.value)} className="w-full bg-brand-surface-light border border-brand-border rounded p-2 text-brand-text focus:border-brand-accent outline-none" />
          </div>
          <div className="flex-1">
            <label className="block text-sm text-brand-muted mb-1">Longitude</label>
            <input type="text" value={lon} onChange={(e) => setLon(e.target.value)} className="w-full bg-brand-surface-light border border-brand-border rounded p-2 text-brand-text focus:border-brand-accent outline-none" />
          </div>
        </div>
        <button onClick={fetchClimateData} disabled={loading} className="w-full py-3 bg-brand-accent text-brand-bg font-bold rounded hover:bg-brand-accent-hover transition-colors shadow-[0_0_10px_rgba(0,229,255,0.2)]">
          {loading ? "Analyzing NASA Data..." : "Run Climate Analysis"}
        </button>
        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
      </div>

      {climateData && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
          <div className="glass-panel p-6 rounded-lg border-t-4 border-brand-accent">
            <h3 className="text-lg text-brand-muted mb-2">Annual Avg Temperature</h3>
            <p className="text-4xl font-bold text-brand-text">{climateData.annual_average_temperature_c}°C</p>
          </div>
          <div className="glass-panel p-6 rounded-lg border-t-4 border-amber-400">
            <h3 className="text-lg text-brand-muted mb-2">Solar Radiation</h3>
            <p className="text-4xl font-bold text-brand-text">{climateData.annual_average_solar_radiation_kwh_m2_day} <span className="text-lg font-normal text-brand-muted">kWh/m²/day</span></p>
          </div>
          {climateData.note && (
             <div className="col-span-1 md:col-span-2 p-4 bg-amber-900/30 border border-amber-700/50 rounded text-amber-200 text-sm">
               Demo Reliability Notice: {climateData.note}
             </div>
          )}
        </div>
      )}
    </div>
  );
}
