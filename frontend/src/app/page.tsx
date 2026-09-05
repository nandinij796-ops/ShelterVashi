import Link from "next/link";
import Image from "next/image";

export default function Home() {
  const sections = [
    {
      id: "wizard",
      title: "✨ AI Design Wizard",
      subtitle: "Automated 4-Step Guided Shelter Blueprint",
      description:
        "Select your high-altitude location, shelter area, and target optimization goal. Our AI assistant instantly generates a complete architectural design blueprint with financial ROI metrics.",
      image: "/ai_design_wizard.jpg",
      href: "/wizard",
      cta: "Launch Design Wizard →",
      accent: "from-cyan-500/20 to-blue-500/10 border-cyan-500/30 text-cyan-300",
    },
    {
      id: "climate",
      title: "🛰 NASA Climate Intelligence",
      subtitle: "Real-Time Solar & Temperature Satellite Observatory",
      description:
        "Direct API integration with NASA POWER climatology data for Leh, Dras, Siachen, Spiti, and high-altitude Himalayan regions to calculate solar irradiance and sub-zero thermal extremes.",
      image: "/climate_intelligence.jpg",
      href: "/dashboard",
      cta: "Explore Climate Observatory →",
      accent: "from-blue-500/20 to-indigo-500/10 border-blue-500/30 text-blue-300",
    },
    {
      id: "optimization",
      title: "⚡ Multi-Objective AI Optimization",
      subtitle: "Physics-Based Thermodynamic & Cost Matrix Engine",
      description:
        "Brute-force optimization engine evaluating every material combination across thermal conductivity (k-value), installation cost (₹), and eco-friendliness score.",
      image: "/ai_optimization.jpg",
      href: "/optimize",
      cta: "Run AI Optimizer →",
      accent: "from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-300",
    },
    {
      id: "3d-cad",
      title: "🧊 3D Parametric CAD & ANSYS FEA",
      subtitle: "Interactive Three.js WebGL Generator with Thermal Overlay",
      description:
        "Real-time 3D shelter CAD renderer supporting single pods, dual L-pods, and tri-clusters. Includes a live Heat-Loss Thermal View and PyAnsys MAPDL SOLID70 FEA solver validation modal.",
      image: "/shelter_3d_cad.jpg",
      href: "/3d-design",
      cta: "Launch 3D CAD Studio →",
      accent: "from-purple-500/20 to-cyan-500/10 border-purple-500/30 text-purple-300",
    },
  ];

  return (
    <div className="space-y-16 py-8">
      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center space-y-6 text-center max-w-4xl mx-auto">
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-brand-text leading-tight">
          Climate-Responsive <br />
          <span className="text-brand-accent">Shelter Engineering Platform</span>
        </h1>

        <p className="text-lg md:text-xl text-brand-muted max-w-2xl">
          AI-assisted, high-altitude shelter design platform for extreme environments like Ladakh. 
          Integrating NASA climate data, thermal physics, multi-objective optimization, and 3D CAD.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link
            href="/wizard"
            className="px-8 py-4 bg-brand-accent text-brand-bg font-bold rounded-lg hover:bg-brand-accent-hover transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)] text-base"
          >
            ✨ Start Guided Design Wizard
          </Link>
          <Link
            href="/3d-design"
            className="px-8 py-4 glass-panel text-brand-text font-bold rounded-lg hover:bg-brand-surface-light transition-all text-base border border-brand-border"
          >
            🧊 Open 3D CAD Studio
          </Link>
        </div>
      </div>

      {/* Feature Navigation Sections Grid */}
      <div className="space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-text">Core Platform Navigation & Features</h2>
          <p className="text-brand-muted text-sm max-w-xl mx-auto">
            Explore all five specialized engineering modules designed for extreme cold environment shelter optimization.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {sections.map((sec) => (
            <div
              key={sec.id}
              className="glass-panel rounded-xl overflow-hidden border border-brand-border group hover:border-brand-accent/50 transition-all flex flex-col justify-between"
            >
              <div className="relative w-full h-56 overflow-hidden bg-brand-surface">
                <Image
                  src={sec.image}
                  alt={sec.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-bg via-transparent to-transparent opacity-80" />
              </div>

              <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded border bg-gradient-to-r ${sec.accent}`}>
                    {sec.subtitle}
                  </span>
                  <h3 className="text-2xl font-bold text-brand-text">{sec.title}</h3>
                  <p className="text-brand-muted text-sm leading-relaxed">{sec.description}</p>
                </div>

                <div className="pt-4 border-t border-brand-border">
                  <Link
                    href={sec.href}
                    className="inline-flex items-center space-x-2 text-brand-accent font-bold text-sm hover:underline"
                  >
                    <span>{sec.cta}</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Impact & Executive Summary Banner */}
      <div className="glass-panel p-8 rounded-2xl max-w-6xl mx-auto border-2 border-brand-border flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl text-left">
          <span className="text-xs uppercase tracking-wider text-emerald-400 font-bold">Societal & Defense Impact</span>
          <h3 className="text-2xl font-bold text-brand-text">Executive Impact Report & PDF Exporter</h3>
          <p className="text-brand-muted text-sm">
            View fuel savings (64.8% kerosene reduction), high-altitude defense outposts deployment roadmap, and export official executive engineering PDF reports.
          </p>
        </div>
        <Link
          href="/impact"
          className="px-6 py-3.5 bg-emerald-500 text-black font-bold rounded-lg hover:bg-emerald-400 transition-all text-sm shadow-[0_0_15px_rgba(16,185,129,0.3)] whitespace-nowrap"
        >
          📄 View Impact & Export PDF
        </Link>
      </div>
    </div>
  );
}
