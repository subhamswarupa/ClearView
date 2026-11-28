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
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#1E5E3A]/15 text-[#1E5E3A] border border-[#1E5E3A]/30">
            <CheckCircle2 className="w-3 h-3" />
            Approved
          </span>
        );
      case 'modified':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#611609]/15 text-[#611609] border border-[#611609]/30">
            Modified Terms
          </span>
        );
      case 'deferred':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#A4580C]/15 text-[#A4580C] border border-[#A4580C]/30">
            <Clock className="w-3 h-3" />
            Deferred
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#8F1D14]/15 text-[#8F1D14] border border-[#8F1D14]/30">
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
          <h2 className="text-xl font-bold text-[#110300]">Decision History & Preference Memory</h2>
          <p className="text-xs text-[#685C54] mt-0.5">
            Audit trail of human operator sign-offs, operational overrides, and extracted business preference rules.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-[#1E5E3A] bg-[#1E5E3A]/15 border border-[#1E5E3A]/30 px-2.5 py-1 rounded-full flex items-center gap-1.5 font-semibold">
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
          <div className="bg-[#ECE2D2] p-3 rounded-card border border-[#DFD5C6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1">
              {['all', 'approved', 'modified', 'deferred', 'rejected'].map(action => (
                <button
                  key={action}
                  onClick={() => setFilterAction(action)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                    filterAction === action
                      ? 'bg-[#611609] text-white'
                      : 'bg-[#FFFFFF] text-[#685C54] hover:text-[#110300]'
                  }`}
                >
                  {action}
                </button>
              ))}
            </div>

            <div className="relative min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-[#685C54] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search decision or reason..."
                className="w-full bg-[#FFFFFF] border border-[#DFD5C6] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#110300] placeholder-[#685C54] focus-ring"
              />
            </div>
          </div>

          {/* Decision Cards List */}
          <div className="space-y-3">
            {filteredDecisions.length === 0 ? (
              <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-card p-8 text-center text-xs text-[#685C54]">
                No decision records match this filter.
              </div>
            ) : (
              filteredDecisions.map(rec => (
                <div
                  key={rec.id}
                  className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-card p-4 shadow-xl hover:border-[#611609]/40 transition-colors space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#611609] font-bold bg-[#FFFFFF] px-2 py-0.5 rounded border border-[#DFD5C6]">
                        {rec.id}
                      </span>
                      <span className="text-xs text-[#685C54] font-mono">
                        {rec.timestamp} · Decided by {rec.decidedBy}
                      </span>
                    </div>

                    <div>
                      {getActionBadge(rec.action)}
                    </div>
                  </div>

                  <h3 className="text-sm font-bold text-[#110300]">
                    {rec.title}
                  </h3>

                  <div className="p-3 bg-[#FFFFFF] rounded-xl border border-[#DFD5C6] text-xs space-y-1">
                    <span className="text-[10px] uppercase font-mono text-[#685C54] block">
                      Operational Rationale
                    </span>
                    <p className="text-[#685C54] leading-relaxed">
                      {rec.rationale}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs pt-1">
                    <span className="text-[11px] text-[#1E5E3A] font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {rec.financialSafeguard}
                    </span>

                    {rec.learnedPreference && (
                      <span className="text-[10px] text-[#611609] font-mono bg-[#611609]/10 border border-[#611609]/20 px-2 py-0.5 rounded">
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
        <div className="lg:col-span-4 bg-[#ECE2D2] border border-[#DFD5C6] rounded-card p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#DFD5C6]">
            <Brain className="w-4 h-4 text-[#611609]" />
            <div>
              <h3 className="text-sm font-bold text-[#110300]">Business Preference Memory</h3>
              <span className="text-[11px] text-[#685C54]">Learned heuristics from owner decisions</span>
            </div>
          </div>

          <p className="text-xs text-[#685C54] leading-relaxed">
            ClearView does not hallucinate arbitrary rules. It distills heuristics directly from human decisions you make in this workspace.
          </p>

          <div className="space-y-3">
            {preferenceMemoryRules.map((rule) => (
              <div key={rule.id} className="p-3 bg-[#FFFFFF] rounded-xl border border-[#611609]/30 text-xs space-y-1.5">
                <span className="font-bold text-[#611609] block flex items-center justify-between">
                  <span>{rule.title}</span>
                  <Sparkles className="w-3 h-3 text-[#611609]" />
                </span>
                <p className="text-[#110300] font-medium text-[11px] leading-relaxed">
                  "{rule.rule}"
                </p>
                <div className="pt-1.5 border-t border-[#DFD5C6] text-[10px] text-[#685C54] flex justify-between">
                  <span>Origin: {rule.learnedFrom}</span>
                  <span className="text-[#1E5E3A]">{rule.confidence}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-[#FFFFFF]/40 rounded-xl border border-[#DFD5C6] text-[11px] text-[#685C54]">
            These rules automatically adjust future trade-off rankings to match owner intuition without retraining models.
          </div>
        </div>

      </div>

    </div>
  );
};
