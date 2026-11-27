import React from 'react';
import { Search, Bell, ChevronRight, HelpCircle, Activity } from 'lucide-react';

interface TopbarProps {
  activeTab: string;
  onToggleEvidence: () => void;
  isEvidenceOpen: boolean;
  user?: { name: string; email: string } | null;
}

export const Topbar: React.FC<TopbarProps> = ({
  activeTab,
  onToggleEvidence,
  isEvidenceOpen,
  user
}) => {
  const getTabLabel = (tab: string) => {
    switch (tab) {
      case 'overview': return 'Dashboard';
      case 'ops-supply-chain': return 'Operations · Supply Chain';
      case 'ops-warehouse': return 'Operations · Warehouse';
      case 'ops-materials': return 'Operations · Materials & Inventory';
      case 'ops-production': return 'Operations · Production & Orders';
      case 'data-management': return 'Data Management';
      case 'intelligence': return 'Disruption Intelligence';
      case 'impact-recommendations': return 'Decisions & Recommendations';
      case 'decision-history': return 'Decision History & Memory';
      case 'reports-finance': return 'Reports & Finance';
      case 'privacy-settings': return 'Settings & Privacy Boundary';
      default: return 'Dashboard';
    }
  };

  return (
    <header className="h-14 bg-[#111A2E] border-b border-[#24324D] px-4 sm:px-6 flex items-center justify-between gap-4 select-none">
      
      {/* Left: Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs text-[#7A8BA8] truncate">
        <span className="text-[#9FB0C9]">ClearView</span>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#9FB0C9]">Manufacturing Intelligence</span>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#E6EDF7] font-semibold">{getTabLabel(activeTab)}</span>
      </div>

      {/* Center: Global Search Field */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-4">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-[#7A8BA8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search materials, suppliers, BOMs, orders..."
            className="w-full bg-[#16223A] border border-[#24324D] rounded-btn pl-9 pr-3 py-1.5 text-xs text-[#E6EDF7] placeholder-[#7A8BA8] focus-ring focus:border-[#60A5FA]"
          />
        </div>
      </div>

      {/* Right: Actions & Profile */}
      <div className="flex items-center gap-3">
        {/* Toggle Evidence Drawer Button */}
        <button
          onClick={onToggleEvidence}
          className={`px-2.5 py-1.5 rounded-btn text-xs font-medium border transition-colors flex items-center gap-1.5 focus-ring ${
            isEvidenceOpen
              ? 'bg-[#2563EB]/20 border-[#2563EB] text-[#60A5FA]'
              : 'bg-[#16223A] border-[#24324D] text-[#9FB0C9] hover:text-[#E6EDF7]'
          }`}
          title="Toggle Evidence Drawer"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Evidence Drawer</span>
        </button>

        {/* Operational Engine Status Pill */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-btn bg-[#16223A] border border-[#24324D] text-xs text-[#9FB0C9]">
          <Activity className="w-3.5 h-3.5 text-[#22C55E]" />
          <span className="font-mono text-[11px]">Engine Active</span>
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            className="w-8 h-8 rounded-lg bg-[#16223A] border border-[#24324D] flex items-center justify-center text-[#9FB0C9] hover:text-[#E6EDF7] focus-ring"
            aria-label="2 notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#EF4444] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              2
            </span>
          </button>
        </div>

        {/* Avatar Menu */}
        <div className="flex items-center gap-2 pl-2 border-l border-[#24324D]">
          <div className="w-8 h-8 rounded-full bg-[#213A42] border border-[#67C6C9] flex items-center justify-center text-[#F1F8FA] text-xs font-bold">
            {user?.name ? user.name.slice(0, 2).toUpperCase() : 'CV'}
          </div>
          <div className="hidden lg:block text-left text-xs">
            <span className="font-semibold text-[#E6EDF7] block leading-none">{user?.name || 'Director'}</span>
            <span className="text-[10px] text-[#7A8BA8] leading-none mt-0.5 block">{user?.email || 'Operations'}</span>
          </div>
        </div>
      </div>

    </header>
  );
};
