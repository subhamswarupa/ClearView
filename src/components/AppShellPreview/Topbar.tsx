import React from 'react';
import { Search, Bell, Sparkles, User, ChevronRight, HelpCircle } from 'lucide-react';
import { Button } from '../common/Button';

interface TopbarProps {
  activeTab: string;
  onAskClearView: () => void;
  onToggleEvidence: () => void;
  isEvidenceOpen: boolean;
  user?: { name: string; email: string } | null;
}

export const Topbar: React.FC<TopbarProps> = ({
  activeTab,
  onAskClearView,
  onToggleEvidence,
  isEvidenceOpen,
  user
}) => {
  const getTabLabel = (tab: string) => {
    switch (tab) {
      case 'overview': return 'Overview';
      case 'twin': return 'Business Digital Twin';
      case 'data': return 'Data Centre';
      case 'intelligence': return 'External Intelligence';
      case 'recommendations': return 'Decision Workspace';
      case 'decisions': return 'Decision History & Memory';
      case 'privacy': return 'Privacy Centre & Boundary';
      case 'settings': return 'Workspace Settings';
      default: return 'Overview';
    }
  };

  return (
    <header className="h-14 bg-[#111A2E] border-b border-[#24324D] px-4 sm:px-6 flex items-center justify-between gap-4 select-none">
      
      {/* Left: Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs text-[#7A8BA8] truncate">
        <span className="text-[#9FB0C9] hover:text-[#E6EDF7] cursor-pointer">Workspaces</span>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#9FB0C9] hover:text-[#E6EDF7] cursor-pointer">Demo Workspace</span>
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

      {/* Right: Actions, AI Trigger & Avatar */}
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

        {/* AI Action Button */}
        <Button
          variant="ai"
          icon="sparkles"
          onClick={onAskClearView}
          className="text-xs py-1.5 min-h-[34px] px-3"
        >
          Ask ClearView
        </Button>

        {/* Notification Bell */}
        <div className="relative">
          <button
            className="w-8 h-8 rounded-lg bg-[#16223A] border border-[#24324D] flex items-center justify-center text-[#9FB0C9] hover:text-[#E6EDF7] focus-ring"
            aria-label="3 notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#EF4444] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              3
            </span>
          </button>
        </div>

        {/* Avatar Menu */}
        <div className="flex items-center gap-2 pl-2 border-l border-[#24324D]">
          <div className="w-8 h-8 rounded-full bg-[#213A42] border border-[#67C6C9] flex items-center justify-center text-[#F1F8FA] text-xs font-bold">
            {user?.name ? user.name.slice(0, 2).toUpperCase() : 'CV'}
          </div>
          <div className="hidden lg:block text-left text-xs">
            <span className="font-semibold text-[#E6EDF7] block leading-none">{user?.name || 'Demo User'}</span>
            <span className="text-[10px] text-[#7A8BA8] leading-none mt-0.5 block">{user?.email || 'Director'}</span>
          </div>
        </div>
      </div>

    </header>
  );
};
