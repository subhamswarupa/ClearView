import React, { useState } from 'react';
import { X, ArrowLeft, Maximize2, Minimize2 } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { ConversationDock } from './ConversationDock';
import { EvidenceDrawer } from './EvidenceDrawer';
import { DashboardOverview } from './DashboardOverview';
import { DigitalTwinGraph } from '../FeatureShowcase/DigitalTwinGraph';
import { IntelligenceFeed } from '../FeatureShowcase/IntelligenceFeed';
import { AuditableRecommendation } from '../FeatureShowcase/AuditableRecommendation';
import { PrivacyDiagram } from '../PrivacyDiagram/PrivacyDiagram';

interface AppShellModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: string;
  user?: { name: string; email: string } | null;
}

export const AppShellModal: React.FC<AppShellModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'overview',
  user
}) => {
  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isEvidenceOpen, setIsEvidenceOpen] = useState(false);
  const [activeContext, setActiveContext] = useState<string>('Extrusion Line 2 · Raw Material A');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#0B1220] flex flex-col overflow-hidden animate-fadeIn">
      
      {/* Top Demo Banner & Return to Landing Button */}
      <div className="bg-[#16223A] border-b border-[#24324D] px-4 py-2 flex items-center justify-between text-xs text-[#9FB0C9]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
          <span className="font-semibold text-[#E6EDF7]">ClearView Application Runtime</span>
          <span className="text-[#7A8BA8]">· NIRMAN 2026 Interactive Demonstration (Synthetic Data)</span>
        </div>

        <button
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-btn bg-[#111A2E] hover:bg-[#24324D] text-[#E6EDF7] border border-[#24324D] text-xs font-medium transition-colors focus-ring"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Exit App & Return to Landing Page</span>
        </button>
      </div>

      {/* Main App Container */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Left Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            if (tab === 'twin') setActiveContext('Business Digital Twin · Relational Traversal');
            if (tab === 'overview') setActiveContext('Line 2 Extrusion · Raw Material A');
            if (tab === 'recommendations') setActiveContext('Recommendation #rec_hdpe_2026_01');
          }}
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
        />

        {/* Center Main Stage */}
        <div className="flex-1 flex flex-col overflow-hidden bg-[#0B1220]">
          
          {/* Top Bar */}
          <Topbar
            activeTab={activeTab}
            user={user}
            onAskClearView={() => {
              setActiveContext('Interactive Conversational Query');
              alert('AI Context activated: You can ask questions in the persistent bottom conversation dock or push to talk.');
            }}
            onToggleEvidence={() => setIsEvidenceOpen(!isEvidenceOpen)}
            isEvidenceOpen={isEvidenceOpen}
          />

          {/* Scrollable View Area */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            
            {activeTab === 'overview' && (
              <DashboardOverview
                onOpenEvidence={() => setIsEvidenceOpen(true)}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />
            )}

            {activeTab === 'twin' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-[#E6EDF7]">Business Digital Twin</h2>
                    <p className="text-xs text-[#9FB0C9]">Interactive relational model linking Suppliers, Materials, BOMs, Lines, and Orders.</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('overview')}
                    className="text-xs text-[#60A5FA] hover:underline"
                  >
                    ← Back to Overview
                  </button>
                </div>
                <DigitalTwinGraph onExploreClick={() => setIsEvidenceOpen(true)} />
              </div>
            )}

            {activeTab === 'data' && (
              <div className="space-y-4 bg-[#111A2E] p-6 rounded-card border border-[#24324D]">
                <h2 className="text-lg font-bold text-[#E6EDF7]">Data Centre · Ingestion & Validation</h2>
                <p className="text-xs text-[#9FB0C9]">Upload and manage Excel, CSV, or JSON tables. The system extracts canonical entities without guessing ambiguous columns.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
                  <div className="p-4 rounded-xl bg-[#16223A] border border-[#24324D] text-xs space-y-2">
                    <span className="font-bold text-[#E6EDF7] block">BOMs & Inventory</span>
                    <p className="text-[#9FB0C9]">boms_2026_q4.xlsx (48 items)</p>
                    <span className="text-[#22C55E] text-[11px] block">✓ Verified & Committed</span>
                  </div>
                  <div className="p-4 rounded-xl bg-[#16223A] border border-[#24324D] text-xs space-y-2">
                    <span className="font-bold text-[#E6EDF7] block">Supplier Master</span>
                    <p className="text-[#9FB0C9]">suppliers_eastern.csv (12 vendors)</p>
                    <span className="text-[#22C55E] text-[11px] block">✓ Verified & Committed</span>
                  </div>
                  <div className="p-4 rounded-xl bg-[#16223A] border border-[#24324D] text-xs space-y-2">
                    <span className="font-bold text-[#E6EDF7] block">Customer Orders</span>
                    <p className="text-[#9FB0C9]">orders_nov_dec.xlsx (18 active)</p>
                    <span className="text-[#22C55E] text-[11px] block">✓ Verified & Committed</span>
                  </div>
                </div>

                <div className="p-8 border-2 border-dashed border-[#24324D] rounded-xl text-center space-y-2 hover:border-[#60A5FA]/50 transition-colors">
                  <span className="text-sm font-semibold text-[#E6EDF7] block">Drag and drop new spreadsheet file</span>
                  <span className="text-xs text-[#7A8BA8] block">Supports CSV, XLSX up to 25MB · Sanitized in local staging quarantine</span>
                </div>
              </div>
            )}

            {activeTab === 'intelligence' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-[#E6EDF7]">External Intelligence Stream</h2>
                    <p className="text-xs text-[#9FB0C9]">Public feeds ingested without transmitting customer profile or private queries.</p>
                  </div>
                </div>
                <IntelligenceFeed />
              </div>
            )}

            {activeTab === 'recommendations' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-[#E6EDF7]">Decision Workspace</h2>
                    <p className="text-xs text-[#9FB0C9]">Auditable recommendations with full trade-off evaluation and owner sign-off.</p>
                  </div>
                </div>
                <AuditableRecommendation />
              </div>
            )}

            {activeTab === 'decisions' && (
              <div className="space-y-4 bg-[#111A2E] p-6 rounded-card border border-[#24324D]">
                <h2 className="text-lg font-bold text-[#E6EDF7]">Decision History & Business Preference Memory</h2>
                <p className="text-xs text-[#9FB0C9]">Track past operational decisions, reasons given, and owner-confirmed preferences.</p>
                
                <div className="space-y-3 pt-2">
                  <div className="p-4 rounded-xl bg-[#16223A] border border-[#24324D] text-xs space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-[#E6EDF7]">Rec #rec_hdpe_2026_01: Alternate Sourcing</span>
                      <span className="text-[10px] bg-[#22C55E]/15 text-[#22C55E] px-2 py-0.5 rounded-full font-semibold">Accepted by Director</span>
                    </div>
                    <p className="text-[#9FB0C9]">Action: Approved draft PO for 4.2 tonnes with Supplier Z at ₹142/kg. Staged delivery in 4 days.</p>
                    <div className="text-[11px] text-[#A78BFA] pt-1 border-t border-[#24324D]">
                      Learned Preference: "Prioritize 4-day delivery over lowest price during storm alerts."
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'privacy' && (
              <div className="space-y-4">
                <PrivacyDiagram onLearnMore={() => alert('ClearView enforces a broadcast-and-match model: the cloud sends broad events; local matching operates on your machine.')} />
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-4 bg-[#111A2E] p-6 rounded-card border border-[#24324D] text-xs">
                <h2 className="text-lg font-bold text-[#E6EDF7]">Workspace Settings & Constraints</h2>
                <div className="space-y-3 pt-2">
                  <div className="p-3 bg-[#16223A] rounded border border-[#24324D] flex justify-between items-center">
                    <div>
                      <span className="font-bold text-[#E6EDF7] block">Minimum Cash Reserve Constraint</span>
                      <span className="text-[#7A8BA8]">Do not recommend purchase orders that reduce reserve below ₹15,00,000</span>
                    </div>
                    <span className="text-[#22C55E] font-bold">₹15.0 Lakhs</span>
                  </div>
                  <div className="p-3 bg-[#16223A] rounded border border-[#24324D] flex justify-between items-center">
                    <div>
                      <span className="font-bold text-[#E6EDF7] block">Maximum Procurement Lead Time</span>
                      <span className="text-[#7A8BA8]">Filter out suppliers whose delivery exceeds safety buffer threshold</span>
                    </div>
                    <span className="text-[#60A5FA] font-bold">7 Days</span>
                  </div>
                </div>
              </div>
            )}

          </main>

          {/* Persistent Conversation Dock */}
          <ConversationDock
            contextModule={activeContext}
            onSendMessage={(msg) => {
              setActiveContext(`Query: "${msg.slice(0, 24)}..."`);
            }}
          />

        </div>

        {/* Right-Hand Evidence Drawer */}
        <EvidenceDrawer
          isOpen={isEvidenceOpen}
          onClose={() => setIsEvidenceOpen(false)}
        />

      </div>

    </div>
  );
};
