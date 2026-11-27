import React from 'react';
import { 
  ArrowRight, 
  Cpu, 
  Radar, 
  Network, 
  ShieldCheck, 
  TrendingUp, 
  Layers, 
  CheckCircle2, 
  ExternalLink,
  Sliders,
  Sparkles,
  ChevronRight,
  Database,
  LineChart
} from 'lucide-react';

interface CleanLandingPageProps {
  onGetStarted: () => void;
  onOpenWorkspace: () => void;
}

export const CleanLandingPage: React.FC<CleanLandingPageProps> = ({ onGetStarted, onOpenWorkspace }) => {
  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#111827] font-sans selection:bg-[#111827] selection:text-white flex flex-col justify-between">
      
      {/* 1. TOP NAVIGATION */}
      <header className="border-b border-[#E5E7EB] bg-[#FBFBFA]/90 backdrop-blur sticky top-0 z-50">
        <div className="max-w-content w-full mx-auto px-6 sm:px-8 h-20 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-3">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="1" y="1" width="22" height="22" rx="5" stroke="#111827" strokeWidth="2" />
              <path d="M7 12L10.5 8.5L14 12L10.5 15.5L7 12Z" fill="#111827" stroke="#111827" strokeWidth="1.2" />
              <path d="M13 12L16.5 8.5L20 12L16.5 15.5L13 12Z" fill="#111827" fillOpacity="0.25" stroke="#111827" strokeWidth="1" />
            </svg>
            <span className="font-bold text-xl tracking-tight text-[#111827]">ClearView</span>
          </div>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#4B5563]">
            <a href="#how-it-works" className="hover:text-[#111827] transition-colors">How It Works</a>
            <a href="#capabilities" className="hover:text-[#111827] transition-colors">Capabilities</a>
            <button onClick={onOpenWorkspace} className="hover:text-[#111827] transition-colors">Live Workspace</button>
          </nav>

          {/* Action Button */}
          <div className="flex items-center gap-3">
            <button
              onClick={onGetStarted}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#111827] text-white text-xs sm:text-sm font-semibold hover:bg-[#374151] transition-all shadow-sm"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="pt-20 pb-20 sm:pt-28 sm:pb-28 max-w-content mx-auto px-6 sm:px-8 w-full">
        <div className="max-w-3xl space-y-6">
          
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E5E7EB]/80 text-[#374151] text-xs font-semibold tracking-wide uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-[#111827]" />
            Manufacturing Intelligence Platform
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#111827] leading-[1.08]">
            Know what a disruption means for your factory — before it hits.
          </h1>

          <p className="text-lg sm:text-xl text-[#4B5563] leading-relaxed font-normal max-w-2xl">
            ClearView connects external intelligence with your own operations, helping you understand exposure, identify risks and make informed business decisions.
          </p>

          <div className="pt-4 flex flex-wrap items-center gap-4">
            <button
              onClick={onGetStarted}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#111827] text-white text-sm font-semibold hover:bg-[#374151] transition-all shadow-md"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenWorkspace}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-[#D1D5DB] text-[#374151] hover:text-[#111827] hover:border-[#9CA3AF] bg-white text-sm font-semibold transition-all"
            >
              Open Direct Workspace
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="pt-8 flex flex-wrap items-center gap-6 text-xs text-[#6B7280]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Local Private Business Twin
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Deterministic Calculations
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Verified Multi-Source Intelligence
            </span>
          </div>

        </div>
      </section>

      {/* 3. HOW IT WORKS SECTION (Four Main Stages & 3 Feature Cards) */}
      <section id="how-it-works" className="py-20 border-t border-[#E5E7EB] bg-white">
        <div className="max-w-content mx-auto px-6 sm:px-8">
          
          <div className="max-w-2xl mb-14">
            <span className="text-xs uppercase tracking-wider font-bold text-[#6B7280]">Workflow</span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] mt-1">
              How ClearView Works
            </h2>
            <p className="text-sm text-[#4B5563] mt-2">
              From raw business records to automated threat evaluation in four structured stages.
            </p>
          </div>

          {/* Four Stages Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {[
              {
                step: '01',
                title: 'Tell us about your business',
                desc: 'Define your manufacturing category, factory locations, facilities and operational constraints.'
              },
              {
                step: '02',
                title: 'Connect your operational data',
                desc: 'Upload spreadsheets or CSVs with your BOMs, supplier agreements, stock counts and order books.'
              },
              {
                step: '03',
                title: 'Build your digital twin',
                desc: 'ClearView constructs a private dependency graph linking suppliers, raw materials, silos and production lines.'
              },
              {
                step: '04',
                title: 'Run your business with ClearView',
                desc: 'Continuous external intelligence scanning detects disruptions and calculates exact operational impact.'
              }
            ].map((stage, idx) => (
              <div key={idx} className="p-6 bg-[#FBFBFA] border border-[#E5E7EB] rounded-xl space-y-3">
                <span className="text-xs font-mono font-bold text-[#9CA3AF] block">{stage.step}</span>
                <h3 className="text-base font-bold text-[#111827]">{stage.title}</h3>
                <p className="text-xs text-[#4B5563] leading-relaxed">{stage.desc}</p>
              </div>
            ))}
          </div>

          {/* Three Small Feature Cards */}
          <div id="capabilities" className="pt-6 border-t border-[#E5E7EB]">
            <div className="mb-8">
              <span className="text-xs uppercase tracking-wider font-bold text-[#6B7280]">Core Pillars</span>
              <h3 className="text-2xl font-bold tracking-tight text-[#111827] mt-1">
                Built for manufacturing decision-makers
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Feature 1: Business Digital Twin */}
              <div className="p-6 bg-[#FBFBFA] border border-[#E5E7EB] rounded-xl space-y-3 hover:border-[#111827] transition-all">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E5E7EB] flex items-center justify-center text-[#111827]">
                  <Cpu className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-[#111827]">Business Digital Twin</h4>
                <p className="text-xs text-[#4B5563] leading-relaxed">
                  A private, local structural representation of your factory: suppliers, critical polymer resins, warehouses, production lines, and customer purchase orders.
                </p>
              </div>

              {/* Feature 2: External Intelligence */}
              <div className="p-6 bg-[#FBFBFA] border border-[#E5E7EB] rounded-xl space-y-3 hover:border-[#111827] transition-all">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E5E7EB] flex items-center justify-center text-[#111827]">
                  <Radar className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-[#111827]">External Intelligence</h4>
                <p className="text-xs text-[#4B5563] leading-relaxed">
                  Scans refinery maintenance schedules, meteorological warnings, port logistics and raw material market bulletins, filtering for genuine relevance to your twin.
                </p>
              </div>

              {/* Feature 3: Impact & Decisions */}
              <div className="p-6 bg-[#FBFBFA] border border-[#E5E7EB] rounded-xl space-y-3 hover:border-[#111827] transition-all">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E5E7EB] flex items-center justify-center text-[#111827]">
                  <Sliders className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-[#111827]">Impact & Decisions</h4>
                <p className="text-xs text-[#4B5563] leading-relaxed">
                  Calculates days of cover, financial shortfall risk and lines at risk of stoppage, providing evaluated mitigation recommendations with audit trails.
                </p>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* 4. FOOTER */}
      <footer className="border-t border-[#E5E7EB] py-8 bg-[#FBFBFA]">
        <div className="max-w-content mx-auto px-6 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B7280]">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#111827]">ClearView</span>
            <span>· Manufacturing Intelligence & Digital Twin</span>
          </div>
          <div>
            <span>© 2026 ClearView. Confidential & Proprietary.</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
