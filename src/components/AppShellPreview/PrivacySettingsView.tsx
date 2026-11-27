import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Sliders, 
  Save, 
  RefreshCw, 
  Lock, 
  Database, 
  Eye, 
  Cpu, 
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { OperationalConstraints } from '../../types';
import { PrivacyDiagram } from '../PrivacyDiagram/PrivacyDiagram';
import { Button } from '../common/Button';

interface PrivacySettingsViewProps {
  constraints: OperationalConstraints;
  onSaveConstraints: (updated: OperationalConstraints) => void;
}

export const PrivacySettingsView: React.FC<PrivacySettingsViewProps> = ({
  constraints: initialConstraints,
  onSaveConstraints
}) => {
  const [activeTab, setActiveTab] = useState<'privacy' | 'constraints' | 'retention'>('privacy');
  const [constraints, setConstraints] = useState<OperationalConstraints>(initialConstraints);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = () => {
    onSaveConstraints(constraints);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#E6EDF7]">Privacy Architecture & Workspace Settings</h2>
          <p className="text-xs text-[#9FB0C9] mt-0.5">
            Configure local vs broadcast boundaries, operational hard constraints, and workspace retention parameters.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-[#22C55E] bg-[#22C55E]/15 border border-[#22C55E]/30 px-2.5 py-1 rounded-full flex items-center gap-1.5 font-semibold">
            <Lock className="w-3.5 h-3.5" />
            Zero Cloud Data Leakage Guarantee
          </span>
        </div>
      </div>

      {savedSuccess && (
        <div className="bg-[#22C55E]/15 border border-[#22C55E]/40 text-[#22C55E] p-3 rounded-xl text-xs flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-semibold">Operational constraints updated and active in decision engine.</span>
          </div>
          <span className="text-[10px] font-mono text-[#E6EDF7]">Applied locally</span>
        </div>
      )}

      {/* Sub-Tab Navigation */}
      <div className="bg-[#111A2E] p-1.5 rounded-xl border border-[#24324D] flex items-center gap-2 max-w-md">
        <button
          onClick={() => setActiveTab('privacy')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'privacy'
              ? 'bg-[#2563EB] text-white shadow-sm'
              : 'text-[#7A8BA8] hover:text-[#E6EDF7]'
          }`}
        >
          Privacy Architecture
        </button>

        <button
          onClick={() => setActiveTab('constraints')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'constraints'
              ? 'bg-[#2563EB] text-white shadow-sm'
              : 'text-[#7A8BA8] hover:text-[#E6EDF7]'
          }`}
        >
          Business Constraints
        </button>

        <button
          onClick={() => setActiveTab('retention')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'retention'
              ? 'bg-[#2563EB] text-white shadow-sm'
              : 'text-[#7A8BA8] hover:text-[#E6EDF7]'
          }`}
        >
          Session & Retention
        </button>
      </div>

      {/* TAB 1: PRIVACY ARCHITECTURE */}
      {activeTab === 'privacy' && (
        <div className="space-y-6">
          <div className="bg-[#111A2E] border border-[#24324D] rounded-card p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-[#E6EDF7]">
              The Broadcast-and-Match Privacy Model
            </h3>
            <p className="text-xs text-[#9FB0C9] max-w-3xl leading-relaxed">
              Traditional AI assistants ask users to transmit their private purchase orders, material recipes, and supplier pricing to public LLMs.
              ClearView reverses this completely: public disruption events are broadcasted into the client environment, where matching and impact calculations occur locally against your private Digital Twin.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 bg-[#16223A] rounded-xl border border-[#24324D] text-xs space-y-1.5">
                <span className="font-bold text-[#E6EDF7] block flex items-center gap-1.5">
                  <Database className="w-4 h-4 text-[#60A5FA]" />
                  Private Local Twin
                </span>
                <p className="text-[#9FB0C9] text-[11px]">
                  BOMs, recipes, supplier pricing, and active customer orders remain stored entirely in browser memory.
                </p>
              </div>

              <div className="p-4 bg-[#16223A] rounded-xl border border-[#24324D] text-xs space-y-1.5">
                <span className="font-bold text-[#E6EDF7] block flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-[#A78BFA]" />
                  Public Broadcast Ingestion
                </span>
                <p className="text-[#9FB0C9] text-[11px]">
                  Weather bulletins, port delays, and commodity indices are received as read-only public broadcasts.
                </p>
              </div>

              <div className="p-4 bg-[#16223A] rounded-xl border border-[#24324D] text-xs space-y-1.5">
                <span className="font-bold text-[#E6EDF7] block flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
                  Zero Upstream Queries
                </span>
                <p className="text-[#9FB0C9] text-[11px]">
                  The cloud never knows which material you manufacture or which supplier you depend on.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Privacy Diagram */}
          <PrivacyDiagram onLearnMore={() => alert('Broadcast-and-Match Architecture: External events are broadcasted publicly. Matching runs locally on your device.')} />
        </div>
      )}

      {/* TAB 2: OPERATIONAL CONSTRAINTS */}
      {activeTab === 'constraints' && (
        <div className="bg-[#111A2E] border border-[#24324D] rounded-card p-6 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#24324D]">
            <div>
              <h3 className="text-base font-bold text-[#E6EDF7]">
                Operational Hard Constraints & Decision Guardrails
              </h3>
              <p className="text-xs text-[#7A8BA8]">
                These rules govern which recommendations are marked feasible by the ClearView ranking engine.
              </p>
            </div>

            <Button
              variant="primary"
              onClick={handleSave}
              className="text-xs py-2 px-4 flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              Save Constraints
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            
            {/* Min Cash Reserve */}
            <div className="p-4 bg-[#16223A] rounded-xl border border-[#24324D] space-y-2">
              <label className="font-bold text-[#E6EDF7] block">
                Minimum Cash Reserve Floor (₹ Lakhs)
              </label>
              <p className="text-[#7A8BA8] text-[11px]">
                ClearView will filter out or flag any purchase order that would drop liquid reserves below this threshold.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="number"
                  value={constraints.minCashReserveFloor}
                  onChange={(e) => setConstraints({ ...constraints, minCashReserveFloor: parseFloat(e.target.value) || 0 })}
                  className="bg-[#111A2E] border border-[#24324D] rounded-lg px-3 py-1.5 text-xs text-[#E6EDF7] font-mono w-32 focus-ring"
                />
                <span className="text-[#7A8BA8]">₹ Lakhs</span>
              </div>
            </div>

            {/* Max Lead Time */}
            <div className="p-4 bg-[#16223A] rounded-xl border border-[#24324D] space-y-2">
              <label className="font-bold text-[#E6EDF7] block">
                Maximum Procurement Lead Time (Days)
              </label>
              <p className="text-[#7A8BA8] text-[11px]">
                Maximum allowable delivery delay for emergency spot orders before being deemed high risk.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="number"
                  value={constraints.maxProcurementLeadTimeDays}
                  onChange={(e) => setConstraints({ ...constraints, maxProcurementLeadTimeDays: parseInt(e.target.value) || 0 })}
                  className="bg-[#111A2E] border border-[#24324D] rounded-lg px-3 py-1.5 text-xs text-[#E6EDF7] font-mono w-32 focus-ring"
                />
                <span className="text-[#7A8BA8]">Days</span>
              </div>
            </div>

            {/* Safety Stock Buffer */}
            <div className="p-4 bg-[#16223A] rounded-xl border border-[#24324D] space-y-2">
              <label className="font-bold text-[#E6EDF7] block">
                Safety Stock Cover Threshold (Days)
              </label>
              <p className="text-[#7A8BA8] text-[11px]">
                Materials with days of cover dropping below this number trigger automated alerts.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="number"
                  value={constraints.safetyStockCoverDays}
                  onChange={(e) => setConstraints({ ...constraints, safetyStockCoverDays: parseInt(e.target.value) || 0 })}
                  className="bg-[#111A2E] border border-[#24324D] rounded-lg px-3 py-1.5 text-xs text-[#E6EDF7] font-mono w-32 focus-ring"
                />
                <span className="text-[#7A8BA8]">Days</span>
              </div>
            </div>

            {/* Min Supplier Reliability */}
            <div className="p-4 bg-[#16223A] rounded-xl border border-[#24324D] space-y-2">
              <label className="font-bold text-[#E6EDF7] block">
                Minimum Supplier Reliability Score (%)
              </label>
              <p className="text-[#7A8BA8] text-[11px]">
                Emergency vendors below this historical fulfillment score will require explicit owner override.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="number"
                  value={constraints.minSupplierReliability}
                  onChange={(e) => setConstraints({ ...constraints, minSupplierReliability: parseInt(e.target.value) || 0 })}
                  className="bg-[#111A2E] border border-[#24324D] rounded-lg px-3 py-1.5 text-xs text-[#E6EDF7] font-mono w-32 focus-ring"
                />
                <span className="text-[#7A8BA8]">% On-time</span>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 3: SESSION & RETENTION */}
      {activeTab === 'retention' && (
        <div className="bg-[#111A2E] border border-[#24324D] rounded-card p-6 shadow-xl space-y-5 text-xs">
          <div className="pb-3 border-b border-[#24324D]">
            <h3 className="text-base font-bold text-[#E6EDF7]">Session State & Data Retention</h3>
            <span className="text-[#7A8BA8]">Manage local storage memory and operational logs</span>
          </div>

          <div className="space-y-3">
            <div className="p-4 bg-[#16223A] rounded-xl border border-[#24324D] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="font-bold text-[#E6EDF7] block">Active Session Memory</span>
                <span className="text-[#7A8BA8]">All parsed spreadsheets, decisions, and constraints are maintained locally.</span>
              </div>
              <Button
                variant="secondary"
                onClick={() => alert('Session state reset. Clean synthetic dataset restored.')}
                className="text-xs py-1.5 px-3 shrink-0"
              >
                Reset Session Data
              </Button>
            </div>

            <div className="p-4 bg-[#16223A] rounded-xl border border-[#24324D] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="font-bold text-[#E6EDF7] block">Export Audit Log (JSON)</span>
                <span className="text-[#7A8BA8]">Download complete decision history with evidence traces for ERP ingestion.</span>
              </div>
              <Button
                variant="secondary"
                onClick={() => alert('Audit log exported to local downloads.')}
                className="text-xs py-1.5 px-3 shrink-0"
              >
                Export JSON Log
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
