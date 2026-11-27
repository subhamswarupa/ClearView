import React from 'react';

interface DemoDataBadgeProps {
  className?: string;
}

/** Small, explicit marker for simulated content. Never used on user messages. */
export const DemoDataBadge: React.FC<DemoDataBadgeProps> = ({ className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[9px] font-mono font-semibold tracking-wider text-[#F59E0B] uppercase ${className}`}
    title="Simulated response — not live supplier, market or inventory data"
  >
    Demo Data
  </span>
);
