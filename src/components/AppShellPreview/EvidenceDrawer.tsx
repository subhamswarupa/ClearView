import React, { useState } from 'react';
import { X, FileText, Calculator, AlertCircle, Database, CheckCircle2, Shield } from 'lucide-react';
import { mockRecommendation } from '../../data/mockRecommendations';

interface EvidenceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EvidenceDrawer: React.FC<EvidenceDrawerProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'sources' | 'calculation' | 'assumptions'>('sources');

  if (!isOpen) return null;

  const rec = mockRecommendation;

  return (
    <aside className="fixed inset-y-0 right-0 w-full sm:w-[420px] bg-[#111A2E] border-l border-[#24324D] shadow-2xl z-50 flex flex-col justify-between animate-fadeIn select-none">
      
      {/* Top Header */}
      <div>
        <div className="p-4 bg-[#16223A] border-b border-[#24324D] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#60A5FA]" />
            <h3 className="text-sm font-bold text-[#E6EDF7]">
              Recommendation Evidence Drawer
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-[#7A8BA8] hover:text-white hover:bg-[#24324D] transition-colors focus-ring"
            aria-label="Close evidence drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3 Tabs: Sources, Calculation, Assumptions */}
        <div className="grid grid-cols-3 bg-[#0B1220] border-b border-[#24324D] text-xs">
          <button
            onClick={() => setActiveTab('sources')}
            className={`py-3 text-center font-medium border-b-2 transition-colors ${
              activeTab === 'sources'
                ? 'border-[#2563EB] text-[#60A5FA]'
                : 'border-transparent text-[#7A8BA8] hover:text-[#E6EDF7]'
            }`}
          >
            1. Sources
          </button>
          <button
            onClick={() => setActiveTab('calculation')}
            className={`py-3 text-center font-medium border-b-2 transition-colors ${
              activeTab === 'calculation'
                ? 'border-[#2563EB] text-[#60A5FA]'
                : 'border-transparent text-[#7A8BA8] hover:text-[#E6EDF7]'
            }`}
          >
            2. Calculation
          </button>
          <button
            onClick={() => setActiveTab('assumptions')}
            className={`py-3 text-center font-medium border-b-2 transition-colors ${
              activeTab === 'assumptions'
                ? 'border-[#2563EB] text-[#60A5FA]'
                : 'border-transparent text-[#7A8BA8] hover:text-[#E6EDF7]'
            }`}
          >
            3. Assumptions
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-5 overflow-y-auto max-h-[calc(100vh-220px)] space-y-4 text-xs">
          
          {/* TAB 1: SOURCES */}
          {activeTab === 'sources' && (
            <div className="space-y-4">
              <div>
                <span className="text-[10px] uppercase font-mono text-[#60A5FA] tracking-wider block mb-2">
                  External Verified Feeds
                </span>
                <div className="space-y-2">
                  {rec.evidence.external.map((ext, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-[#16223A] border border-[#24324D]">
                      <div className="flex justify-between font-mono text-[10px] text-[#7A8BA8] mb-1">
                        <span>{ext.source}</span>
                        <span>{ext.date}</span>
                      </div>
                      <p className="text-[#E6EDF7]">{ext.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase font-mono text-[#22C55E] tracking-wider block mb-2">
                  Internal Private Records
                </span>
                <div className="p-3 rounded-lg bg-[#16223A] border border-[#24324D] space-y-2">
                  {rec.evidence.internal.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-[#9FB0C9]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CALCULATION */}
          {activeTab === 'calculation' && (
            <div className="space-y-3">
              <span className="text-[10px] uppercase font-mono text-[#60A5FA] tracking-wider block mb-1">
                Deterministic Calculation Trace
              </span>
              <p className="text-[#7A8BA8] text-[11px] mb-3">
                All numbers are computed by Python domain micro-services with exact unit safety:
              </p>

              <div className="space-y-2">
                {rec.calculationTrace.map((c, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-[#16223A] border border-[#24324D] font-mono">
                    <span className="text-[11px] text-[#60A5FA] font-sans font-semibold block mb-0.5">
                      {c.step}
                    </span>
                    <div className="text-[10px] text-[#7A8BA8]">{c.formula}</div>
                    <div className="text-xs font-bold text-[#E6EDF7] mt-1 text-right">
                      = {c.result}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: ASSUMPTIONS */}
          {activeTab === 'assumptions' && (
            <div className="space-y-3">
              <span className="text-[10px] uppercase font-mono text-[#F59E0B] tracking-wider block mb-1">
                Declared Assumptions & Uncertainty
              </span>
              
              <div className="space-y-2.5">
                {rec.assumptions.map((assump, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-[#16223A] border border-[#24324D] flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                    <p className="text-[#E6EDF7] leading-relaxed">{assump}</p>
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-lg bg-[#0B1220] border border-[#24324D] text-[11px] text-[#7A8BA8]">
                If any operational constraint changes, the local decision engine recomputes candidate rankings automatically.
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Drawer Footer */}
      <div className="p-4 bg-[#16223A] border-t border-[#24324D] flex items-center justify-between text-xs text-[#7A8BA8]">
        <span>Audit ID: <code className="text-[#E6EDF7]">trace_hdpe_901</code></span>
        <button
          onClick={onClose}
          className="text-[#60A5FA] hover:underline font-medium"
        >
          Close Drawer
        </button>
      </div>

    </aside>
  );
};
