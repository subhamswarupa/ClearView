import React, { useState } from 'react';
import { Check, X, Clock, HelpCircle, ShieldAlert, Sparkles, ChevronDown, ChevronUp, AlertCircle, FileText } from 'lucide-react';
import { mockRecommendation } from '../../data/mockRecommendations';
import { Button } from '../common/Button';

export const AuditableRecommendation: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'options' | 'evidence' | 'impact' | 'assumptions' | 'constraints'>('options');
  const [selectedOptionId, setSelectedOptionId] = useState<string>('opt_1');
  const [decisionState, setDecisionState] = useState<'pending' | 'accepted' | 'modified' | 'deferred' | 'rejected'>('pending');
  const [decisionNote, setDecisionNote] = useState<string>('');

  const rec = mockRecommendation;

  const handleAction = (action: 'accepted' | 'modified' | 'deferred' | 'rejected') => {
    setDecisionState(action);
    if (action === 'accepted') {
      setDecisionNote('Decision logged: Draft PO initiated for Supplier Z (4.2t @ ₹142/kg). Stored in Business Preference Memory.');
    } else if (action === 'modified') {
      setDecisionNote('Decision logged: Volume adjusted to 2.5t initial trial batch. Preference rule flagged for owner confirmation.');
    } else if (action === 'deferred') {
      setDecisionNote('Decision logged: Deferred for 24h pending corroborating bulletin from Paradip Port Authority.');
    } else {
      setDecisionNote('Decision logged: Rejected. Owner stated preference for in-house stock reallocation.');
    }
  };

  return (
    <div className="bg-[#111A2E] rounded-card border border-[#24324D] overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="bg-[#16223A] p-5 border-b border-[#24324D]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase text-[#A78BFA] bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 px-2.5 py-0.5 rounded-full font-semibold">
              Auditable Recommendation #{rec.id}
            </span>
            <span className="text-[10px] text-[#EF4444] bg-[#EF4444]/10 border border-[#EF4444]/30 px-2 py-0.5 rounded-full font-medium">
              {rec.priority}
            </span>
          </div>

          <div className="text-xs text-[#7A8BA8]">
            Expires in: <span className="text-[#F59E0B] font-semibold">{rec.urgencyDays} Days</span>
          </div>
        </div>

        <h3 className="text-base sm:text-lg font-bold text-[#E6EDF7] mt-2">
          {rec.title}
        </h3>
        
        <p className="text-xs sm:text-sm text-[#9FB0C9] mt-1.5 leading-relaxed">
          {rec.decisionQuestion}
        </p>
      </div>

      {/* 5-Section Tab Selector */}
      <div className="bg-[#111A2E] px-4 border-b border-[#24324D] flex items-center gap-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'options', label: '1. Options & Trade-offs' },
          { id: 'evidence', label: '2. Evidence & Sources' },
          { id: 'impact', label: '3. Calculated Impact' },
          { id: 'assumptions', label: '4. Assumptions' },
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
      <div className="p-5 min-h-[300px]">
        {/* TAB 1: OPTIONS */}
        {activeTab === 'options' && (
          <div className="space-y-3.5">
            <span className="text-xs text-[#7A8BA8] block">
              ClearView generated 3 feasible pathways after filtering out suppliers failing quality or MOQ constraints:
            </span>

            <div className="space-y-3">
              {rec.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                return (
                  <div
                    key={opt.id}
                    onClick={() => setSelectedOptionId(opt.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[#16223A] border-[#60A5FA] shadow-md ring-1 ring-[#60A5FA]/30'
                        : 'bg-[#0B1220]/60 border-[#24324D] hover:border-[#60A5FA]/40'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="recommendationOption"
                          checked={isSelected}
                          onChange={() => setSelectedOptionId(opt.id)}
                          className="text-[#2563EB] focus:ring-0"
                        />
                        <h4 className="text-sm font-bold text-[#E6EDF7]">
                          {opt.title}
                        </h4>
                      </div>
                      
                      {opt.isRecommended && (
                        <span className="text-[10px] bg-[#22C55E]/15 border border-[#22C55E]/30 text-[#22C55E] px-2 py-0.5 rounded-full font-semibold self-start sm:self-auto">
                          Recommended by Deterministic Engine
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 pt-3 border-t border-[#24324D]/60 text-xs">
                      <div>
                        <span className="text-[#7A8BA8] block text-[10px]">Landed Cost</span>
                        <span className="text-[#E6EDF7] font-semibold">{opt.cost}</span>
                      </div>
                      <div>
                        <span className="text-[#7A8BA8] block text-[10px]">Delivery Time</span>
                        <span className="text-[#60A5FA] font-semibold">{opt.deliveryTime}</span>
                      </div>
                      <div>
                        <span className="text-[#7A8BA8] block text-[10px]">Operational Risk</span>
                        <span className={`font-semibold ${opt.riskLevel === 'Low' ? 'text-[#22C55E]' : opt.riskLevel === 'Medium' ? 'text-[#F59E0B]' : 'text-[#EF4444]'}`}>
                          {opt.riskLevel} Risk
                        </span>
                      </div>
                      <div>
                        <span className="text-[#7A8BA8] block text-[10px]">Line 2 Impact</span>
                        <span className="text-[#E6EDF7] truncate block">{opt.operationalImpact}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: EVIDENCE */}
        {activeTab === 'evidence' && (
          <div className="space-y-4 text-xs">
            <div>
              <span className="text-xs uppercase font-mono text-[#60A5FA] tracking-wider block mb-2">
                External Intelligence Evidence
              </span>
              <div className="space-y-2">
                {rec.evidence.external.map((item, i) => (
                  <div key={i} className="p-3 rounded bg-[#16223A] border border-[#24324D]">
                    <div className="flex justify-between font-mono text-[10px] text-[#7A8BA8] mb-1">
                      <span>{item.source}</span>
                      <span>{item.date}</span>
                    </div>
                    <p className="text-[#E6EDF7]">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <span className="text-xs uppercase font-mono text-[#22C55E] tracking-wider block mb-2">
                Internal Validated Records (ERP & Digital Twin)
              </span>
              <div className="p-3 rounded bg-[#16223A] border border-[#24324D] space-y-1.5 text-[#9FB0C9]">
                {rec.evidence.internal.map((item, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="text-[#60A5FA]">•</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: IMPACT */}
        {activeTab === 'impact' && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 bg-[#16223A] border border-[#EF4444]/40 rounded-lg">
                <span className="text-[#7A8BA8] block text-[11px]">Unmitigated Stockout Date</span>
                <span className="text-lg font-bold text-[#EF4444]">{rec.impact.stockoutDate}</span>
                <span className="text-[10px] text-[#7A8BA8] block mt-1">If no supplier purchase order is executed</span>
              </div>
              <div className="p-3.5 bg-[#16223A] border border-[#24324D] rounded-lg">
                <span className="text-[#7A8BA8] block text-[11px]">Commercial Revenue at Risk</span>
                <span className="text-lg font-bold text-[#E6EDF7]">{rec.impact.totalRevenueExposed}</span>
                <span className="text-[10px] text-[#7A8BA8] block mt-1">Across 3 customer purchase orders</span>
              </div>
            </div>

            <span className="text-xs uppercase font-mono text-[#7A8BA8] tracking-wider block mt-2">
              Orders Subject to Disruption:
            </span>
            <div className="space-y-2">
              {rec.impact.ordersAtRisk.map(order => (
                <div key={order.orderId} className="flex items-center justify-between p-2.5 rounded bg-[#0B1220] border border-[#24324D]">
                  <div>
                    <span className="font-semibold text-[#E6EDF7]">{order.orderId} — {order.customer}</span>
                    <span className="text-[10px] text-[#7A8BA8] block">Due date: in {order.dueDate}</span>
                  </div>
                  <span className="font-mono text-[#F59E0B] font-bold">{order.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: ASSUMPTIONS */}
        {activeTab === 'assumptions' && (
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded bg-[#16223A] border border-[#F59E0B]/30 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
              <p className="text-[#9FB0C9]">
                ClearView strictly differentiates confirmed facts from working assumptions. If any assumption below is incorrect, operators can adjust parameters.
              </p>
            </div>

            <div className="space-y-2">
              {rec.assumptions.map((assump, i) => (
                <div key={i} className="p-3 rounded bg-[#0B1220] border border-[#24324D] flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#16223A] border border-[#24324D] flex items-center justify-center text-[10px] font-mono text-[#7A8BA8] shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-[#E6EDF7] leading-relaxed">{assump}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: CONSTRAINTS */}
        {activeTab === 'constraints' && (
          <div className="space-y-2.5 text-xs">
            <span className="text-xs text-[#7A8BA8] block mb-2">
              Hard operational and financial guardrails applied during candidate ranking:
            </span>
            {rec.businessConstraints.map((constraint, i) => (
              <div key={i} className="p-3 rounded bg-[#16223A] border border-[#22C55E]/30 flex items-start gap-2 text-[#E6EDF7]">
                <Check className="w-4 h-4 text-[#22C55E] shrink-0 mt-0.5" />
                <span>{constraint}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Decision Status Bar */}
      {decisionState !== 'pending' && (
        <div className="px-5 py-3 bg-[#16223A] border-t border-[#24324D] flex items-center gap-2 text-xs text-[#22C55E] animate-fadeIn">
          <Sparkles className="w-4 h-4 text-[#A78BFA]" />
          <span>{decisionNote}</span>
        </div>
      )}

      {/* Human Approval Action Bar (Buttons: Accept, Modify, Defer, Reject) */}
      <div className="bg-[#16223A] px-5 py-4 border-t border-[#24324D] flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#7A8BA8]">
          Action required: <span className="text-[#E6EDF7] font-semibold">Human approval mandated before any PO generation</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleAction('rejected')}
            className="px-3 py-2 rounded-btn text-xs font-medium bg-transparent hover:bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#EF4444] transition-colors focus-ring"
          >
            Reject
          </button>
          <button
            onClick={() => handleAction('deferred')}
            className="px-3 py-2 rounded-btn text-xs font-medium bg-[#111A2E] hover:bg-[#24324D] border border-[#24324D] text-[#9FB0C9] transition-colors focus-ring"
          >
            Defer (24h)
          </button>
          <button
            onClick={() => handleAction('modified')}
            className="px-3 py-2 rounded-btn text-xs font-medium bg-[#111A2E] hover:bg-[#24324D] border border-[#24324D] text-[#60A5FA] transition-colors focus-ring"
          >
            Modify Volume
          </button>
          <Button
            variant="primary"
            onClick={() => handleAction('accepted')}
            className="text-xs py-2 min-h-[38px]"
          >
            Accept & Draft PO
          </Button>
        </div>
      </div>
    </div>
  );
};
