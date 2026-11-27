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
      style={{ paddingTop: '88px' }}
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
        <div className="grid grid-cols-1 gap-16 items-center">

          {/* Full-width Headline & CTA */}
          <div className="max-w-3xl space-y-8">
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
