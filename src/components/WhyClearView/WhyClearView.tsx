import React from 'react';

export const WhyClearView: React.FC = () => {
  const principles = [
    {
      num: '01',
      title: 'Less manual analysis',
      body: 'Eliminate hours spent cross-referencing disconnected inventory sheets, purchase ledgers and supplier messages into one operational picture.',
    },
    {
      num: '02',
      title: 'Better resource planning',
      body: 'Align raw material procurement with upcoming production stages, scrap allowances and confirmed inbound deliveries — not just reorder points.',
    },
    {
      num: '03',
      title: 'Improved operational visibility',
      body: 'Understand immediately how an external supplier disruption or logistics delay affects specific production lines and customer commitments.',
    },
    {
      num: '04',
      title: 'More informed decisions',
      body: 'Compare feasible alternatives against real cash reserves, quality standards and delivery commitments — with evidence, not assumptions.',
    },
  ];

  return (
    <section id="about" className="py-24 md:py-32 bg-[var(--surface)] border-t border-[var(--border)]">
      <div className="max-w-content mx-auto px-5 sm:px-8">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">

          {/* Left — editorial statement */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            <div className="flex items-center gap-3">
              <span className="inline-block w-6 h-px bg-[var(--accent)]" />
              <span className="label-eyebrow text-[var(--accent-muted)]">Why ClearView</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text)] leading-tight">
              Clarity is the foundation of better decisions.
            </h2>
            <p className="text-base text-[var(--text-muted)] font-light leading-relaxed">
              Manufacturing leaders do not need another passive dashboard or ungrounded chatbot. They need a system that connects their data, understands their dependencies and presents decisions with verifiable evidence.
            </p>
            <p className="text-base text-[var(--text-muted)] font-light leading-relaxed">
              ClearView does not guess. Every figure it shows is calculated from your actual business data, traceable to its source and explainable in plain language.
            </p>
          </div>

          {/* Right — four numbered principles */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8">
            {principles.map((p) => (
              <div key={p.num} className="border-t border-[var(--border)] pt-6 space-y-3">
                <span className="num-badge">{p.num}</span>
                <h3 className="text-base font-semibold text-[var(--text)] mt-1">{p.title}</h3>
                <p className="text-sm text-[var(--text-muted)] font-light leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
};
