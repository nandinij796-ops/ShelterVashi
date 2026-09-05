"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const Shelter3DCanvas = dynamic(() => import("@/components/Shelter3DCanvas"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[450px] glass-panel rounded-lg flex items-center justify-center text-brand-muted">
      <div className="flex items-center space-x-3">
        <div className="w-4 h-4 rounded-full bg-brand-accent animate-ping" />
        <span>Initializing 3D Render Engine...</span>
      </div>
    </div>
  ),
});

export default function ThreeDDesignPage() {
  const [length, setLength] = useState(8);
  const [width, setWidth] = useState(6);
  const [height, setHeight] = useState(3.2);
  const [roofStyle, setRoofStyle] = useState<"gabled" | "flat" | "slanted">("gabled");
  const [wallMaterial, setWallMaterial] = useState("aac");
  const [roofMaterial, setRoofMaterial] = useState("mud_timber");
  const [solarPanels, setSolarPanels] = useState(4);
  const [heatMapMode, setHeatMapMode] = useState(false);
  const [moduleType, setModuleType] = useState<"single" | "dual_lshape" | "tri_cluster">("single");

  // ANSYS Validation Modal State
  const [ansysData, setAnsysData] = useState<any>(null);
  const [ansysLoading, setAnsysLoading] = useState(false);
  const [showAnsysModal, setShowAnsysModal] = useState(false);

  // Derived specs
  const podMultiplier = moduleType === "tri_cluster" ? 2.4 : moduleType === "dual_lshape" ? 1.75 : 1.0;
  const floorArea = (length * width * podMultiplier).toFixed(0);
  const volume = (parseFloat(floorArea) * height).toFixed(0);
  const estSolarKwh = (solarPanels * 1.6).toFixed(1);
  const estHeatLoss = (parseFloat(floorArea) * 22).toFixed(0);

  const runAnsysValidation = async () => {
    setAnsysLoading(true);
    setShowAnsysModal(true);
    try {
      const res = await fetch("http://localhost:8000/api/ansys/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          length_m: length,
          width_m: width,
          height_m: height,
          k_wall: wallMaterial === "aac" ? 0.16 : 0.75,
          temp_inside_c: 20.0,
          temp_outside_c: -5.2,
          python_heat_loss_w: parseFloat(estHeatLoss),
        }),
      });
      const data = await res.json();
      setAnsysData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setAnsysLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-brand-text">3D Modular Shelter Generator</h1>
          <p className="text-brand-muted mt-1">
            Real-time 3D CAD visualization, modular pod assembly, and ANSYS FEA thermal validation.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setHeatMapMode(!heatMapMode)}
            className={`px-4 py-2 text-sm font-semibold rounded-md transition-all ${
              heatMapMode
                ? "bg-rose-500 text-white shadow-[0_0_12px_rgba(244,63,94,0.5)]"
                : "glass-panel text-brand-text hover:bg-brand-surface-light"
            }`}
          >
            {heatMapMode ? "🔥 Heat-Loss Thermal View (Active)" : "👁 Natural Texture View"}
          </button>
          <button
            onClick={runAnsysValidation}
            className="px-4 py-2 text-sm font-semibold rounded-md bg-amber-500/20 border border-amber-500/50 text-amber-300 hover:bg-amber-500 hover:text-black transition-all"
          >
            ⚡ Run ANSYS / PyAnsys FEA
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Controls Sidebar */}
        <div className="glass-panel p-6 rounded-lg space-y-6 lg:col-span-1">
          <h2 className="text-xl font-bold text-brand-accent border-b border-brand-border pb-3">
            Modular Parameters
          </h2>

          {/* Modular Pod Layout Selector */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-brand-muted font-bold mb-2">
              Modular Architecture Configuration
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "single", label: "Single Pod" },
                { id: "dual_lshape", label: "Dual L-Pod" },
                { id: "tri_cluster", label: "Tri-Cluster" },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setModuleType(m.id as any)}
                  className={`py-2 px-1 text-xs font-bold rounded border transition-all text-center ${
                    moduleType === m.id
                      ? "bg-brand-accent text-brand-bg border-brand-accent shadow-[0_0_10px_rgba(0,229,255,0.3)]"
                      : "bg-brand-surface border-brand-border text-brand-muted hover:text-white"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Dimensions */}
          <div className="space-y-4 border-t border-brand-border pt-4">
            <h3 className="text-xs uppercase tracking-wider text-brand-muted font-bold">Pod Dimensions</h3>
            <div>
              <div className="flex justify-between text-sm text-brand-text mb-1">
                <span>Length</span>
                <span className="font-mono text-brand-accent">{length} m</span>
              </div>
              <input
                type="range"
                min="4"
                max="14"
                step="0.5"
                value={length}
                onChange={(e) => setLength(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm text-brand-text mb-1">
                <span>Width</span>
                <span className="font-mono text-brand-accent">{width} m</span>
              </div>
              <input
                type="range"
                min="4"
                max="10"
                step="0.5"
                value={width}
                onChange={(e) => setWidth(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm text-brand-text mb-1">
                <span>Height</span>
                <span className="font-mono text-brand-accent">{height} m</span>
              </div>
              <input
                type="range"
                min="2.5"
                max="4.5"
                step="0.1"
                value={height}
                onChange={(e) => setHeight(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Roof & Materials */}
          <div className="space-y-4 border-t border-brand-border pt-4">
            <h3 className="text-xs uppercase tracking-wider text-brand-muted font-bold">Materials & Roof</h3>

            <div>
              <label className="block text-sm text-brand-muted mb-1">Roof Geometry</label>
              <select
                value={roofStyle}
                onChange={(e) => setRoofStyle(e.target.value as any)}
                className="w-full bg-brand-surface-light border border-brand-border rounded p-2 text-brand-text text-sm focus:border-brand-accent outline-none"
              >
                <option value="gabled">Gabled (Pitched Roof - Fitted)</option>
                <option value="flat">Flat Reinforced Roof</option>
                <option value="slanted">Monopitch Slanted</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-brand-muted mb-1">Wall Material</label>
              <select
                value={wallMaterial}
                onChange={(e) => setWallMaterial(e.target.value)}
                className="w-full bg-brand-surface-light border border-brand-border rounded p-2 text-brand-text text-sm focus:border-brand-accent outline-none"
              >
                <option value="aac">AAC Prefab Blocks (High R-Value)</option>
                <option value="mud">Traditional Stabilized Earthen Brick</option>
                <option value="stone">Granite Stone Masonry</option>
              </select>
            </div>
          </div>

          {/* Renewables */}
          <div className="space-y-4 border-t border-brand-border pt-4">
            <h3 className="text-xs uppercase tracking-wider text-brand-muted font-bold">Rooftop Renewables</h3>
            <div>
              <div className="flex justify-between text-sm text-brand-text mb-1">
                <span>Solar Array</span>
                <span className="font-mono text-brand-accent">{solarPanels} Panels</span>
              </div>
              <input
                type="range"
                min="0"
                max="8"
                step="1"
                value={solarPanels}
                onChange={(e) => setSolarPanels(parseInt(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* 3D Canvas & Engineering Metrics */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-2 rounded-lg relative overflow-hidden h-[500px]">
            <div className="absolute top-4 left-4 z-10 bg-brand-surface/80 backdrop-blur border border-brand-border px-3 py-1.5 rounded text-xs text-brand-muted flex items-center space-x-2">
              <span>🖱 Left Click + Drag to Rotate | Scroll to Zoom</span>
            </div>

            <Shelter3DCanvas
              length={length}
              width={width}
              height={height}
              roofStyle={roofStyle}
              wallMaterial={wallMaterial}
              roofMaterial={roofMaterial}
              solarPanels={solarPanels}
              heatMapMode={heatMapMode}
              moduleType={moduleType}
            />
          </div>

          {/* Engineering Output HUD */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="glass-panel p-4 rounded-lg text-center">
              <span className="text-xs text-brand-muted block uppercase">Total Floor Footprint</span>
              <span className="text-2xl font-bold text-brand-text">{floorArea} <span className="text-sm text-brand-muted">m²</span></span>
            </div>
            <div className="glass-panel p-4 rounded-lg text-center">
              <span className="text-xs text-brand-muted block uppercase">Enclosed Volume</span>
              <span className="text-2xl font-bold text-brand-text">{volume} <span className="text-sm text-brand-muted">m³</span></span>
            </div>
            <div className="glass-panel p-4 rounded-lg text-center">
              <span className="text-xs text-brand-muted block uppercase">Est. Solar Power</span>
              <span className="text-2xl font-bold text-amber-400">{estSolarKwh} <span className="text-sm text-brand-muted">kWh/day</span></span>
            </div>
            <div className="glass-panel p-4 rounded-lg text-center">
              <span className="text-xs text-brand-muted block uppercase">Thermal Rating</span>
              <span className="text-2xl font-bold text-emerald-400">{wallMaterial === "aac" ? "R-3.8" : "R-2.1"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ANSYS Validation Modal */}
      {showAnsysModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="glass-panel max-w-3xl w-full rounded-xl overflow-hidden shadow-2xl border border-amber-500/40 space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-brand-border pb-3">
              <span className="text-amber-400 text-xl font-bold">⚡ ANSYS MAPDL FEA Thermal Validation</span>
              <button onClick={() => setShowAnsysModal(false)} className="text-brand-muted hover:text-white font-bold">
                ✕
              </button>
            </div>

            {ansysLoading ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-8 h-8 rounded-full border-2 border-amber-400 border-t-transparent animate-spin mx-auto" />
                <p className="text-amber-300 font-mono text-sm">Solving ANSYS MAPDL SOLID70 FEA Mesh Equations...</p>
              </div>
            ) : ansysData ? (
              <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-center">
                  <div className="bg-brand-surface p-3 rounded border border-brand-border">
                    <span className="text-xs text-brand-muted uppercase block">FEA Element Type</span>
                    <span className="text-sm font-mono font-bold text-amber-300">{ansysData.mesh_metrics.element_type}</span>
                  </div>
                  <div className="bg-brand-surface p-3 rounded border border-brand-border">
                    <span className="text-xs text-brand-muted uppercase block">Mesh Nodes Count</span>
                    <span className="text-sm font-mono font-bold text-brand-text">{ansysData.mesh_metrics.total_nodes} Nodes</span>
                  </div>
                  <div className="bg-brand-surface p-3 rounded border border-brand-border">
                    <span className="text-xs text-brand-muted uppercase block">Validation Status</span>
                    <span className="text-sm font-mono font-bold text-emerald-400">{ansysData.comparison.validation_status}</span>
                  </div>
                </div>

                <div className="bg-brand-surface p-4 rounded border border-brand-border space-y-2">
                  <h3 className="text-sm font-bold text-brand-text">Validation Comparison Result</h3>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-brand-muted">Python 1D Heat Loss:</span>{" "}
                      <span className="font-mono text-brand-text font-bold">{ansysData.comparison.analytical_python_heat_loss_w} W</span>
                    </div>
                    <div>
                      <span className="text-brand-muted">ANSYS 3D FEA Heat Loss:</span>{" "}
                      <span className="font-mono text-amber-300 font-bold">{ansysData.comparison.ansys_fea_heat_loss_w} W</span>
                    </div>
                    <div>
                      <span className="text-brand-muted">Corner / Edge Flux:</span>{" "}
                      <span className="font-mono text-cyan-400">{ansysData.comparison.corner_edge_flux_correction}</span>
                    </div>
                    <div>
                      <span className="text-brand-muted">Variance:</span>{" "}
                      <span className="font-mono text-emerald-400">{ansysData.comparison.deviation_percent}%</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-brand-text mb-2">Generated PyAnsys (MAPDL) Python Code</h3>
                  <pre className="bg-brand-surface-light p-4 rounded text-xs font-mono text-cyan-300 overflow-x-auto border border-brand-border max-h-48">
                    {ansysData.apdl_script}
                  </pre>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
