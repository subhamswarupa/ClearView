import React from 'react';
import { 
  ArrowRight, 
  ShieldCheck, 
  Calculator, 
  FileSpreadsheet, 
  AlertTriangle, 
  AlertCircle, 
  TrendingDown, 
  Clock, 
  Database, 
  CheckCircle2, 
  Cpu, 
  Radar, 
  Network, 
  Lightbulb, 
  RefreshCw, 
  Check, 
  ChevronRight,
  Layers,
  Sparkles,
  Lock,
  Boxes
} from 'lucide-react';

interface UnifiedLandingPageProps {
  onStartOnboarding: () => void;
  onOpenWorkspace?: () => void;
}

export const UnifiedLandingPage: React.FC<UnifiedLandingPageProps> = ({ 
  onStartOnboarding, 
  onOpenWorkspace 
}) => {
  const problemCards = [
    {
      id: 'shortages',
      title: 'Material Shortages',
      label: 'Operational Bottleneck',
      labelBg: 'bg-amber-50 text-amber-800 border-amber-200',
      iconBg: 'bg-amber-100 text-amber-700',
      icon: AlertTriangle,
      description: 'Unplanned material shortages interrupt production and create avoidable procurement pressure.',
      solution: 'ClearView solves through continuous modeling.'
    },
    {
      id: 'overstocking',
      title: 'Overstocking',
      label: 'Working Capital Drain',
      labelBg: 'bg-rose-50 text-rose-800 border-rose-200',
      iconBg: 'bg-rose-100 text-rose-700',
      icon: TrendingDown,
      description: 'Excess inventory locks up working capital and increases storage costs.',
      solution: 'ClearView solves through continuous modeling.'
    },
    {
      id: 'delays',
      title: 'Production Delays',
      label: 'Delivery Risk',
      labelBg: 'bg-orange-50 text-orange-800 border-orange-200',
      iconBg: 'bg-orange-100 text-orange-700',
      icon: Clock,
      description: 'Supplier disruptions and poor material planning affect production schedules and customer commitments.',
      solution: 'ClearView solves through continuous modeling.'
    },
    {
      id: 'records',
      title: 'Disconnected Records',
      label: 'Fragmented Context',
      labelBg: 'bg-blue-50 text-blue-800 border-blue-200',
      iconBg: 'bg-blue-100 text-blue-700',
      icon: Database,
      description: 'Inventory, purchasing, production, and financial information often remain scattered across spreadsheets and separate systems.',
      solution: 'ClearView solves through continuous modeling.'
    }
  ];

  const workflowStages = [
    {
      number: '01',
      title: 'Understand',
      subtitle: 'Knowledge Acquisition',
      icon: Cpu,
      explanation: 'Collect business information, manufacturing details, uploaded spreadsheets, suppliers, materials and operational data.',
      isHighlighted: false
    },
    {
      number: '02',
      title: 'Observe',
      subtitle: 'Market & Environment',
      icon: Radar,
      explanation: 'Monitor external conditions, market prices, weather, business updates and operational changes.',
      isHighlighted: false
    },
    {
      number: '03',
      title: 'Connect',
      subtitle: 'Private Dependency Graph',
      icon: Network,
      explanation: 'Connect suppliers, raw materials, inventory, production lines, products and customer orders.',
      isHighlighted: false
    },
    {
      number: '04',
      title: 'Evaluate',
      subtitle: 'Deterministic Computation',
      icon: Calculator,
      explanation: 'Calculate inventory requirements, shortages, production constraints, costs and business dependencies using deterministic logic.',
      isHighlighted: false
    },
    {
      number: '05',
      title: 'Recommend',
      subtitle: 'Multi-Objective Ranking',
      icon: Lightbulb,
      explanation: 'Identify the best available business actions by evaluating operational priorities, constraints and trade-offs.',
      isHighlighted: true
    },
    {
      number: '06',
      title: 'Adapt',
      subtitle: 'Preference Memory',
      icon: RefreshCw,
      explanation: 'Use updated business information and user feedback to improve future recommendations.',
      isHighlighted: false
    }
  ];

  return (
    <div className="bg-white text-[#111827] font-sans selection:bg-[#111827] selection:text-white">

      {/* ── 1. UNIFIED HEADER WITH SMOOTH-SCROLL NAVIGATION ── */}
      <header className="border-b border-[#E5E7EB] bg-white/95 backdrop-blur-md sticky top-0 z-50 transition-all">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          
          {/* Logo & Branding */}
          <a href="#hero" className="flex items-center gap-2.5 group">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="1" y="1" width="22" height="22" rx="4" stroke="#111827" strokeWidth="2" />
              <path d="M7 12L10.5 8.5L14 12L10.5 15.5L7 12Z" fill="#111827" stroke="#111827" strokeWidth="1.2" />
              <path d="M13 12L16.5 8.5L20 12L16.5 15.5L13 12Z" fill="#111827" fillOpacity="0.25" stroke="#111827" strokeWidth="1" />
            </svg>
            <span className="font-bold text-lg tracking-tight text-[#111827]">ClearView</span>
            <span className="text-xs font-semibold text-[#6B7280] hidden sm:inline ml-1 font-mono">
              Manufacturing Intelligence
            </span>
          </a>

          {/* Smooth-Scroll Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#4B5563]">
            <a href="#hero" className="hover:text-[#111827] transition-colors">
              Home
            </a>
            <a href="#reality" className="hover:text-[#111827] transition-colors">
              Operational Reality
            </a>
            <a href="#workflow" className="hover:text-[#111827] transition-colors">
              How It Works
            </a>
          </nav>

          {/* Header Action Button */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onStartOnboarding}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#111827] hover:bg-[#374151] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              <span>Set up my business</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </header>

      {/* ── 2. SECTION ONE: WELCOME HERO ── */}
      <section id="hero" className="py-16 sm:py-24 max-w-4xl mx-auto px-6 text-center space-y-8">
        
        <div className="space-y-4 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F3F4F6] text-[#374151] text-xs font-semibold tracking-wide border border-[#E5E7EB]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
            ClearView Manufacturing SaaS
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#111827] leading-[1.15]">
            Let's understand your business.
          </h1>
          
          <p className="text-base sm:text-lg text-[#4B5563] leading-relaxed max-w-xl mx-auto">
            Set up your business workspace so ClearView can understand your operations, connect your data and help you make better business decisions.
          </p>
        </div>

        {/* Primary CTA Button */}
        <div className="pt-2 space-y-3">
          <button
            type="button"
            onClick={onStartOnboarding}
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-lg bg-[#111827] hover:bg-[#374151] text-white text-sm font-semibold transition-all shadow-md hover:-translate-y-0.5 cursor-pointer"
          >
            <span>Set up my business</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <span className="block text-xs text-[#6B7280]">
            Takes about 3 minutes.
          </span>
        </div>

        {/* Three Core Benefits */}
        <div className="pt-10 border-t border-[#E5E7EB] grid grid-cols-1 sm:grid-cols-3 gap-6 text-left max-w-3xl mx-auto">
          <div className="p-4 rounded-xl bg-[#FBFBFA] border border-[#E5E7EB]/80 space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-white border border-[#E5E7EB] flex items-center justify-center text-teal-700">
                <Lock className="w-3.5 h-3.5" />
              </div>
              <span className="font-bold text-xs text-[#111827]">Local Private Twin</span>
            </div>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              Zero proprietary data leaks. Runs safely within your private business perimeter.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#FBFBFA] border border-[#E5E7EB]/80 space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-white border border-[#E5E7EB] flex items-center justify-center text-blue-700">
                <Calculator className="w-3.5 h-3.5" />
              </div>
              <span className="font-bold text-xs text-[#111827]">Deterministic</span>
            </div>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              Exact math, zero hallucination. Auditable stockout dates and cash calculations.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#FBFBFA] border border-[#E5E7EB]/80 space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-white border border-[#E5E7EB] flex items-center justify-center text-emerald-700">
                <FileSpreadsheet className="w-3.5 h-3.5" />
              </div>
              <span className="font-bold text-xs text-[#111827]">Excel / CSV Ready</span>
            </div>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              Connect your real spreadsheets. Automated column parsing and schema validation.
            </p>
          </div>
        </div>

      </section>

      {/* ── 3. SECTION TWO: THE OPERATIONAL REALITY ── */}
      <section id="reality" className="py-20 bg-[#FBFBFA] border-t border-b border-[#E5E7EB]">
        <div className="max-w-6xl mx-auto px-6">
          
          {/* Section Header */}
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="inline-block text-[11px] uppercase tracking-[0.18em] font-bold text-[#2563EB] bg-[#EFF6FF] px-3.5 py-1 rounded-full border border-[#DBEAFE]">
              THE OPERATIONAL REALITY
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827]">
              Manufacturing decisions are made on scattered information.
            </h2>
            <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
              Without a unified decision model, manufacturing businesses react to crises after orders are missed and lines stop.
            </p>
          </div>

          {/* 4 Problem Cards Desktop Grid (Responsive: 4-col desktop, 2-col tablet, 1-col mobile) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {problemCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.id}
                  className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-[#CBD5E1] transition-all flex flex-col justify-between h-full"
                >
                  <div className="space-y-4">
                    {/* Top Icon & Tag */}
                    <div className="flex items-center justify-between">
                      <div className={`w-10 h-10 rounded-xl ${card.iconBg} flex items-center justify-center`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${card.labelBg}`}>
                        {card.label}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-base font-bold text-[#111827]">
                      {card.title}
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-[#4B5563] leading-relaxed">
                      {card.description}
                    </p>
                  </div>

                  {/* Solution Bottom Strip */}
                  <div className="mt-5 pt-3.5 border-t border-[#F3F4F6] flex items-start gap-1.5 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-600" />
                    <span>{card.solution}</span>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ── 4. SECTION THREE: ARCHITECTURE & WORKFLOW ── */}
      <section id="workflow" className="py-20 max-w-6xl mx-auto px-6">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="inline-block text-[11px] uppercase tracking-[0.18em] font-bold text-[#2563EB] bg-[#EFF6FF] px-3.5 py-1 rounded-full border border-[#DBEAFE]">
            ARCHITECTURE &amp; WORKFLOW
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827]">
            One continuous decision loop
          </h2>
          <p className="text-base sm:text-lg font-medium text-[#2563EB]">
            AI interprets. Deterministic code calculates.
          </p>
          <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed max-w-xl mx-auto">
            ClearView connects external intelligence with your internal dependencies to deliver prioritized, verified operational actions.
          </p>
        </div>

        {/* Process Flow Summary Bar */}
        <div className="mb-12 p-3 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] flex items-center justify-between text-[11px] font-semibold text-[#4B5563] overflow-x-auto no-scrollbar shadow-xs">
          <span className="text-[#0D9488] whitespace-nowrap">Business Data</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0 mx-2" />
          <span className="text-[#D97706] whitespace-nowrap">External Intelligence</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0 mx-2" />
          <span className="text-[#2563EB] whitespace-nowrap">Dependency Mapping</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0 mx-2" />
          <span className="text-[#7C3AED] whitespace-nowrap">Deterministic Evaluation</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0 mx-2" />
          <span className="text-[#059669] whitespace-nowrap font-bold">Recommendations</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0 mx-2" />
          <span className="text-[#4B5563] whitespace-nowrap">Continuous Improvement</span>
        </div>

        {/* Desktop / Laptop: 6 Connected Horizontal Stages */}
        <div className="hidden lg:grid grid-cols-6 gap-3.5 relative">
          {workflowStages.map((stage, idx) => {
            const Icon = stage.icon;

            return (
              <div 
                key={stage.number}
                className={`p-4.5 rounded-2xl border transition-all flex flex-col justify-between relative ${
                  stage.isHighlighted
                    ? 'bg-[#EFF6FF]/70 border-[#2563EB] shadow-md ring-2 ring-[#2563EB]/20'
                    : 'bg-white border-[#E5E7EB] hover:border-[#CBD5E1] shadow-xs'
                }`}
              >
                <div>
                  {/* Top Bar: Circle Icon & Stage Number */}
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                      stage.isHighlighted
                        ? 'bg-[#2563EB] text-white shadow-sm'
                        : 'bg-[#F3F4F6] text-[#111827] border border-[#E5E7EB]'
                    }`}>
                      <Icon className="w-4.5 h-4.5" />
                    </div>

                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                      stage.isHighlighted ? 'bg-blue-100 text-blue-900' : 'bg-[#F9FAFB] text-[#6B7280]'
                    }`}>
                      Stage {stage.number}
                    </span>
                  </div>

                  {/* Stage Title */}
                  <h4 className="text-sm font-bold text-[#111827] flex items-center gap-1.5">
                    {stage.title}
                  </h4>

                  {/* Short Subtitle */}
                  <div className="text-[11px] font-semibold text-[#2563EB] mt-0.5">
                    {stage.subtitle}
                  </div>

                  {/* Explanation */}
                  <p className="text-[11px] text-[#4B5563] mt-2 leading-relaxed">
                    {stage.explanation}
                  </p>
                </div>

                {/* Bottom Step Indicator Arrow */}
                {idx < workflowStages.length - 1 && (
                  <div className="mt-3 pt-2 border-t border-[#F3F4F6] flex items-center justify-end text-[10px] text-[#9CA3AF] font-mono">
                    <span>Next →</span>
                  </div>
                )}
                {idx === workflowStages.length - 1 && (
                  <div className="mt-3 pt-2 border-t border-[#F3F4F6] flex items-center justify-end text-[10px] text-emerald-700 font-mono font-bold">
                    <span>↻ Feedback Loop</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Mobile / Tablet: Connected Vertical Timeline */}
        <div className="lg:hidden space-y-4">
          {workflowStages.map((stage, idx) => {
            const Icon = stage.icon;

            return (
              <div 
                key={stage.number}
                className={`p-4 rounded-xl border flex gap-3.5 items-start ${
                  stage.isHighlighted
                    ? 'bg-[#EFF6FF]/60 border-[#2563EB] shadow-sm ring-1 ring-[#2563EB]/20'
                    : 'bg-white border-[#E5E7EB]'
                }`}
              >
                <div className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center font-bold ${
                  stage.isHighlighted
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'bg-[#F3F4F6] text-[#111827] border border-[#E5E7EB]'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-[#6B7280]">
                      Stage {stage.number}
                    </span>
                    {stage.isHighlighted && (
                      <span className="text-[9px] font-bold text-[#2563EB] bg-blue-100 px-1.5 py-0.2 rounded">
                        Action Hub
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-[#111827] mt-0.5">
                    {stage.title}
                  </h4>
                  <div className="text-[11px] font-semibold text-[#2563EB]">
                    {stage.subtitle}
                  </div>
                  <p className="text-xs text-[#4B5563] mt-1.5 leading-relaxed">
                    {stage.explanation}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </section>

      {/* ── 5. FINAL CALL TO ACTION (BEFORE FOOTER) ── */}
      <section className="py-16 bg-[#FBFBFA] border-t border-[#E5E7EB] text-center">
        <div className="max-w-xl mx-auto px-6 space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-white border border-[#E5E7EB] flex items-center justify-center mx-auto text-[#111827] shadow-sm">
            <Sparkles className="w-6 h-6 text-[#2563EB]" />
          </div>

          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
            Ready to model your manufacturing operations?
          </h3>

          <p className="text-sm text-[#4B5563] leading-relaxed">
            Set up your digital twin in 3 minutes. Connect your real operational spreadsheets, evaluate disruptions, and protect customer commitments.
          </p>

          <div className="pt-2">
            <button
              type="button"
              onClick={onStartOnboarding}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-lg bg-[#111827] hover:bg-[#374151] text-white text-sm font-semibold transition-all shadow-md hover:-translate-y-0.5 cursor-pointer"
            >
              <span>Set up my business</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <span className="block text-xs text-[#6B7280] mt-2">
              Free setup · No credit card required
            </span>
          </div>
        </div>
      </section>

      {/* ── 6. PROFESSIONAL MINIMAL FOOTER ── */}
      <footer className="border-t border-[#E5E7EB] py-8 bg-white text-center text-xs text-[#6B7280]">
        <div className="max-w-4xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold text-[#111827]">
            <span>ClearView</span>
            <span className="font-normal text-[#9CA3AF]">·</span>
            <span className="font-normal text-[#6B7280]">Manufacturing Intelligence Platform</span>
          </div>

          <div className="text-[11px] text-[#9CA3AF]">
            Confidential &amp; Proprietary · Deterministic Code &amp; Local Privacy Architecture
          </div>
        </div>
      </footer>

    </div>
  );
};
