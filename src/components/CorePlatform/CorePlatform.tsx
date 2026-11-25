import React, { useState } from 'react';
import { Network, Globe, BarChart2, CheckSquare } from 'lucide-react';

const capabilities = [
  {
    num: '01',
    icon: Network,
    title: 'Business Digital Twin',
    tagline: 'Understand how your business dependencies connect.',
    description: 'Understand how suppliers, materials, inventory, production stages and customer orders depend on one another. When a disruption touches any node in the network, ClearView traces its path through the entire business automatically.',
    details: [
      'Supplier → Material → Inventory → Production → Order mapping',
      'Bill of Materials and scrap factor integration',
      'Real-time recalculation as conditions change',
      'Importable via Excel, CSV or JSON — no manual mapping',
    ],
  },
  {
    num: '02',
    icon: Globe,
    title: 'External Intelligence',
    tagline: 'Know when the outside world affects your operations.',
    description: 'Identify external developments — logistics disruptions, commodity price shifts, weather events, regulatory changes — and determine their relevance to your specific supplier and material dependencies before they escalate.',
    details: [
      'Port congestion and logistics disruption signals',
      'Raw material price and availability monitoring',
      'Weather and regional risk alerts',
      'Policy and compliance change notifications',
    ],
  },
  {
    num: '03',
    icon: BarChart2,
    title: 'Impact Analysis',
    tagline: 'Understand the precise operational and financial exposure.',
    description: 'Calculate material shortfalls, production exposure, affected customer orders and financial implications using deterministic arithmetic — not AI estimation. Every figure is traceable to its source data.',
    details: [
      'Exact days of usable stock cover per material',
      'Production line exposure by order and stage',
      'Customer order delivery risk and financial value at stake',
      'Cash flow implications of each remediation path',
    ],
  },
  {
    num: '04',
    icon: CheckSquare,
    title: 'Decision Support',
    tagline: 'Compare options. Understand trade-offs. Decide with evidence.',
    description: 'Compare feasible alternatives through costs, lead times, operational constraints and evidence. ClearView presents structured options with supporting data so you can evaluate each path with a complete picture before making a commitment.',
    details: [
      'Multiple feasible alternatives with cost and lead time comparison',
      'Full evidence chain for every recommendation',
      'Operational constraint validation before options are shown',
      'Owner approval required — no automatic actions',
    ],
  },
];

export const CorePlatform: React.FC = () => {
  const [active, setActive] = useState(0);
  const cap = capabilities[active];
  const CapIcon = cap.icon;

  return (
    <section id="capabilities" className="py-24 md:py-32 bg-[var(--light-bg)] text-[var(--text-dark)] border-t border-[var(--light-border)]">
      <div className="max-w-content mx-auto px-5 sm:px-8">

        {/* Header */}
        <div className="max-w-2xl mb-16">
          <div className="flex items-center gap-3 mb-5">
            <span className="inline-block w-6 h-px bg-[var(--accent)]" />
            <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-[var(--accent-muted)]">
              Core Capabilities
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text-dark)] leading-tight">
            Four capabilities. One connected platform.
          </h2>
          <p className="text-base text-[var(--text-dark-muted)] mt-5 font-light leading-relaxed max-w-xl">
            ClearView does not replace your existing systems. It connects them — building the missing decision layer that links data to action.
          </p>
        </div>

        {/* Tab selectors */}
        <div className="flex flex-wrap gap-2 mb-10">
          {capabilities.map((c, i) => {
            const Icon = c.icon;
            return (
              <button
                key={c.num}
                onClick={() => setActive(i)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-btn text-sm font-medium transition-all focus-ring ${
                  active === i
                    ? 'bg-[var(--text-dark)] text-white'
                    : 'bg-[var(--light-surface)] border border-[var(--light-border)] text-[var(--text-dark-muted)] hover:text-[var(--text-dark)] hover:border-[var(--text-dark)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {c.title}
              </button>
            );
          })}
        </div>

        {/* Detail panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-[var(--text-dark)] flex items-center justify-center">
                <CapIcon className="w-5 h-5 text-white" />
              </div>
              <span className="num-badge text-[var(--text-dark-muted)]">{cap.num}</span>
            </div>

            <div>
              <h3 className="text-2xl sm:text-3xl font-semibold text-[var(--text-dark)] leading-tight">
                {cap.title}
              </h3>
              <p className="text-sm font-medium text-[var(--accent)] mt-2">{cap.tagline}</p>
            </div>

            <p className="text-sm sm:text-base text-[var(--text-dark-muted)] font-light leading-relaxed">
              {cap.description}
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white border border-[var(--light-border)] rounded-card p-7 shadow-sm space-y-3.5">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-wider text-[var(--text-dark-muted)] mb-4">
                What it covers
              </p>
              {cap.details.map((item, i) => (
                <div key={i} className="flex items-start gap-3.5 py-3 border-b border-[var(--light-border)] last:border-0">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--accent)] flex-shrink-0" />
                  <span className="text-sm text-[var(--text-dark-muted)] font-light leading-relaxed">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
