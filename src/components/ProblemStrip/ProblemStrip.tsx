import React from 'react';

// The Problem section — elegant editorial layout
export const ProblemStrip: React.FC = () => {
  const impacts = [
    {
      num: '01',
      heading: 'Supplier shutdown',
      body: 'A supplier closure or logistics disruption quietly depletes your material reserves before the shortage appears in a spreadsheet.',
    },
    {
      num: '02',
      heading: 'Material shortages',
      body: 'Stockouts propagate through production plans — stopping lines, delaying shipments and triggering emergency procurement at higher cost.',
    },
    {
      num: '03',
      heading: 'Production disruption',
      body: 'Missed production stages push customer delivery dates. The knock-on consequences are rarely visible until it is too late to act.',
    },
    {
      num: '04',
      heading: 'Customer commitments at risk',
      body: 'By the time an order is missed, the business has absorbed the full cost: penalties, lost trust and strained supplier relationships.',
    },
  ];

  return (
    <section id="about" className="py-24 md:py-32 bg-[var(--surface)] border-t border-b border-[var(--border)]">
      <div className="max-w-content mx-auto px-5 sm:px-8">

        {/* Header */}
        <div className="max-w-2xl mb-16">
          <div className="flex items-center gap-3 mb-5">
            <span className="inline-block w-6 h-px" style={{ backgroundColor: 'var(--accent)' }} />
            <span className="label-eyebrow">The Problem</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text)] leading-tight">
            A disruption rarely affects just one part of a business.
          </h2>
          <p className="text-base text-[var(--text-muted)] mt-5 font-light leading-relaxed max-w-xl">
            Supplier shutdowns, material shortages, logistics disruptions and regional events create cascading consequences across inventory, production schedules and customer commitments — often by the time they appear on a report, the opportunity to act has already passed.
          </p>
        </div>

        {/* Four-column impact grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--border)]">
          {impacts.map(({ num, heading, body }) => (
            <div
              key={num}
              className="bg-[var(--surface)] p-8 space-y-4 hover:bg-[var(--elevated)] transition-colors"
            >
              <span className="num-badge">{num}</span>
              <h3 className="text-base font-semibold text-[var(--text)] mt-2">{heading}</h3>
              <p className="text-sm text-[var(--text-muted)] font-light leading-relaxed">{body}</p>
            </div>
          ))}
        </div>

        {/* Editorial callout */}
        <div className="mt-14 max-w-2xl border-l-2 border-[var(--accent)] pl-8">
          <p className="text-base sm:text-lg text-[var(--text)] font-light leading-relaxed">
            "Without a connected view of business dependencies, decisions are made on incomplete information — not because the data does not exist, but because no system connects it."
          </p>
        </div>

      </div>
    </section>
  );
};
