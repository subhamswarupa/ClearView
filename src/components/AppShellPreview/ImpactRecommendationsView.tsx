import React, { useState } from 'react';
import { 
  Check, 
  X, 
  Clock, 
  AlertTriangle, 
  ShieldAlert, 
  TrendingUp, 
  FileText, 
  CheckCircle2, 
  Layers, 
  DollarSign,
  ChevronRight,
  ShieldCheck,
  Building
} from 'lucide-react';
import { Recommendation, DecisionRecord } from '../../types';
import { Button } from '../common/Button';

interface ImpactRecommendationsViewProps {
  recommendation: Recommendation;
  onRecordDecision: (decision: DecisionRecord) => void;
  onNavigateTab?: (tab: string) => void;
}

export const ImpactRecommendationsView: React.FC<ImpactRecommendationsViewProps> = ({
  recommendation: rec,
  onRecordDecision,
  onNavigateTab
}) => {
  const [activeTab, setActiveTab] = useState<'options' | 'evidence' | 'calculation' | 'assumptions' | 'constraints'>('options');
  const [selectedOptionId, setSelectedOptionId] = useState<string>('opt_1');
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);

  const selectedOption = rec.options.find(o => o.id === selectedOptionId) || rec.options[0];

  const handleDecision = (action: 'approved' | 'modified' | 'deferred' | 'rejected') => {
    let rationale = '';
    let preference = '';
    let message = '';

    if (action === 'approved') {
      rationale = `Approved draft PO for Supplier Z (4.2 tonnes @ ₹142/kg). Cost variance justified to avert Line 2 stoppage.`;
      preference = 'Rule: Prioritize 4-day delivery over lowest price during active logistics or weather alerts.';
      message = 'Purchase Order draft approved. Logged in Decision History & Business Preference Memory.';
    } else if (action === 'modified') {
      rationale = `Modified volume to 2.5 tonnes initial trial batch from Supplier Z; remaining requirement back-ordered with Supplier Y.`;
      preference = 'Rule: Split bulk emergency spot orders into phased trial batches when working capital is constrained.';
      message = 'Modified terms saved. Decision logged in Decision History.';
    } else if (action === 'deferred') {
      rationale = `Deferred for 24h pending corroborating bulletin from Paradip Port Authority and Supplier Y response.`;
      preference = 'Rule: Allow 24h deferral window if runway exceeds 8 days and news source is unverified.';
      message = 'Decision deferred for 24 hours. Follow-up reminder scheduled.';
    } else {
      rationale = `Rejected spot order proposal. Owner directed internal stock transfer from Warehouse B.`;
      preference = 'Rule: Prefer inter-facility stock transfers over spot market purchases when feasible.';
      message = 'Recommendation rejected. Operational override logged.';
    }

    const newRecord: DecisionRecord = {
      id: `DEC-2026-${Math.floor(Math.random() * 900) + 100}`,
      recommendationId: rec.id,
      title: `${action.toUpperCase()}: ${selectedOption.title}`,
      action,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
      decidedBy: 'Operations Director',
      rationale,
      financialSafeguard: `Safeguarded ₹28,50,000 committed revenue against PO outlay`,
      learnedPreference: preference,
      status: 'Executed'
    };

    onRecordDecision(newRecord);
    setActionSuccessMessage(message);
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#E6EDF7]">Impact Analysis & Decision Support</h2>
          <p className="text-xs text-[#9FB0C9] mt-0.5">
            Compare feasible operational alternatives evaluated against real costs, lead times, capacity, and owner constraints.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-[#EF4444] bg-[#EF4444]/15 border border-[#EF4444]/30 px-2.5 py-1 rounded-full flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="w-3.5 h-3.5" />
            Stockout Horizon: 9 Days Left
          </span>
        </div>
      </div>

      {/* Action Success Toast */}
      {actionSuccessMessage && (
        <div className="bg-[#22C55E]/15 border border-[#22C55E]/40 text-[#22C55E] p-3 rounded-xl text-xs flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{actionSuccessMessage}</span>
          </div>
          <button
            onClick={() => onNavigateTab && onNavigateTab('decision-history')}
            className="text-[11px] text-[#E6EDF7] hover:underline font-semibold"
          >
            View in Decision History →
          </button>
        </div>
      )}

      {/* Operational Impact Dashboard Card */}
      <div className="bg-[#111A2E] rounded-card border border-[#24324D] p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#24324D]">
          <span className="text-xs font-mono uppercase tracking-wider text-[#60A5FA] font-bold">
            Live Impact Assessment · Extrusion Line 2 Exposure
          </span>
          <span className="text-xs text-[#7A8BA8]">
            Source: Digital Twin Relational Traversal
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="p-3.5 bg-[#16223A] rounded-xl border border-[#24324D]">
            <span className="text-[11px] text-[#7A8BA8] block">Shortage Horizon</span>
            <span className="text-2xl font-bold text-[#EF4444] font-mono block mt-0.5">{rec.impact.stockoutDate}</span>
            <span className="text-[10px] text-[#7A8BA8] mt-0.5 block">Safety stock breaches Day 9</span>
          </div>

          <div className="p-3.5 bg-[#16223A] rounded-xl border border-[#24324D]">
            <span className="text-[11px] text-[#7A8BA8] block">Commercial Revenue Exposed</span>
            <span className="text-2xl font-bold text-[#E6EDF7] font-mono block mt-0.5">{rec.impact.totalRevenueExposed}</span>
            <span className="text-[10px] text-[#EF4444] mt-0.5 block">3 Customer POs threatened</span>
          </div>

          <div className="p-3.5 bg-[#16223A] rounded-xl border border-[#24324D]">
            <span className="text-[11px] text-[#7A8BA8] block">Idle Factory Labor Cost</span>
            <span className="text-xl font-bold text-[#F59E0B] font-mono block mt-0.5">{rec.impact.idleLaborCostPerDay}</span>
            <span className="text-[10px] text-[#7A8BA8] mt-0.5 block">If Line 2 halts unexpectedly</span>
          </div>

          <div className="p-3.5 bg-[#16223A] rounded-xl border border-[#24324D]">
            <span className="text-[11px] text-[#7A8BA8] block">Net Material Shortfall</span>
            <span className="text-2xl font-bold text-[#60A5FA] font-mono block mt-0.5">4.2 Tonnes</span>
            <span className="text-[10px] text-[#22C55E] mt-0.5 block">Grade HD-500 Virgin</span>
          </div>
        </div>
      </div>

      {/* Auditable Recommendation Card */}
      <div className="bg-[#111A2E] rounded-card border border-[#24324D] overflow-hidden shadow-2xl">
        
        {/* Recommendation Header */}
        <div className="bg-[#16223A] p-5 border-b border-[#24324D]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono uppercase text-[#A78BFA] bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 px-2.5 py-0.5 rounded-full font-semibold">
                Recommendation #{rec.id}
              </span>
              <span className="text-[10px] text-[#EF4444] bg-[#EF4444]/10 border border-[#EF4444]/30 px-2 py-0.5 rounded-full font-medium">
                {rec.priority}
              </span>
            </div>

            <div className="text-xs text-[#7A8BA8]">
              Decision Window: <span className="text-[#F59E0B] font-semibold">{rec.urgencyDays} Days Remaining</span>
            </div>
          </div>

          <h3 className="text-base sm:text-lg font-bold text-[#E6EDF7] mt-2">
            {rec.title}
          </h3>

          <p className="text-xs sm:text-sm text-[#9FB0C9] mt-1.5 leading-relaxed">
            {rec.decisionQuestion}
          </p>
        </div>

        {/* 5-Section Auditable Tabs */}
        <div className="bg-[#111A2E] px-4 border-b border-[#24324D] flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'options', label: '1. Options & Trade-Offs' },
            { id: 'evidence', label: '2. Evidence & Sources' },
            { id: 'calculation', label: '3. Calculation Trace' },
            { id: 'assumptions', label: '4. Operational Assumptions' },
            { id: 'constraints', label: '5. Business Constraints' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 px-3 text-xs font-medium border-b-2 whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'border-[#2563EB] text-[#60A5FA]'
                  : 'border-transparent text-[#7A8BA8] hover:text-[#E6EDF7]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Body */}
        <div className="p-5 min-h-[320px]">
          
          {/* TAB 1: OPTIONS & TRADE-OFFS */}
          {activeTab === 'options' && (
            <div className="space-y-4">
              <span className="text-xs text-[#7A8BA8] block">
                ClearView evaluated 3 feasible pathways against quality standards, supplier reliability, and working capital limits:
              </span>

              <div className="space-y-3">
                {rec.options.map(opt => {
                  const isSelected = selectedOptionId === opt.id;
                  return (
                    <div
                      key={opt.id}
                      onClick={() => setSelectedOptionId(opt.id)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-[#16223A] border-[#60A5FA] ring-1 ring-[#60A5FA]/40 shadow-lg'
                          : 'bg-[#0B1220]/60 border-[#24324D] hover:border-[#60A5FA]/40'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            isSelected ? 'border-[#60A5FA] bg-[#60A5FA]' : 'border-[#7A8BA8]'
                          }`}>
                            {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                          </div>
                          <span className="text-sm font-bold text-[#E6EDF7]">{opt.title}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          {opt.isRecommended && (
                            <span className="text-[10px] font-semibold bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30 px-2 py-0.5 rounded-full">
                              Highest Multi-Objective Score
                            </span>
                          )}
                          <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                            opt.riskLevel === 'Low' ? 'text-[#22C55E] bg-[#22C55E]/10' :
                            opt.riskLevel === 'Medium' ? 'text-[#F59E0B] bg-[#F59E0B]/10' :
                            'text-[#EF4444] bg-[#EF4444]/10'
                          }`}>
                            {opt.riskLevel} Operational Risk
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3 text-xs">
                        <div className="bg-[#111A2E] p-2.5 rounded-lg border border-[#24324D]">
                          <span className="text-[#7A8BA8] block text-[10px]">Total Outlay</span>
                          <span className="font-mono text-[#E6EDF7] font-semibold">{opt.cost}</span>
                          <span className="text-[10px] text-[#7A8BA8] block">{opt.costVariance}</span>
                        </div>

                        <div className="bg-[#111A2E] p-2.5 rounded-lg border border-[#24324D]">
                          <span className="text-[#7A8BA8] block text-[10px]">Lead Time</span>
                          <span className="font-mono text-[#E6EDF7] font-semibold">{opt.deliveryTime}</span>
                        </div>

                        <div className="bg-[#111A2E] p-2.5 rounded-lg border border-[#24324D]">
                          <span className="text-[#7A8BA8] block text-[10px]">Operational Outcome</span>
                          <span className="text-[#9FB0C9] text-[11px]">{opt.operationalImpact}</span>
                        </div>
                      </div>

                      <div className="mt-3 pt-2 border-t border-[#24324D]/60 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                        <div className="text-[#22C55E]">
                          <span className="font-bold">Advantages:</span> {opt.pros}
                        </div>
                        <div className="text-[#EF4444]">
                          <span className="font-bold">Trade-offs:</span> {opt.cons}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: EVIDENCE & SOURCES */}
          {activeTab === 'evidence' && (
            <div className="space-y-4 text-xs">
              <div>
                <h4 className="text-xs font-bold text-[#E6EDF7] uppercase tracking-wider font-mono mb-2">
                  External Disruption Verification
                </h4>
                <div className="space-y-2">
                  {rec.evidence.external.map((e, idx) => (
                    <div key={idx} className="p-3 bg-[#16223A] rounded-xl border border-[#24324D]">
                      <div className="flex justify-between text-[#7A8BA8] font-mono text-[10px]">
                        <span>{e.source}</span>
                        <span>{e.date}</span>
                      </div>
                      <p className="text-[#E6EDF7] mt-1 font-medium">{e.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-[#E6EDF7] uppercase tracking-wider font-mono mb-2">
                  Internal Physical Audit Records
                </h4>
                <div className="p-3.5 bg-[#16223A] rounded-xl border border-[#24324D] space-y-1.5">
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

          {/* TAB 3: CALCULATION TRACE */}
          {activeTab === 'calculation' && (
            <div className="space-y-3 text-xs">
              <span className="text-[#7A8BA8] block">
                Deterministic domain calculation trace. Every number is grounded in your verified inventory ledger:
              </span>

              <div className="space-y-2 font-mono">
                {rec.calculationTrace.map((step, idx) => (
                  <div key={idx} className="p-3 bg-[#16223A] rounded-xl border border-[#24324D] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-[#60A5FA] font-bold block">{step.step}</span>
                      <span className="text-[#7A8BA8] text-[11px] font-sans">{step.formula}</span>
                    </div>
                    <span className="text-[#E6EDF7] font-bold text-xs bg-[#111A2E] px-2.5 py-1 rounded border border-[#24324D] shrink-0">
                      = {step.result}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: ASSUMPTIONS */}
          {activeTab === 'assumptions' && (
            <div className="space-y-3 text-xs">
              <span className="text-[#7A8BA8] block">
                Operational model assumptions utilized for this recommendation:
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-[#16223A] rounded-xl border border-[#24324D] space-y-1">
                  <span className="font-bold text-[#E6EDF7] block">BOM Extrusion Scrap Factor</span>
                  <p className="text-[#9FB0C9]">3.2% scrap allowance factored into daily consumption rate (470 kg/day).</p>
                </div>
                <div className="p-3 bg-[#16223A] rounded-xl border border-[#24324D] space-y-1">
                  <span className="font-bold text-[#E6EDF7] block">Highway Route Reliability</span>
                  <p className="text-[#9FB0C9]">Supplier Z dispatch travels inland via Cuttack highway, bypassing coastal NH-16 storm alert.</p>
                </div>
                <div className="p-3 bg-[#16223A] rounded-xl border border-[#24324D] space-y-1">
                  <span className="font-bold text-[#E6EDF7] block">Incoming Inbound Shipment PO#8892</span>
                  <p className="text-[#9FB0C9]">Confirmed 800 kg shipment scheduled to arrive on Day 3 remains on track.</p>
                </div>
                <div className="p-3 bg-[#16223A] rounded-xl border border-[#24324D] space-y-1">
                  <span className="font-bold text-[#E6EDF7] block">Safety Stock Floor Requirement</span>
                  <p className="text-[#9FB0C9]">ClearView enforces a 1.0 tonne mandatory buffer for emergency order delays.</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: BUSINESS CONSTRAINTS */}
          {activeTab === 'constraints' && (
            <div className="space-y-3 text-xs">
              <span className="text-[#7A8BA8] block">
                Owner-enforced financial and operational guardrails evaluated during option scoring:
              </span>

              <div className="space-y-2">
                <div className="p-3 bg-[#16223A] rounded-xl border border-[#22C55E]/40 flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[#E6EDF7] block">Minimum Cash Reserve Floor</span>
                    <span className="text-[#7A8BA8]">Purchase order outlay of ₹5,96,400 leaves ₹18.2L in reserves (above ₹15.0L constraint).</span>
                  </div>
                  <span className="text-[#22C55E] font-bold font-mono">✓ Passed</span>
                </div>

                <div className="p-3 bg-[#16223A] rounded-xl border border-[#22C55E]/40 flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[#E6EDF7] block">Max Procurement Lead Time</span>
                    <span className="text-[#7A8BA8]">Supplier Z delivery is 4 days (within 7-day safety ceiling).</span>
                  </div>
                  <span className="text-[#22C55E] font-bold font-mono">✓ Passed</span>
                </div>

                <div className="p-3 bg-[#16223A] rounded-xl border border-[#22C55E]/40 flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[#E6EDF7] block">Supplier Reliability & BIS Quality</span>
                    <span className="text-[#7A8BA8]">Supplier Z is certified Grade HD-500 with a 98% historical on-time score.</span>
                  </div>
                  <span className="text-[#22C55E] font-bold font-mono">✓ Passed</span>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Decision Approval Actions Bar */}
        <div className="bg-[#16223A] p-4 border-t border-[#24324D] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#7A8BA8]">
            Selected: <span className="font-bold text-[#E6EDF7]">{selectedOption.title.split('[')[0]}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              onClick={() => handleDecision('rejected')}
              className="text-xs py-2 px-3 text-[#EF4444] hover:bg-[#EF4444]/15"
            >
              <X className="w-3.5 h-3.5 mr-1" />
              Reject Option
            </Button>

            <Button
              variant="secondary"
              onClick={() => handleDecision('deferred')}
              className="text-xs py-2 px-3"
            >
              <Clock className="w-3.5 h-3.5 mr-1" />
              Defer (24h)
            </Button>

            <Button
              variant="secondary"
              onClick={() => handleDecision('modified')}
              className="text-xs py-2 px-3"
            >
              Modify Terms
            </Button>

            <Button
              variant="primary"
              onClick={() => handleDecision('approved')}
              className="text-xs py-2 px-4 bg-[#22C55E] hover:bg-[#16A34A] text-white"
            >
              <Check className="w-3.5 h-3.5 mr-1" />
              Approve Draft PO →
            </Button>
          </div>
        </div>

      </div>

    </div>
  );
};
