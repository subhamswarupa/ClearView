import React, { useState } from 'react';
import { Cpu, Radar, Network, Calculator, Lightbulb, RefreshCw, CheckCircle2 } from 'lucide-react';

interface Step {
  id: number;
  name: string;
  subtitle: string;
  icon: React.ElementType;
  isAi?: boolean;
  description: string;
  input: string;
  output: string;
  guarantee: string;
}

export const HowItWorks: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(5);

  const steps: Step[] = [
    {
      id: 1,
      name: 'Understand',
      subtitle: 'Knowledge Acquisition',
      icon: Cpu,
      description: 'Learn the business structure, production activities, materials, suppliers, and operational requirements.',
      input: 'ERP exports, Excel/CSV BOM tables, supplier contracts & daily inventory counts.',
      output: 'Validated relational entities with explicit units, scrap rates & lead times.',
      guarantee: 'Deterministic schema parsing; zero guesswork on ambiguous columns.'
    },
    {
      id: 2,
      name: 'Observe',
      subtitle: 'Market & Environment',
      icon: Radar,
      description: 'Monitor business updates and relevant external developments, including weather, market conditions, and policy changes.',
      input: 'Shared external feeds: Petrochemical bulletins, IMD weather warnings, PIB notifications.',
      output: 'Normalized events with timestamp, source URL, region and verification state.',
      guarantee: 'Broadcast-and-match model; zero private business queries sent to cloud.'
    },
    {
      id: 3,
      name: 'Connect',
      subtitle: 'Private Dependency Graph',
      icon: Network,
      description: 'Connect external developments to suppliers, materials, production schedules, and business dependencies.',
      input: 'Incoming external event taxonomy matched against local 2D business twin.',
      output: 'Traversed dependency paths linking Supplier → Material → Machine → Customer Order.',
      guarantee: 'Matches run entirely within local business perimeter.'
    },
    {
      id: 4,
      name: 'Evaluate',
      subtitle: 'Deterministic Computation',
      icon: Calculator,
      description: 'Calculate inventory exposure, material requirements, financial implications, and operational risks.',
      input: 'Usable stock formulas, planned daily run-rates, inbound logistics ETAs.',
      output: 'Precise days of cover, exact stockout date, and unfulfilled order exposure.',
      guarantee: 'Calculations run in validated domain services, never hallucinated by LLM.'
    },
    {
      id: 5,
      name: 'Recommend',
      subtitle: 'Multi-Objective Ranking',
      icon: Lightbulb,
      isAi: true,
      description: 'Generate intelligent recommendations with evidence, assumptions, alternatives, and expected impact.',
      input: 'Feasible options evaluated against hard constraints: lead time, quality, cash reserves.',
      output: 'Actionable trade-off cards with transparent evidence, formulas, and approval actions.',
      guarantee: 'AI explains and translates; human retains 100% approval authority.'
    },
    {
      id: 6,
      name: 'Adapt',
      subtitle: 'Preference Memory',
      icon: RefreshCw,
      description: 'Record business decisions and outcomes to improve future recommendations.',
      input: 'Owner decision (Accept / Modify / Defer / Reject) with operator rationale.',
      output: 'Versioned Business Preference rule updated after explicit owner confirmation.',
      guarantee: 'No blind retraining; rule adjustments require explicit owner sign-off.'
    }
  ];

  const currentStep = steps.find(s => s.id === activeStep) || steps[4];

  return (
    <section id="how-it-works" className="py-20 md:py-28 border-t border-[var(--border)]" style={{ backgroundColor: '#0B1220' }}>
      <div className="max-w-content mx-auto px-5 sm:px-8">

        {/* Header — matches screenshot exactly */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block text-[11px] uppercase tracking-[0.18em] font-semibold text-[#EDF2F4] bg-[#132029] px-4 py-1.5 rounded-full border border-[#1E3040] mb-5">
            ARCHITECTURE &amp; WORKFLOW
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight">
            One continuous decision loop
          </h2>
          <p className="text-base sm:text-lg mt-3 font-medium" style={{ color: '#5BB8BC' }}>
            AI interprets. Deterministic code calculates.
          </p>
        </div>

        {/* Desktop 6-step stepper — matching screenshot */}
        <div className="hidden lg:block relative mb-10">
          {/* Connector line behind cards */}
          <div
            className="absolute top-9 left-[8%] right-[8%] h-px z-0"
            style={{ backgroundColor: '#1E3040' }}
          />

          <div className="grid grid-cols-6 gap-3 relative z-10">
            {steps.map((step) => {
              const Icon = step.icon;
              const isSelected = activeStep === step.id;
              const isAi = step.isAi;

              return (
                <button
                  key={step.id}
                  onClick={() => setActiveStep(step.id)}
                  className={`flex flex-col items-center text-center px-3 py-4 rounded-2xl transition-all duration-200 focus:outline-none border ${
                    isSelected && isAi
                      ? 'border-[#8B5CF6] bg-[#1a1535]'
                      : isSelected
                      ? 'border-[#5BB8BC] bg-[#0D1A1F]'
                      : 'border-[#1E3040] bg-[#0D1A1F] hover:border-[#2A7A7A]/60'
                  }`}
                >
                  {/* Icon circle */}
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                      isSelected && isAi
                        ? 'bg-[#8B5CF6] text-white shadow-lg shadow-[#8B5CF6]/30'
                        : isSelected
                        ? 'bg-[#5BB8BC] text-[#080F12]'
                        : isAi
                        ? 'bg-[#1E3040] text-[#8B5CF6] border border-[#8B5CF6]/30'
                        : 'bg-[#132029] text-[#8AAAB2] border border-[#1E3040]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <span className="text-[11px] font-mono mt-3.5" style={{ color: '#526870' }}>
                    0{step.id}
                  </span>
                  <span className={`text-sm font-bold mt-1 ${
                    isSelected && isAi ? 'text-[#8B5CF6]' :
                    isSelected ? 'text-white' : 'text-[#EDF2F4]'
                  }`}>
                    {step.name}
                  </span>
                  <span className="text-[11px] mt-0.5 truncate max-w-full" style={{ color: '#526870' }}>
                    {step.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile horizontal scrollable stepper */}
        <div className="flex lg:hidden overflow-x-auto gap-2 pb-4 mb-6">
          {steps.map((step) => {
            const Icon = step.icon;
            const isSelected = activeStep === step.id;
            return (
              <button
                key={step.id}
                onClick={() => setActiveStep(step.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors border ${
                  isSelected
                    ? 'bg-[#5BB8BC] text-[#080F12] border-[#5BB8BC]'
                    : 'bg-[#0D1A1F] text-[#8AAAB2] border-[#1E3040]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>0{step.id}. {step.name}</span>
              </button>
            );
          })}
        </div>

        {/* Detail card for selected step */}
        <div className="bg-[#0D1A1F] rounded-3xl border border-[#1E3040] p-6 sm:p-9 shadow-2xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-[#1E3040]">
            <div className="flex items-center gap-4">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${
                currentStep.isAi
                  ? 'bg-[#1a1535] border-[#8B5CF6]/40 text-[#8B5CF6]'
                  : 'bg-[#132029] border-[#2A7A7A]/40 text-[#5BB8BC]'
              }`}>
                <currentStep.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono" style={{ color: '#526870' }}>
                    Step 0{currentStep.id} of 06
                  </span>
                  {currentStep.isAi && (
                    <span className="text-[10px] bg-[#8B5CF6]/15 text-[#A78BFA] px-2.5 py-0.5 rounded-full border border-[#8B5CF6]/30 font-semibold">
                      AI Reasoning Layer
                    </span>
                  )}
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                  {currentStep.name}: {currentStep.subtitle}
                </h3>
              </div>
            </div>

            <div
              className="flex items-center gap-2 text-xs px-3.5 py-1.5 rounded-full border shrink-0"
              style={{ color: '#5BB8BC', backgroundColor: 'rgba(91,184,188,0.08)', borderColor: 'rgba(91,184,188,0.25)' }}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{currentStep.guarantee}</span>
            </div>
          </div>

          <p className="text-sm sm:text-base mt-6 leading-relaxed font-light" style={{ color: '#EDF2F4' }}>
            {currentStep.description}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-7">
            <div className="bg-[#080F12] border border-[#1E3040] rounded-2xl p-5">
              <span className="text-[11px] uppercase font-mono tracking-wider block mb-2 font-medium" style={{ color: '#526870' }}>
                Data Input
              </span>
              <p className="text-sm font-light leading-relaxed" style={{ color: '#8AAAB2' }}>{currentStep.input}</p>
            </div>
            <div className="bg-[#080F12] border border-[#1E3040] rounded-2xl p-5">
              <span className="text-[11px] uppercase font-mono tracking-wider block mb-2 font-medium" style={{ color: '#5BB8BC' }}>
                Engine Output
              </span>
              <p className="text-sm font-light leading-relaxed text-white">{currentStep.output}</p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
