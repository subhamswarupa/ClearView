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
    <aside className="fixed inset-y-0 right-0 w-full sm:w-[420px] bg-[#ECE2D2] border-l border-[#DFD5C6] shadow-2xl z-50 flex flex-col justify-between animate-fadeIn select-none">
      
      {/* Top Header */}
      <div>
        <div className="p-4 bg-[#FFFFFF] border-b border-[#DFD5C6] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#611609]" />
            <h3 className="text-sm font-bold text-[#110300]">
              Recommendation Evidence Drawer
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-[#685C54] hover:text-white hover:bg-[#DFD5C6] transition-colors focus-ring"
            aria-label="Close evidence drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3 Tabs: Sources, Calculation, Assumptions */}
        <div className="grid grid-cols-3 bg-[#F6F0E9] border-b border-[#DFD5C6] text-xs">
          <button
            onClick={() => setActiveTab('sources')}
            className={`py-3 text-center font-medium border-b-2 transition-colors ${
              activeTab === 'sources'
                ? 'border-[#611609] text-[#611609]'
                : 'border-transparent text-[#685C54] hover:text-[#110300]'
            }`}
          >
            1. Sources
          </button>
          <button
            onClick={() => setActiveTab('calculation')}
            className={`py-3 text-center font-medium border-b-2 transition-colors ${
              activeTab === 'calculation'
                ? 'border-[#611609] text-[#611609]'
                : 'border-transparent text-[#685C54] hover:text-[#110300]'
            }`}
          >
            2. Calculation
          </button>
          <button
            onClick={() => setActiveTab('assumptions')}
            className={`py-3 text-center font-medium border-b-2 transition-colors ${
              activeTab === 'assumptions'
                ? 'border-[#611609] text-[#611609]'
                : 'border-transparent text-[#685C54] hover:text-[#110300]'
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
                <span className="text-[10px] uppercase font-mono text-[#611609] tracking-wider block mb-2">
                  External Verified Feeds
                </span>
                <div className="space-y-2">
                  {rec.evidence.external.map((ext, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-[#FFFFFF] border border-[#DFD5C6]">
                      <div className="flex justify-between font-mono text-[10px] text-[#685C54] mb-1">
                        <span>{ext.source}</span>
                        <span>{ext.date}</span>
                      </div>
                      <p className="text-[#110300]">{ext.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase font-mono text-[#1E5E3A] tracking-wider block mb-2">
                  Internal Private Records
                </span>
                <div className="p-3 rounded-lg bg-[#FFFFFF] border border-[#DFD5C6] space-y-2">
                  {rec.evidence.internal.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-[#685C54]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1E5E3A] shrink-0 mt-0.5" />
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
              <span className="text-[10px] uppercase font-mono text-[#611609] tracking-wider block mb-1">
                Deterministic Calculation Trace
              </span>
              <p className="text-[#685C54] text-[11px] mb-3">
                All numbers are computed by Python domain micro-services with exact unit safety:
              </p>

              <div className="space-y-2">
                {rec.calculationTrace.map((c, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-[#FFFFFF] border border-[#DFD5C6] font-mono">
                    <span className="text-[11px] text-[#611609] font-sans font-semibold block mb-0.5">
                      {c.step}
                    </span>
                    <div className="text-[10px] text-[#685C54]">{c.formula}</div>
                    <div className="text-xs font-bold text-[#110300] mt-1 text-right">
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
              <span className="text-[10px] uppercase font-mono text-[#A4580C] tracking-wider block mb-1">
                Declared Assumptions & Uncertainty
              </span>
              
              <div className="space-y-2.5">
                {rec.assumptions.map((assump, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-[#FFFFFF] border border-[#DFD5C6] flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-[#A4580C] shrink-0 mt-0.5" />
                    <p className="text-[#110300] leading-relaxed">{assump}</p>
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-lg bg-[#F6F0E9] border border-[#DFD5C6] text-[11px] text-[#685C54]">
                If any operational constraint changes, the local decision engine recomputes candidate rankings automatically.
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Drawer Footer */}
      <div className="p-4 bg-[#FFFFFF] border-t border-[#DFD5C6] flex items-center justify-between text-xs text-[#685C54]">
        <span>Audit ID: <code className="text-[#110300]">trace_hdpe_901</code></span>
        <button
          onClick={onClose}
          className="text-[#611609] hover:underline font-medium"
        >
          Close Drawer
        </button>
      </div>

    </aside>
  );
};
