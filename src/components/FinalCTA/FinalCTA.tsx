import React from 'react';
import { ArrowRight } from 'lucide-react';

interface FinalCTAProps {
  onGetStarted: () => void;
}

export const FinalCTA: React.FC<FinalCTAProps> = ({ onGetStarted }) => (
  <section className="py-24 md:py-32 bg-[var(--bg)] border-t border-[var(--border)] relative overflow-hidden">
    {/* Subtle background glow */}
    <div
      className="absolute inset-0 pointer-events-none"
      style={{ background: 'radial-gradient(circle 500px at 50% 60%, rgba(91,184,188,0.06), transparent 70%)' }}
    />

    <div className="max-w-content mx-auto px-5 sm:px-8 relative z-10">
      <div className="max-w-2xl">
        {/* Eyebrow */}
        <div className="flex items-center gap-3 mb-6">
          <span className="inline-block w-6 h-px" style={{ backgroundColor: 'var(--accent)' }} />
          <span className="label-eyebrow">Begin with ClearView</span>
        </div>

        {/* Headline */}
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-[var(--text)] leading-tight">
          Make business decisions with a clearer picture.
        </h2>

        {/* Supporting text */}
        <p className="text-base sm:text-lg text-[var(--text-muted)] mt-5 font-light leading-relaxed max-w-lg">
          Bring business dependencies, external intelligence and operational impact into one decision-support workflow.
        </p>

        {/* CTA */}
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <button
            onClick={onGetStarted}
            className="inline-flex items-center gap-2.5 px-7 py-4 rounded-btn bg-[var(--accent)] hover:bg-[var(--primary-hover)] text-white text-sm font-semibold transition-all hover:-translate-y-px shadow-lg shadow-[var(--accent)]/20 focus-ring"
          >
            Explore the ClearView Platform
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  </section>
);
