import React, { useState } from 'react';
import { ExternalLink, CheckCircle2, AlertTriangle, XCircle, Search, Filter, Shield } from 'lucide-react';
import { mockIntelligenceEvents } from '../../data/mockIntelligence';
import { IntelligenceEvent } from '../../types';

export const IntelligenceFeed: React.FC = () => {
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [selectedEvent, setSelectedEvent] = useState<IntelligenceEvent>(mockIntelligenceEvents[0]);

  const categories = [
    { id: 'all', label: 'All Updates' },
    { id: 'supplier_disruption', label: 'Supplier Risk' },
    { id: 'weather', label: 'Weather Alerts' },
    { id: 'raw_material', label: 'Market Prices' },
    { id: 'policy', label: 'Policy & BIS' }
  ];

  const filteredEvents = filterCategory === 'all'
    ? mockIntelligenceEvents
    : mockIntelligenceEvents.filter(e => e.category === filterCategory);

  const getStatusBadge = (status: IntelligenceEvent['verificationStatus']) => {
    switch (status) {
      case 'verified':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30">
            <CheckCircle2 className="w-3 h-3" />
            Verified
          </span>
        );
      case 'unverified':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30">
            <AlertTriangle className="w-3 h-3" />
            Unverified
          </span>
        );
      case 'contradicted':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30">
            <XCircle className="w-3 h-3" />
            Contradicted
          </span>
        );
    }
  };

  return (
    <div className="bg-[#111A2E] rounded-card border border-[#24324D] overflow-hidden shadow-xl">
      {/* Feed Top Controls */}
      <div className="bg-[#16223A] px-4 py-3 border-b border-[#24324D] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E] animate-pulse" />
          <span className="text-xs font-semibold text-[#E6EDF7]">Shared Broadcast Intelligence Feed</span>
          <span className="text-[10px] text-[#7A8BA8] bg-[#111A2E] px-2 py-0.5 rounded border border-[#24324D]">
            Common Ingestion Stream
          </span>
        </div>

        {/* Categories */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {categories.map(c => (
            <button
              key={c.id}
              onClick={() => setFilterCategory(c.id)}
              className={`px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap transition-colors ${
                filterCategory === c.id
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-[#111A2E] text-[#9FB0C9] hover:text-[#E6EDF7]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[380px]">
        {/* Events List */}
        <div className="md:col-span-7 p-3 bg-[#0B1220]/50 space-y-2 max-h-[400px] overflow-y-auto border-b md:border-b-0 md:border-r border-[#24324D]">
          {filteredEvents.map(event => {
            const isSelected = selectedEvent.id === event.id;
            return (
              <div
                key={event.id}
                onClick={() => setSelectedEvent(event)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-[#16223A] border-[#60A5FA] shadow-md'
                    : 'bg-[#111A2E] border-[#24324D] hover:border-[#60A5FA]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[10px] font-mono text-[#7A8BA8]">
                    {event.date} · {event.sourceType}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {getStatusBadge(event.verificationStatus)}
                    <span className="text-[10px] font-mono text-[#60A5FA] bg-[#16223A] px-1.5 py-0.5 rounded border border-[#24324D]">
                      {event.relevanceScore}% Match
                    </span>
                  </div>
                </div>

                <h4 className="text-xs sm:text-sm font-semibold text-[#E6EDF7] line-clamp-2">
                  {event.headline}
                </h4>

                <div className="flex items-center justify-between text-[11px] text-[#7A8BA8] mt-2 pt-2 border-t border-[#24324D]/60">
                  <span className="truncate max-w-[200px]">Source: {event.source}</span>
                  <span className="text-[#60A5FA] text-[10px]">Inspect Impact →</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Event Details & Local Matching Inspector */}
        <div className="md:col-span-5 p-4 sm:p-5 bg-[#16223A]/70 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#24324D]">
              <span className="text-[10px] uppercase font-mono text-[#60A5FA] tracking-wider">
                Event Evidence Dossier
              </span>
              {getStatusBadge(selectedEvent.verificationStatus)}
            </div>

            <h4 className="text-sm font-bold text-[#E6EDF7] mt-3">
              {selectedEvent.headline}
            </h4>

            <div className="mt-3 p-2.5 rounded bg-[#111A2E] border border-[#24324D] text-xs space-y-1.5">
              <div className="flex justify-between text-[11px]">
                <span className="text-[#7A8BA8]">Source Document:</span>
                <span className="text-[#E6EDF7] font-medium">{selectedEvent.source}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-[#7A8BA8]">Publication Date:</span>
                <span className="text-[#E6EDF7] font-mono">{selectedEvent.date}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-[#7A8BA8]">Computed Relevance:</span>
                <span className="text-[#60A5FA] font-bold">{selectedEvent.relevanceScore}/100</span>
              </div>
            </div>

            {/* Local Matching Engine Output */}
            <div className="mt-3.5 space-y-1.5">
              <span className="text-[10px] uppercase font-mono text-[#A78BFA] tracking-wider block">
                Local Impact on Your Business
              </span>
              <p className="text-xs text-[#9FB0C9] bg-[#0B1220] p-2.5 rounded border border-[#24324D] leading-relaxed">
                {selectedEvent.impactPreview}
              </p>
            </div>

            {/* Affected Entities */}
            <div className="mt-3">
              <span className="text-[10px] text-[#7A8BA8] block mb-1.5">
                Matched Relational Entities:
              </span>
              <div className="flex flex-wrap gap-1">
                {selectedEvent.affectedEntities.map((ent, i) => (
                  <span
                    key={i}
                    className="text-[10px] bg-[#16223A] border border-[#24324D] text-[#E6EDF7] px-2 py-0.5 rounded font-mono"
                  >
                    {ent}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-3 mt-4 border-t border-[#24324D] flex items-center justify-between text-[10px] text-[#7A8BA8]">
            <span className="flex items-center gap-1">
              <Shield className="w-3 h-3 text-[#22C55E]" />
              Zero query leaves device
            </span>
            <span>Synthetic Event #014</span>
          </div>
        </div>
      </div>
    </div>
  );
};
