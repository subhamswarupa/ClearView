import React, { useState } from 'react';
import { 
  ClipboardCheck, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  XCircle, 
  Sparkles, 
  Search, 
  Filter, 
  ShieldCheck,
  Brain,
  History,
  ArrowRight
} from 'lucide-react';
import { DecisionRecord } from '../../types';

interface DecisionHistoryViewProps {
  decisions: DecisionRecord[];
  onNavigateTab?: (tab: string) => void;
}

export const DecisionHistoryView: React.FC<DecisionHistoryViewProps> = ({
  decisions,
  onNavigateTab
}) => {
  const [filterAction, setFilterAction] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredDecisions = decisions.filter(d => {
    const matchesAction = filterAction === 'all' || d.action === filterAction;
    const matchesSearch = searchQuery === '' || 
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.rationale.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesAction && matchesSearch;
  });

  const preferenceMemoryRules = [
    {
      id: 'rule_1',
      title: 'Active Disruption Lead Time Priority',
      rule: 'Prioritize 4-day delivery over lowest price during active coastal logistics or weather alerts.',
      learnedFrom: 'DEC-2026-104 (Supplier Z)',
      confidence: 'High Confidence · 3 confirmations'
    },
    {
      id: 'rule_2',
      title: 'Working Capital Cash Floor Guardian',
      rule: 'Never approve single purchase order exceeding ₹10 Lakhs if liquid reserves drop under ₹15 Lakhs.',
      learnedFrom: 'DEC-2026-098 (PP Hedging)',
      confidence: 'Mandatory Hard Constraint'
    },
    {
      id: 'rule_3',
      title: 'Spot Sourcing Quality Threshold',
      rule: 'Reject any emergency spot supplier lacking ISO 9001 / BIS cert even if lead time is under 48 hours.',
      learnedFrom: 'DEC-2026-089 (Masterbatch)',
      confidence: 'Mandatory Hard Constraint'
    }
  ];

  const getActionBadge = (action: DecisionRecord['action']) => {
    switch (action) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30">
            <CheckCircle2 className="w-3 h-3" />
            Approved
          </span>
        );
      case 'modified':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#60A5FA]/15 text-[#60A5FA] border border-[#60A5FA]/30">
            Modified Terms
          </span>
        );
      case 'deferred':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30">
            <Clock className="w-3 h-3" />
            Deferred
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30">
            <XCircle className="w-3 h-3" />
            Rejected
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#E6EDF7]">Decision History & Preference Memory</h2>
          <p className="text-xs text-[#9FB0C9] mt-0.5">
            Audit trail of human operator sign-offs, operational overrides, and extracted business preference rules.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-[#22C55E] bg-[#22C55E]/15 border border-[#22C55E]/30 px-2.5 py-1 rounded-full flex items-center gap-1.5 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            Tamper-Proof Session Audit Trail
          </span>
        </div>
      </div>

      {/* Grid: Decision Ledger (8 cols) + Business Preference Memory (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Decision Ledger Left (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Controls */}
          <div className="bg-[#111A2E] p-3 rounded-card border border-[#24324D] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1">
              {['all', 'approved', 'modified', 'deferred', 'rejected'].map(action => (
                <button
                  key={action}
                  onClick={() => setFilterAction(action)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                    filterAction === action
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#16223A] text-[#7A8BA8] hover:text-[#E6EDF7]'
                  }`}
                >
                  {action}
                </button>
              ))}
            </div>

            <div className="relative min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-[#7A8BA8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search decision or reason..."
                className="w-full bg-[#16223A] border border-[#24324D] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#E6EDF7] placeholder-[#7A8BA8] focus-ring"
              />
            </div>
          </div>

          {/* Decision Cards List */}
          <div className="space-y-3">
            {filteredDecisions.length === 0 ? (
              <div className="bg-[#111A2E] border border-[#24324D] rounded-card p-8 text-center text-xs text-[#7A8BA8]">
                No decision records match this filter.
              </div>
            ) : (
              filteredDecisions.map(rec => (
                <div
                  key={rec.id}
                  className="bg-[#111A2E] border border-[#24324D] rounded-card p-4 shadow-xl hover:border-[#60A5FA]/40 transition-colors space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#60A5FA] font-bold bg-[#16223A] px-2 py-0.5 rounded border border-[#24324D]">
                        {rec.id}
                      </span>
                      <span className="text-xs text-[#7A8BA8] font-mono">
                        {rec.timestamp} · Decided by {rec.decidedBy}
                      </span>
                    </div>

                    <div>
                      {getActionBadge(rec.action)}
                    </div>
                  </div>

                  <h3 className="text-sm font-bold text-[#E6EDF7]">
                    {rec.title}
                  </h3>

                  <div className="p-3 bg-[#16223A] rounded-xl border border-[#24324D] text-xs space-y-1">
                    <span className="text-[10px] uppercase font-mono text-[#7A8BA8] block">
                      Operational Rationale
                    </span>
                    <p className="text-[#9FB0C9] leading-relaxed">
                      {rec.rationale}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs pt-1">
                    <span className="text-[11px] text-[#22C55E] font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {rec.financialSafeguard}
                    </span>

                    {rec.learnedPreference && (
                      <span className="text-[10px] text-[#A78BFA] font-mono bg-[#8B5CF6]/10 border border-[#8B5CF6]/20 px-2 py-0.5 rounded">
                        Extracted Rule Learned
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Business Preference Memory Right (4 cols) */}
        <div className="lg:col-span-4 bg-[#111A2E] border border-[#24324D] rounded-card p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#24324D]">
            <Brain className="w-4 h-4 text-[#A78BFA]" />
            <div>
              <h3 className="text-sm font-bold text-[#E6EDF7]">Business Preference Memory</h3>
              <span className="text-[11px] text-[#7A8BA8]">Learned heuristics from owner decisions</span>
            </div>
          </div>

          <p className="text-xs text-[#9FB0C9] leading-relaxed">
            ClearView does not hallucinate arbitrary rules. It distills heuristics directly from human decisions you make in this workspace.
          </p>

          <div className="space-y-3">
            {preferenceMemoryRules.map((rule) => (
              <div key={rule.id} className="p-3 bg-[#16223A] rounded-xl border border-[#8B5CF6]/30 text-xs space-y-1.5">
                <span className="font-bold text-[#A78BFA] block flex items-center justify-between">
                  <span>{rule.title}</span>
                  <Sparkles className="w-3 h-3 text-[#A78BFA]" />
                </span>
                <p className="text-[#E6EDF7] font-medium text-[11px] leading-relaxed">
                  "{rule.rule}"
                </p>
                <div className="pt-1.5 border-t border-[#24324D] text-[10px] text-[#7A8BA8] flex justify-between">
                  <span>Origin: {rule.learnedFrom}</span>
                  <span className="text-[#22C55E]">{rule.confidence}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-[#16223A]/40 rounded-xl border border-[#24324D] text-[11px] text-[#7A8BA8]">
            These rules automatically adjust future trade-off rankings to match owner intuition without retraining models.
          </div>
        </div>

      </div>

    </div>
  );
};
