import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Workflow, 
  Database, 
  Radar, 
  Lightbulb, 
  BarChart3, 
  Settings, 
  ChevronDown, 
  ChevronRight, 
  ChevronLeft,
  Truck,
  Building2,
  Box,
  Cpu,
  Wifi
} from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isCollapsed,
  setIsCollapsed
}) => {
  const { language, setLanguage } = useLanguage();
  const [isOpsExpanded, setIsOpsExpanded] = useState<boolean>(true);

  // Operations sub-items
  const opsSubItems = [
    { id: 'ops-supply-chain', label: 'Supply Chain', icon: Truck },
    { id: 'ops-warehouse', label: 'Warehouse', icon: Building2 },
    { id: 'ops-materials', label: 'Materials & Inventory', icon: Box },
    { id: 'ops-production', label: 'Production & Orders', icon: Cpu }
  ];

  const isOpsActive = activeTab.startsWith('ops-');

  return (
    <aside
      className={`h-full bg-[#111A2E] border-r border-[#24324D] flex flex-col justify-between transition-all duration-300 relative select-none ${
        isCollapsed ? 'w-[72px]' : 'w-[264px]'
      }`}
    >
      <div>
        {/* Workspace Switcher */}
        <div className="p-3 border-b border-[#24324D]">
          <div
            className={`w-full flex items-center justify-between p-2 rounded-lg bg-[#16223A] border border-[#24324D] cursor-pointer hover:border-[#60A5FA]/40 transition-colors ${
              isCollapsed ? 'justify-center p-2' : ''
            }`}
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-7 h-7 rounded-md bg-[#213A42] border border-[#67C6C9] flex items-center justify-center text-[#F1F8FA] font-bold text-xs shrink-0">
                CV
              </div>
              {!isCollapsed && (
                <div className="text-left overflow-hidden">
                  <div className="text-xs font-bold text-[#E6EDF7] truncate">
                    ClearView Workspace
                  </div>
                  <div className="text-[10px] text-[#7A8BA8] truncate">
                    Manufacturing Operations
                  </div>
                </div>
              )}
            </div>
            {!isCollapsed && <ChevronDown className="w-4 h-4 text-[#7A8BA8] shrink-0" />}
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-2 space-y-1">
          
          {/* 1. Dashboard */}
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center text-left transition-all rounded-lg relative py-2.5 px-3 focus-ring group ${
              activeTab === 'overview'
                ? 'bg-[#16223A] text-white font-medium shadow-sm'
                : 'text-[#9FB0C9] hover:bg-[#16223A]/50 hover:text-[#E6EDF7]'
            } ${isCollapsed ? 'justify-center px-0' : ''}`}
            title={isCollapsed ? 'Dashboard' : undefined}
          >
            {activeTab === 'overview' && (
              <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#60A5FA] rounded-r" />
            )}
            <div className="flex items-center gap-3 overflow-hidden">
              <LayoutDashboard className={`w-5 h-5 shrink-0 ${activeTab === 'overview' ? 'text-[#60A5FA]' : 'text-[#7A8BA8] group-hover:text-[#9FB0C9]'}`} />
              {!isCollapsed && (
                <div className="truncate">
                  <div className="text-xs font-semibold leading-none">Dashboard</div>
                  <div className="text-[10px] text-[#7A8BA8] truncate mt-1 leading-none">Overview & key alerts</div>
                </div>
              )}
            </div>
          </button>

          {/* 2. Operations (with sub-items: Supply Chain, Warehouse, Materials & Inventory, Production & Orders) */}
          <div className="space-y-0.5">
            <button
              onClick={() => {
                if (isCollapsed) {
                  setIsCollapsed(false);
                  setIsOpsExpanded(true);
                  setActiveTab('ops-supply-chain');
                } else {
                  setIsOpsExpanded(!isOpsExpanded);
                  if (!isOpsActive) setActiveTab('ops-supply-chain');
                }
              }}
              className={`w-full flex items-center justify-between text-left transition-all rounded-lg py-2.5 px-3 focus-ring group ${
                isOpsActive && !isOpsExpanded
                  ? 'bg-[#16223A] text-white font-medium'
                  : 'text-[#9FB0C9] hover:bg-[#16223A]/50 hover:text-[#E6EDF7]'
              } ${isCollapsed ? 'justify-center px-0' : ''}`}
              title={isCollapsed ? 'Operations' : undefined}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <Workflow className={`w-5 h-5 shrink-0 ${isOpsActive ? 'text-[#60A5FA]' : 'text-[#7A8BA8] group-hover:text-[#9FB0C9]'}`} />
                {!isCollapsed && (
                  <div className="truncate">
                    <div className="text-xs font-semibold leading-none">Operations</div>
                    <div className="text-[10px] text-[#7A8BA8] truncate mt-1 leading-none">Supply, inventory & factory</div>
                  </div>
                )}
              </div>
              {!isCollapsed && (
                <div className="text-[#7A8BA8]">
                  {isOpsExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                </div>
              )}
            </button>

            {/* Sub-items */}
            {!isCollapsed && isOpsExpanded && (
              <div className="pl-7 pr-1 space-y-0.5 border-l border-[#24324D] ml-5 py-1">
                {opsSubItems.map((sub) => {
                  const SubIcon = sub.icon;
                  const isSubActive = activeTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      onClick={() => setActiveTab(sub.id)}
                      className={`w-full flex items-center gap-2.5 text-left py-1.5 px-2.5 rounded-md text-xs transition-colors ${
                        isSubActive
                          ? 'bg-[#2563EB]/20 text-[#60A5FA] font-medium'
                          : 'text-[#7A8BA8] hover:text-[#E6EDF7] hover:bg-[#16223A]/40'
                      }`}
                    >
                      <SubIcon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{sub.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. Data Management (Separate Main Section) */}
          <button
            onClick={() => setActiveTab('data-management')}
            className={`w-full flex items-center text-left transition-all rounded-lg relative py-2.5 px-3 focus-ring group ${
              activeTab === 'data-management'
                ? 'bg-[#16223A] text-white font-medium shadow-sm'
                : 'text-[#9FB0C9] hover:bg-[#16223A]/50 hover:text-[#E6EDF7]'
            } ${isCollapsed ? 'justify-center px-0' : ''}`}
            title={isCollapsed ? 'Data Management' : undefined}
          >
            {activeTab === 'data-management' && (
              <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#60A5FA] rounded-r" />
            )}
            <div className="flex items-center gap-3 overflow-hidden">
              <Database className={`w-5 h-5 shrink-0 ${activeTab === 'data-management' ? 'text-[#60A5FA]' : 'text-[#7A8BA8] group-hover:text-[#9FB0C9]'}`} />
              {!isCollapsed && (
                <div className="truncate">
                  <div className="text-xs font-semibold leading-none flex items-center gap-2">
                    <span>Data Management</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full border font-mono bg-[#22C55E]/20 text-[#22C55E] border-[#22C55E]/30">
                      Excel
                    </span>
                  </div>
                  <div className="text-[10px] text-[#7A8BA8] truncate mt-1 leading-none">Upload & normalize data</div>
                </div>
              )}
            </div>
          </button>

          {/* 4. Intelligence */}
          <button
            onClick={() => setActiveTab('intelligence')}
            className={`w-full flex items-center text-left transition-all rounded-lg relative py-2.5 px-3 focus-ring group ${
              activeTab === 'intelligence'
                ? 'bg-[#16223A] text-white font-medium shadow-sm'
                : 'text-[#9FB0C9] hover:bg-[#16223A]/50 hover:text-[#E6EDF7]'
            } ${isCollapsed ? 'justify-center px-0' : ''}`}
            title={isCollapsed ? 'Intelligence' : undefined}
          >
            {activeTab === 'intelligence' && (
              <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#60A5FA] rounded-r" />
            )}
            <div className="flex items-center gap-3 overflow-hidden">
              <Radar className={`w-5 h-5 shrink-0 ${activeTab === 'intelligence' ? 'text-[#60A5FA]' : 'text-[#7A8BA8] group-hover:text-[#9FB0C9]'}`} />
              {!isCollapsed && (
                <div className="truncate">
                  <div className="text-xs font-semibold leading-none flex items-center gap-2">
                    <span>Intelligence</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full border font-mono bg-[#2563EB]/20 text-[#60A5FA] border-[#2563EB]/30">
                      2 new
                    </span>
                  </div>
                  <div className="text-[10px] text-[#7A8BA8] truncate mt-1 leading-none">External disruption feeds</div>
                </div>
              )}
            </div>
          </button>

          {/* 5. Decisions & Recommendations */}
          <button
            onClick={() => setActiveTab('impact-recommendations')}
            className={`w-full flex items-center text-left transition-all rounded-lg relative py-2.5 px-3 focus-ring group ${
              activeTab === 'impact-recommendations' || activeTab === 'decision-history'
                ? 'bg-[#16223A] text-white font-medium shadow-sm'
                : 'text-[#9FB0C9] hover:bg-[#16223A]/50 hover:text-[#E6EDF7]'
            } ${isCollapsed ? 'justify-center px-0' : ''}`}
            title={isCollapsed ? 'Decisions & Recommendations' : undefined}
          >
            {(activeTab === 'impact-recommendations' || activeTab === 'decision-history') && (
              <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#60A5FA] rounded-r" />
            )}
            <div className="flex items-center gap-3 overflow-hidden">
              <Lightbulb className={`w-5 h-5 shrink-0 ${activeTab === 'impact-recommendations' ? 'text-[#60A5FA]' : 'text-[#7A8BA8] group-hover:text-[#9FB0C9]'}`} />
              {!isCollapsed && (
                <div className="truncate">
                  <div className="text-xs font-semibold leading-none flex items-center gap-2">
                    <span>Decisions & Recommendations</span>
                  </div>
                  <div className="text-[10px] text-[#7A8BA8] truncate mt-1 leading-none">Trade-offs, options & audit</div>
                </div>
              )}
            </div>
          </button>

          {/* 6. Reports & Finance */}
          <button
            onClick={() => setActiveTab('reports-finance')}
            className={`w-full flex items-center text-left transition-all rounded-lg relative py-2.5 px-3 focus-ring group ${
              activeTab === 'reports-finance'
                ? 'bg-[#16223A] text-white font-medium shadow-sm'
                : 'text-[#9FB0C9] hover:bg-[#16223A]/50 hover:text-[#E6EDF7]'
            } ${isCollapsed ? 'justify-center px-0' : ''}`}
            title={isCollapsed ? 'Reports & Finance' : undefined}
          >
            {activeTab === 'reports-finance' && (
              <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#60A5FA] rounded-r" />
            )}
            <div className="flex items-center gap-3 overflow-hidden">
              <BarChart3 className={`w-5 h-5 shrink-0 ${activeTab === 'reports-finance' ? 'text-[#60A5FA]' : 'text-[#7A8BA8] group-hover:text-[#9FB0C9]'}`} />
              {!isCollapsed && (
                <div className="truncate">
                  <div className="text-xs font-semibold leading-none">Reports & Finance</div>
                  <div className="text-[10px] text-[#7A8BA8] truncate mt-1 leading-none">Procurement spend & cash floor</div>
                </div>
              )}
            </div>
          </button>

        </nav>
      </div>

      {/* Bottom Area: Settings Gear Icon & Status / Collapse */}
      <div className="p-2 border-t border-[#24324D] space-y-2">
        
        {/* Settings as a small gear icon button at the bottom */}
        <button
          onClick={() => setActiveTab('privacy-settings')}
          className={`w-full flex items-center rounded-lg p-2 transition-colors ${
            activeTab === 'privacy-settings'
              ? 'bg-[#16223A] text-[#60A5FA] font-medium'
              : 'text-[#7A8BA8] hover:text-[#E6EDF7] hover:bg-[#16223A]/60'
          } ${isCollapsed ? 'justify-center' : 'justify-between'}`}
          title="Settings & Privacy Boundary"
        >
          <div className="flex items-center gap-2.5">
            <Settings className="w-4 h-4 shrink-0 text-[#7A8BA8]" />
            {!isCollapsed && <span className="text-xs">Settings & Privacy</span>}
          </div>
          {!isCollapsed && <span className="text-[10px] font-mono text-[#7A8BA8]">v2.4</span>}
        </button>

        {!isCollapsed && (
          <div className="p-2.5 rounded-lg bg-[#0B1220] border border-[#24324D] space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 text-[#22C55E] font-medium">
                <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
                Local Twin: In-Memory
              </span>
              <Wifi className="w-3.5 h-3.5 text-[#22C55E]" />
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-[#24324D]/60 text-[11px]">
              <span className="text-[#7A8BA8]">Language:</span>
              <div className="flex gap-1 text-[10px] font-mono">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-1.5 py-0.5 rounded ${language === 'en' ? 'bg-[#2563EB] text-white' : 'text-[#7A8BA8]'}`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('hi')}
                  className={`px-1.5 py-0.5 rounded ${language === 'hi' ? 'bg-[#2563EB] text-white' : 'text-[#7A8BA8]'}`}
                >
                  हिंदी
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Collapse / Expand Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-full py-1.5 flex items-center justify-center text-xs text-[#7A8BA8] hover:text-[#E6EDF7] hover:bg-[#16223A] rounded transition-colors focus-ring"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          {!isCollapsed && <span className="ml-1 text-[10px]">Collapse Navigation</span>}
        </button>
      </div>
    </aside>
  );
};
