import React, { useState } from 'react';
import { Database, Globe, BarChart2, CheckSquare, ChevronRight } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      num: '01',
      label: 'Business Data',
      icon: Database,
      heading: 'Import and validate your business data',
      body: 'Upload inventory records, production orders, Bills of Materials, supplier contracts and financial data through Excel, CSV or JSON. ClearView validates, normalises and builds a live relational model of your operations — no manual mapping required.',
      items: [
        'Inventory levels, reserved stock, blocked quantities',
        'Active and upcoming production orders',
        'Supplier lead times, pricing and delivery history',
        'Financial constraints and cash reserve floors',
      ],
    },
    {
      num: '02',
      label: 'Business Digital Twin',
      icon: Globe,
      heading: 'Build a connected model of your business',
      body: 'ClearView constructs a Business Digital Twin — a live graph that maps how your suppliers, materials, inventory, machines, production stages and customer orders depend on one another. When something changes anywhere in the chain, the effect propagates through the model automatically.',
      items: [
        'Supplier → Material → Inventory dependency mapping',
        'Production stage and Bill of Materials relationships',
        'Customer order to production line connections',
        'Real-time recalculation as data is updated',
      ],
    },
    {
      num: '03',
      label: 'External Intelligence',
      icon: Globe,
      heading: 'Monitor external developments relevant to your operations',
      body: 'ClearView tracks external signals — commodity price movements, logistics disruptions, weather alerts, regulatory announcements and supplier news — and determines whether they are relevant to your specific business dependencies.',
      items: [
        'Port and logistics disruption monitoring',
        'Raw material price and availability signals',
        'Weather and regional risk alerts',
        'Policy and regulatory change tracking',
      ],
    },
    {
      num: '04',
      label: 'Impact Analysis',
      icon: BarChart2,
      heading: 'Understand the operational and financial impact',
      body: 'When a relevant external development is identified, ClearView traces its effect through your Digital Twin — calculating material shortfalls, production exposure, affected customer orders and financial implications using deterministic formulas, not language-model estimates.',
      items: [
        'Exact days of usable stock cover per material',
        'Production line exposure by order and stage',
        'Customer order delivery risk and financial value',
        'Cash flow implications of remediation options',
      ],
    },
    {
      num: '05',
      label: 'Recommendations',
      icon: CheckSquare,
      heading: 'Evaluate evidence-backed decision options',
      body: 'ClearView presents structured decision options with supporting evidence — cost comparisons, lead time trade-offs, quality considerations and financial constraints — so you can evaluate alternatives with a complete picture before making a commitment.',
      items: [
        'Multiple feasible alternatives with trade-off analysis',
        'Full evidence chain for every recommendation',
        'Financial impact of each option',
        'Owner approval required before any action is taken',
      ],
    },
  ];

  const active = steps[activeStep];
  const ActiveIcon = active.icon;

  return (
    <section id="how-it-works" className="py-24 md:py-32 bg-[var(--bg)] border-t border-[var(--border)]">
      <div className="max-w-content mx-auto px-5 sm:px-8">

        {/* Header */}
        <div className="max-w-2xl mb-16">
          <div className="flex items-center gap-3 mb-5">
            <span className="inline-block w-6 h-px" style={{ backgroundColor: 'var(--accent)' }} />
            <span className="label-eyebrow">How ClearView Works</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text)]">
            From business data to informed decisions — in one connected workflow.
          </h2>
        </div>

        {/* Workflow layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">

          {/* Step selector — left column */}
          <div className="lg:col-span-4 space-y-1">
            {steps.map((step, i) => {
              const Icon = step.icon;
              const isActive = activeStep === i;
              return (
                <button
                  key={step.num}
                  onClick={() => setActiveStep(i)}
                  className={`w-full text-left flex items-center gap-4 px-4 py-4 rounded-btn transition-all focus-ring ${
                    isActive
                      ? 'bg-[var(--elevated)] border border-[var(--accent)]/30'
                      : 'border border-transparent hover:bg-[var(--surface)] hover:border-[var(--border)]'
                  }`}
                >
                  <span className={`flex-shrink-0 w-9 h-9 rounded-md flex items-center justify-center transition-colors ${
                    isActive ? 'bg-[var(--accent)] text-white' : 'bg-[var(--elevated)] text-[var(--text-faint)]'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="num-badge block">{step.num}</span>
                    <span className={`text-sm font-medium mt-0.5 block ${isActive ? 'text-[var(--text)]' : 'text-[var(--text-muted)]'}`}>
                      {step.label}
                    </span>
                  </div>
                  {isActive && <ChevronRight className="ml-auto w-4 h-4 text-[var(--accent)] flex-shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Detail panel — right column */}
          <div className="lg:col-span-8">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-card p-7 sm:p-9 h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-md bg-[var(--accent)] flex items-center justify-center">
                  <ActiveIcon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <span className="num-badge">{active.num}</span>
                  <h3 className="text-lg font-semibold text-[var(--text)] mt-0.5">{active.heading}</h3>
                </div>
              </div>

              <p className="text-sm sm:text-base text-[var(--text-muted)] font-light leading-relaxed mb-7">
                {active.body}
              </p>

              <div className="space-y-3">
                {active.items.map((item, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm">
                    <span
                      className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: 'var(--accent)' }}
                    />
                    <span className="text-[var(--text-muted)] font-light">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* Linear flow diagram — desktop only */}
        <div className="hidden lg:flex items-center gap-0 mt-14 overflow-x-auto">
          {['Business Data', 'Digital Twin', 'External Intelligence', 'Impact Analysis', 'Recommendations', 'Owner Decision'].map((step, i, arr) => (
            <React.Fragment key={step}>
              <div className="flex-shrink-0 px-4 py-2.5 rounded-pill border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-[var(--text-muted)] whitespace-nowrap">
                {step}
              </div>
              {i < arr.length - 1 && (
                <div className="flex-shrink-0 flex items-center">
                  <div className="w-6 h-px bg-[var(--border)]" />
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--text-faint)] -ml-0.5" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

      </div>
    </section>
  );
};
