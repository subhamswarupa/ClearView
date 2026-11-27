import React, { useState } from 'react';
import { 
  Radar, 
  Search, 
  Filter, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  ExternalLink, 
  ShieldCheck, 
  ArrowRight,
  TrendingUp,
  MapPin,
  Clock,
  EyeOff
} from 'lucide-react';
import { IntelligenceEvent } from '../../types';
import { Button } from '../common/Button';

interface IntelligenceViewProps {
  events: IntelligenceEvent[];
  onNavigateTab?: (tab: string) => void;
  onSelectEventForImpact?: (event: IntelligenceEvent) => void;
}

export const IntelligenceView: React.FC<IntelligenceViewProps> = ({
  events: initialEvents,
  onNavigateTab,
  onSelectEventForImpact
}) => {
  const [events, setEvents] = useState<IntelligenceEvent[]>(initialEvents);
  const [selectedEventId, setSelectedEventId] = useState<string>(initialEvents[0]?.id || 'evt_014');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = [
    { id: 'all', label: 'All Disruption Feeds' },
    { id: 'supplier_disruption', label: 'Supplier Overhauls' },
    { id: 'weather', label: 'Weather & Corridors' },
    { id: 'raw_material', label: 'Benchmark Prices' },
    { id: 'policy', label: 'Policy & Regulatory' },
    { id: 'logistics', label: 'Transport & Ports' }
  ];

  const filteredEvents = events.filter(e => {
    if (e.dismissed) return false;
    const matchesCategory = filterCategory === 'all' || e.category === filterCategory;
    const matchesSearch = searchQuery === '' || 
      e.headline.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const selectedEvent = events.find(e => e.id === selectedEventId) || filteredEvents[0];

  const handleDismissEvent = (id: string) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, dismissed: true } : e));
    if (selectedEventId === id) {
      const remaining = events.filter(e => e.id !== id && !e.dismissed);
      if (remaining.length > 0) setSelectedEventId(remaining[0].id);
    }
  };

  const getStatusBadge = (status: IntelligenceEvent['verificationStatus']) => {
    switch (status) {
      case 'verified':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30">
            <CheckCircle2 className="w-3 h-3" />
            Corroborated by Primary Source
          </span>
        );
      case 'unverified':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30">
            <AlertTriangle className="w-3 h-3" />
            Under Verification
          </span>
        );
      case 'contradicted':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30">
            <XCircle className="w-3 h-3" />
            Refuted by Official Authority
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#E6EDF7]">External Disruption Intelligence</h2>
          <p className="text-xs text-[#9FB0C9] mt-0.5">
            Public external developments ingested via broadcast feeds and evaluated locally against your private business twin.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-[#60A5FA] bg-[#2563EB]/15 border border-[#2563EB]/30 px-2.5 py-1 rounded-full flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#60A5FA] animate-pulse" />
            Broadcast & Match Architecture
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#111A2E] p-3 rounded-card border border-[#24324D]">
        
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {categories.map(c => (
            <button
              key={c.id}
              onClick={() => setFilterCategory(c.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                filterCategory === c.id
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-[#16223A] text-[#9FB0C9] hover:text-[#E6EDF7]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-[#7A8BA8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search headline, supplier, or route..."
            className="w-full bg-[#16223A] border border-[#24324D] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#E6EDF7] placeholder-[#7A8BA8] focus-ring"
          />
        </div>
      </div>

      {/* Grid: Events Feed List (7 cols) + Detail & Relevance Inspector (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Events Feed (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          {filteredEvents.map(event => {
            const isSelected = selectedEvent?.id === event.id;
            const isHighRelevance = event.relevanceScore >= 80;

            return (
              <div
                key={event.id}
                onClick={() => setSelectedEventId(event.id)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-[#16223A] border-[#60A5FA] shadow-lg ring-1 ring-[#60A5FA]/40'
                    : 'bg-[#111A2E] border-[#24324D] hover:border-[#60A5FA]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-[#7A8BA8]">
                      {event.date} · {event.sourceType}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                      isHighRelevance
                        ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                        : 'bg-[#60A5FA]/15 text-[#60A5FA] border-[#60A5FA]/30'
                    }`}>
                      {event.relevanceScore}% Twin Relevance
                    </span>
                  </div>
                </div>

                <h3 className="text-sm font-bold text-[#E6EDF7] leading-snug">
                  {event.headline}
                </h3>

                <p className="text-xs text-[#9FB0C9] mt-2 line-clamp-2">
                  {event.summary}
                </p>

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#24324D]/60 text-xs">
                  <div className="flex items-center gap-1.5">
                    {getStatusBadge(event.verificationStatus)}
                  </div>

                  <span className="text-[11px] text-[#60A5FA] hover:underline flex items-center gap-1">
                    Inspect Business Match →
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Event Detail & Impact Link (5 cols) */}
        <div className="lg:col-span-5 bg-[#111A2E] border border-[#24324D] rounded-card p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#24324D]">
            <span className="text-xs font-mono uppercase tracking-wider text-[#7A8BA8]">
              Intelligence Verification Dossier
            </span>
            <button
              onClick={() => handleDismissEvent(selectedEvent?.id || '')}
              className="text-xs text-[#7A8BA8] hover:text-[#EF4444] flex items-center gap-1 transition-colors"
            >
              <EyeOff className="w-3.5 h-3.5" /> Dismiss Event
            </button>
          </div>

          <div>
            <span className="text-[11px] font-mono text-[#60A5FA] block mb-1">
              {selectedEvent?.source}
            </span>
            <h3 className="text-base font-bold text-[#E6EDF7]">
              {selectedEvent?.headline}
            </h3>
          </div>

          <div className="p-3.5 bg-[#16223A] rounded-xl border border-[#24324D] text-xs space-y-2">
            <span className="font-semibold text-[#E6EDF7] block">Source Summary</span>
            <p className="text-[#9FB0C9] leading-relaxed">
              {selectedEvent?.summary}
            </p>
          </div>

          {/* Business Relevance Mapping */}
          <div className="p-3.5 bg-[#16223A] rounded-xl border border-[#EF4444]/40 text-xs space-y-2">
            <span className="font-semibold text-[#EF4444] flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              Private Digital Twin Match Trace
            </span>
            <p className="text-[#E6EDF7] font-medium">
              {selectedEvent?.impactPreview}
            </p>
            <div className="pt-2 border-t border-[#24324D] text-[11px] text-[#9FB0C9]">
              {selectedEvent?.operationalAssessment}
            </div>
          </div>

          {/* Affected Entities Pills */}
          <div className="space-y-2 text-xs">
            <span className="text-[11px] font-semibold text-[#7A8BA8] block">
              Directly Affected Internal Entities:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {selectedEvent?.affectedEntities.map((entity, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded bg-[#16223A] border border-[#24324D] text-[#E6EDF7] font-mono text-[11px]"
                >
                  {entity}
                </span>
              ))}
            </div>
          </div>

          {/* Action Button: Evaluate in Recommendations */}
          <div className="pt-4 border-t border-[#24324D]">
            <Button
              variant="primary"
              onClick={() => {
                if (onSelectEventForImpact && selectedEvent) onSelectEventForImpact(selectedEvent);
                if (onNavigateTab) onNavigateTab('impact-recommendations');
              }}
              className="w-full text-xs py-2.5 justify-center"
            >
              Evaluate Impact & Review Recommendations →
            </Button>
          </div>
        </div>

      </div>

    </div>
  );
};
