import React from 'react';
import { 
  LayoutDashboard, 
  Network, 
  Database, 
  Radar, 
  Lightbulb, 
  ClipboardCheck, 
  ShieldCheck, 
  Settings, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight,
  Wifi,
  Sparkles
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

  const navItems = [
    {
      id: 'overview',
      label: 'Overview',
      desc: 'What needs attention today',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'twin',
      label: 'Business Twin',
      desc: 'Suppliers, materials, products, orders',
      icon: Network,
      badge: null
    },
    {
      id: 'data',
      label: 'Data Centre',
      desc: 'Imports, mapping, validation',
      icon: Database,
      badge: null
    },
    {
      id: 'intelligence',
      label: 'Intelligence',
      desc: 'External events and sources',
      icon: Radar,
      badge: { text: '3 new', color: 'bg-[#2563EB]/20 text-[#60A5FA] border-[#2563EB]/30' }
    },
    {
      id: 'recommendations',
      label: 'Recommendations',
      desc: 'Options and trade-offs',
      icon: Lightbulb,
      badge: { text: '2 open', color: 'bg-[#F59E0B]/20 text-[#F59E0B] border-[#F59E0B]/30' }
    },
    {
      id: 'decisions',
      label: 'Decisions',
      desc: 'History and preferences',
      icon: ClipboardCheck,
      badge: null
    },
    {
      id: 'privacy',
      label: 'Privacy Centre',
      desc: 'Local vs cloud boundary',
      icon: ShieldCheck,
      badge: null
    }
  ];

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
              <div className="w-7 h-7 rounded-md bg-gradient-to-br from-[#2563EB] to-[#8B5CF6] flex items-center justify-center text-white font-bold text-xs shrink-0">
                CV
              </div>
              {!isCollapsed && (
                <div className="text-left overflow-hidden">
                  <div className="text-xs font-bold text-[#E6EDF7] truncate">
                    Demo Workspace
                  </div>
                  <div className="text-[10px] text-[#7A8BA8] truncate">
                    Manufacturing
                  </div>
                </div>
              )}
            </div>
            {!isCollapsed && <ChevronDown className="w-4 h-4 text-[#7A8BA8] shrink-0" />}
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center text-left transition-all rounded-lg relative py-2.5 px-3 focus-ring group ${
                  isActive
                    ? 'bg-[#16223A] text-white font-medium shadow-sm'
                    : 'text-[#9FB0C9] hover:bg-[#16223A]/50 hover:text-[#E6EDF7]'
                } ${isCollapsed ? 'justify-center px-0' : ''}`}
                title={isCollapsed ? item.label : undefined}
              >
                {/* 3px blue left indicator on active */}
                {isActive && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#2563EB] rounded-r" />
                )}

                <div className="flex items-center gap-3 overflow-hidden">
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#60A5FA]' : 'text-[#7A8BA8] group-hover:text-[#9FB0C9]'}`} />
                  {!isCollapsed && (
                    <div className="truncate">
                      <div className="text-xs font-semibold leading-none flex items-center gap-2">
                        <span>{item.label}</span>
                        {item.badge && (
                          <span className={`text-[9px] px-1.5 py-0.2 rounded-full border font-mono ${item.badge.color}`}>
                            {item.badge.text}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-[#7A8BA8] truncate mt-1 leading-none">
                        {item.desc}
                      </div>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </nav>

        {/* Divider & Settings */}
        <div className="p-2 border-t border-[#24324D] mt-2">
          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center text-left rounded-lg py-2.5 px-3 transition-colors ${
              activeTab === 'settings'
                ? 'bg-[#16223A] text-white'
                : 'text-[#9FB0C9] hover:bg-[#16223A]/50 hover:text-[#E6EDF7]'
            } ${isCollapsed ? 'justify-center px-0' : ''}`}
            title={isCollapsed ? 'Settings' : undefined}
          >
            <Settings className="w-5 h-5 text-[#7A8BA8] shrink-0" />
            {!isCollapsed && (
              <div className="ml-3 truncate">
                <div className="text-xs font-semibold leading-none">Settings</div>
                <div className="text-[10px] text-[#7A8BA8] mt-1 leading-none">Language, limits, retention</div>
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Bottom Status Card */}
      <div className="p-2 border-t border-[#24324D] space-y-2">
        {!isCollapsed ? (
          <div className="p-2.5 rounded-lg bg-[#0B1220] border border-[#24324D] space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 text-[#22C55E] font-medium">
                <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
                Local Gateway: Connected
              </span>
              <Wifi className="w-3.5 h-3.5 text-[#22C55E]" />
            </div>

            <div className="text-[10px] text-[#7A8BA8] flex justify-between">
              <span>Feed updated 5 min ago</span>
              <span className="font-mono">v2.0-local</span>
            </div>

            {/* Language toggle inside sidebar */}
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
        ) : (
          <div className="flex justify-center py-2" title="Local Gateway: Connected">
            <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E] animate-pulse" />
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
