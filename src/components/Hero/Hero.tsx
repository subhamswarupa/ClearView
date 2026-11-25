import React from 'react';
import { ArrowRight, Play } from 'lucide-react';

interface HeroProps {
  onStartDemo: () => void;
  onWatchWalkthrough: () => void;
  onSignIn: () => void;
  user?: { name: string; email: string } | null;
}

export const Hero: React.FC<HeroProps> = ({ onStartDemo, onWatchWalkthrough }) => {

  const scrollDown = () => {
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col justify-center overflow-hidden bg-[var(--bg)]"
      style={{ paddingTop: '72px' }}
    >
      {/* Subtle background grid */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(var(--accent) 1px, transparent 1px),
            linear-gradient(90deg, var(--accent) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Top-left radial glow */}
      <div
        className="absolute top-0 right-0 w-[700px] h-[700px] pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 70% 20%, rgba(91,184,188,0.09) 0%, transparent 60%)',
        }}
      />

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[var(--bg)] to-transparent pointer-events-none" />

      <div className="max-w-content mx-auto px-5 sm:px-8 w-full py-20 lg:py-28 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">

          {/* Left — Headline & CTA */}
          <div className="lg:col-span-7 space-y-8">
            {/* Eyebrow */}
            <div className="flex items-center gap-3">
              <span
                className="inline-block w-6 h-px"
                style={{ backgroundColor: 'var(--accent)' }}
              />
              <span className="label-eyebrow">Manufacturing Intelligence Platform</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-[3.6rem] font-semibold text-[var(--text)] leading-[1.05] tracking-tight">
              See the disruption.{' '}
              <span style={{ color: 'var(--accent)' }}>Understand the impact.</span>{' '}
              Decide with clarity.
            </h1>

            {/* Supporting text */}
            <p className="text-base sm:text-lg text-[var(--text-muted)] leading-relaxed max-w-xl font-light">
              ClearView connects external developments with your manufacturing operations, helping you identify business risks, understand their impact and evaluate informed decisions.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={onStartDemo}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-btn bg-[var(--accent)] hover:bg-[var(--primary-hover)] text-white text-sm font-semibold transition-all hover:-translate-y-px focus-ring shadow-lg shadow-[var(--accent)]/20"
              >
                Explore ClearView
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onWatchWalkthrough}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-btn border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--accent-muted)] text-sm font-medium transition-all focus-ring"
              >
                <Play className="w-3.5 h-3.5" style={{ fill: 'var(--accent)', color: 'var(--accent)' }} />
                See How It Works
              </button>
            </div>
          </div>

          {/* Right — Minimal data card illustration */}
          <div className="lg:col-span-5 hidden lg:block">
            <div
              className="rounded-[16px] border border-[var(--border)] bg-[var(--surface)] overflow-hidden"
              style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}
            >
              {/* Card header */}
              <div className="px-5 py-3.5 border-b border-[var(--border)] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
                  <span className="text-xs font-semibold text-[var(--text-muted)]">ClearView · Decision Summary</span>
                </div>
                <span className="text-[10px] font-mono text-[var(--text-faint)]">Live Model</span>
              </div>

              {/* Disruption event */}
              <div className="px-5 py-4 border-b border-[var(--border)] space-y-2">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex items-center justify-center w-6 h-6 rounded bg-[var(--warning)]/15 shrink-0">
                    <svg className="w-3.5 h-3.5 text-[var(--warning)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} style={{color:'var(--warning)'}}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126Z" />
                    </svg>
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[var(--text)]">Supplier disruption detected</p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5 font-light">Port congestion — Nhava Sheva. Affects 3 inbound shipments. ETA delayed 8–12 days.</p>
                  </div>
                </div>
              </div>

              {/* Impact rows */}
              <div className="px-5 py-4 space-y-2.5">
                <p className="text-[10px] uppercase font-semibold tracking-wider text-[var(--text-faint)]">Calculated Impact</p>
                {[
                  { label: 'HDPE 500 — Days of Cover', value: '9 days', level: 'danger' },
                  { label: 'Production Line 2 — Exposure', value: '₹28.5L', level: 'warning' },
                  { label: 'Customer Orders at Risk', value: '3 orders', level: 'warning' },
                  { label: 'Alternate Supplier Ready', value: 'Supplier Z', level: 'ok' },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between text-xs py-1.5 border-b border-[var(--border)] last:border-0">
                    <span className="text-[var(--text-muted)]">{row.label}</span>
                    <span className={`font-semibold tabular-nums ${
                      row.level === 'danger'  ? 'text-[var(--danger)]'  :
                      row.level === 'warning' ? 'text-[var(--warning)]' :
                                                'text-[var(--accent)]'
                    }`}>{row.value}</span>
                  </div>
                ))}
              </div>

              {/* Recommendation footer */}
              <div className="px-5 py-3.5 bg-[var(--elevated)] border-t border-[var(--border)]">
                <p className="text-[10px] uppercase font-semibold tracking-wider text-[var(--accent-muted)] mb-1.5">Recommended Action</p>
                <p className="text-xs text-[var(--text)] font-light leading-relaxed">
                  Initiate emergency order with Supplier Z. +₹25,200 cost variance protects ₹28.5L in customer commitments.
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Scroll indicator */}
        <div className="mt-20 flex justify-start">
          <button
            onClick={scrollDown}
            className="flex items-center gap-2 text-xs text-[var(--text-faint)] hover:text-[var(--text-muted)] transition-colors focus-ring rounded group"
          >
            <span
              className="inline-block w-px h-8 group-hover:h-10 transition-all"
              style={{ backgroundColor: 'var(--border)' }}
            />
            Scroll to explore
          </button>
        </div>
      </div>
    </section>
  );
};
