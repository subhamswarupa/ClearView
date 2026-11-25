import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowRight } from 'lucide-react';

interface NavbarProps {
  onSignIn: () => void;
  onGetStarted: () => void;
  user?: { name: string; email: string } | null;
  onOpenApp?: () => void;
}

const Logo = () => (
  <div className="flex items-center gap-2.5">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="22" height="22" rx="5" stroke="var(--accent)" strokeWidth="1.5" />
      <path d="M7 12L10.5 8.5L14 12L10.5 15.5L7 12Z" fill="var(--accent)" fillOpacity="0.25" stroke="var(--accent)" strokeWidth="1.25" />
      <path d="M13 12L16.5 8.5L20 12L16.5 15.5L13 12Z" fill="var(--accent)" fillOpacity="0.08" stroke="var(--accent)" strokeWidth="1" strokeOpacity="0.5" />
    </svg>
    <span className="font-semibold text-[1.05rem] tracking-tight text-[var(--text)]">ClearView</span>
  </div>
);

export const Navbar: React.FC<NavbarProps> = ({ onSignIn, onGetStarted, user, onOpenApp }) => {
  const [isScrolled, setIsScrolled]     = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Home',          id: 'hero' },
    { label: 'How It Works',  id: 'how-it-works' },
    { label: 'Capabilities',  id: 'capabilities' },
    { label: 'Platform',      id: 'platform-preview' },
    { label: 'About',         id: 'about' },
  ];

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id: string) => {
    setIsMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 h-[72px] flex items-center transition-all duration-300 ${
        isScrolled
          ? 'bg-[var(--bg)]/95 backdrop-blur-md border-b border-[var(--border)]'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-content w-full mx-auto px-5 sm:px-8 flex items-center justify-between">

        {/* Logo */}
        <button onClick={() => scrollTo('hero')} className="focus-ring rounded-md" aria-label="ClearView Home">
          <Logo />
        </button>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
          {navLinks.map(({ label, id }) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className="text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text)] transition-colors focus-ring rounded"
            >
              {label}
            </button>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <button
              onClick={onOpenApp}
              className="text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text)] transition-colors focus-ring rounded px-3 py-1.5"
            >
              {user.name.split(' ')[0]}'s Workspace
            </button>
          ) : (
            <button
              onClick={onSignIn}
              className="text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text)] transition-colors focus-ring rounded px-3 py-1.5"
            >
              Sign In
            </button>
          )}
          <button
            onClick={onGetStarted}
            className="inline-flex items-center gap-2 text-sm font-semibold bg-[var(--accent)] hover:bg-[var(--primary-hover)] text-white px-5 py-2.5 rounded-btn transition-all hover:-translate-y-px focus-ring"
          >
            Explore Platform
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setIsMobileOpen(v => !v)}
          className="lg:hidden p-2 rounded focus-ring text-[var(--text-muted)] hover:text-[var(--text)]"
          aria-label={isMobileOpen ? 'Close menu' : 'Open menu'}
        >
          {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {isMobileOpen && (
        <div className="absolute top-[72px] left-0 right-0 bg-[var(--surface)] border-b border-[var(--border)] px-5 py-6 space-y-1 lg:hidden">
          {navLinks.map(({ label, id }) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className="block w-full text-left py-2.5 px-3 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--elevated)] rounded-btn transition-colors"
            >
              {label}
            </button>
          ))}
          <div className="pt-4 flex flex-col gap-2">
            <button onClick={onSignIn} className="text-sm text-center py-2.5 text-[var(--text-muted)]">Sign In</button>
            <button
              onClick={onGetStarted}
              className="inline-flex items-center justify-center gap-2 text-sm font-semibold bg-[var(--accent)] text-white px-5 py-3 rounded-btn"
            >
              Explore Platform <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
