import React from 'react';

interface FooterProps {
  onNavigateSection: (id: string) => void;
  onOpenLogin: () => void;
}

const Logo = () => (
  <div className="flex items-center gap-2.5">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="22" height="22" rx="5" stroke="var(--accent)" strokeWidth="1.5" />
      <path d="M7 12L10.5 8.5L14 12L10.5 15.5L7 12Z" fill="var(--accent)" fillOpacity="0.25" stroke="var(--accent)" strokeWidth="1.25" />
    </svg>
    <span className="font-semibold text-sm text-[var(--text)]">ClearView</span>
  </div>
);

export const Footer: React.FC<FooterProps> = ({ onNavigateSection, onOpenLogin }) => {
  const cols = [
    {
      heading: 'Platform',
      links: [
        { label: 'Overview',           action: () => onNavigateSection('hero') },
        { label: 'How It Works',       action: () => onNavigateSection('how-it-works') },
        { label: 'Capabilities',       action: () => onNavigateSection('capabilities') },
        { label: 'Platform Preview',   action: () => onNavigateSection('platform-preview') },
      ],
    },
    {
      heading: 'Application',
      links: [
        { label: 'Business Twin',       action: () => onOpenLogin() },
        { label: 'Intelligence',        action: () => onOpenLogin() },
        { label: 'Impact & Decisions',  action: () => onOpenLogin() },
        { label: 'Sign In',             action: () => onOpenLogin() },
      ],
    },
    {
      heading: 'Resources',
      links: [
        { label: 'Contact',      action: () => { window.location.href = 'mailto:sreyansmohapatra90@gmail.com'; } },
        { label: 'Privacy Policy', action: () => {} },
        { label: 'Terms of Service', action: () => {} },
      ],
    },
  ];

  return (
    <footer className="bg-[var(--bg)] border-t border-[var(--border)] pt-16 pb-10 text-xs text-[var(--text-muted)]">
      <div className="max-w-content mx-auto px-5 sm:px-8">

        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 pb-12 border-b border-[var(--border)]">

          {/* Brand */}
          <div className="col-span-2 space-y-4">
            <Logo />
            <p className="text-xs text-[var(--text-faint)] max-w-xs leading-relaxed font-light">
              A manufacturing intelligence and decision-support platform that connects external disruptions with your internal business dependencies to help you make informed decisions.
            </p>
          </div>

          {/* Nav columns */}
          {cols.map((col) => (
            <div key={col.heading} className="space-y-3">
              <h4 className="text-[10px] uppercase font-semibold tracking-wider text-[var(--text-faint)]">
                {col.heading}
              </h4>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <button
                      onClick={link.action}
                      className="hover:text-[var(--accent)] transition-colors text-left"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}

        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-[var(--text-faint)]">
          <span>© {new Date().getFullYear()} ClearView · Manufacturing Intelligence Platform</span>
          <span>Built with clarity, evidence and purpose.</span>
        </div>

      </div>
    </footer>
  );
};
