import React from 'react';
import { 
  ArrowRight, 
  Calculator, 
  FileSpreadsheet, 
  Sparkles,
  Lock
} from 'lucide-react';

interface UnifiedLandingPageProps {
  onStartOnboarding: () => void;
  onOpenWorkspace?: () => void;
}

export const UnifiedLandingPage: React.FC<UnifiedLandingPageProps> = ({ 
  onStartOnboarding, 
  onOpenWorkspace 
}) => {
  return (
    <div className="bg-white text-[#111827] font-sans selection:bg-[#111827] selection:text-white">

      {/* ── 1. UNIFIED HEADER ── */}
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

      {/* ── 3. FINAL CALL TO ACTION (BEFORE FOOTER) ── */}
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

      {/* ── 4. PROFESSIONAL MINIMAL FOOTER ── */}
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
