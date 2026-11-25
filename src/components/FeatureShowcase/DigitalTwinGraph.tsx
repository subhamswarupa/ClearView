import React, { useState } from 'react';
import { ArrowRight, Database, FileText, CheckCircle2, AlertTriangle, ShieldCheck, Layers, ChevronRight } from 'lucide-react';
import { mockDigitalTwinNodes } from '../../data/mockScenario';

interface DigitalTwinGraphProps {
  onExploreClick?: () => void;
}

export const DigitalTwinGraph: React.FC<DigitalTwinGraphProps> = ({ onExploreClick }) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('node-sup-y');
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const selectedNode = mockDigitalTwinNodes.find(n => n.id === selectedNodeId) || mockDigitalTwinNodes[0];

  const filteredNodes = activeFilter === 'all' 
    ? mockDigitalTwinNodes 
    : mockDigitalTwinNodes.filter(n => n.category === activeFilter);

  return (
    <div className="bg-[#111A2E] rounded-card border border-[#24324D] overflow-hidden shadow-xl">
      {/* Top Bar with Filter Pills */}
      <div className="bg-[#16223A] px-4 py-3 border-b border-[#24324D] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#60A5FA]" />
          <span className="text-xs font-semibold text-[#E6EDF7]">2D Relational Dependency Graph</span>
          <span className="text-[10px] text-[#7A8BA8] bg-[#111A2E] px-2 py-0.5 rounded border border-[#24324D]">
            PostgreSQL Schema View
          </span>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-1.5 text-xs">
          {['all', 'supplier', 'material', 'line', 'order'].map(category => (
            <button
              key={category}
              onClick={() => setActiveFilter(category)}
              className={`px-2 py-0.5 rounded text-[11px] capitalize transition-colors ${
                activeFilter === category
                  ? 'bg-[#2563EB] text-white font-medium'
                  : 'bg-[#111A2E] text-[#7A8BA8] hover:text-[#E6EDF7]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[380px]">
        {/* Left Side: Interactive 2D Graph Visualizer */}
        <div className="md:col-span-7 p-4 bg-[#0B1220]/60 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#24324D] relative">
          
          <div className="space-y-3">
            <div className="text-[11px] text-[#7A8BA8] flex items-center justify-between">
              <span>Select an entity to traverse live dependencies:</span>
              <span className="text-[10px] text-[#60A5FA]">Click to inspect</span>
            </div>

            {/* Visual Node Flow Columns */}
            <div className="space-y-2.5 max-h-[330px] overflow-y-auto pr-1">
              {filteredNodes.map(node => {
                const isSelected = selectedNodeId === node.id;
                const isWarning = node.status === 'warning';

                return (
                  <button
                    key={node.id}
                    onClick={() => setSelectedNodeId(node.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-all duration-200 flex items-center justify-between group ${
                      isSelected
                        ? isWarning
                          ? 'bg-[#EF4444]/15 border-[#EF4444] shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                          : 'bg-[#2563EB]/15 border-[#60A5FA] shadow-[0_0_15px_rgba(37,99,235,0.2)]'
                        : 'bg-[#111A2E] border-[#24324D] hover:border-[#60A5FA]/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${isWarning ? 'bg-[#EF4444] animate-pulse' : 'bg-[#22C55E]'}`} />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] uppercase font-mono tracking-wider text-[#7A8BA8]">
                            {node.type}
                          </span>
                        </div>
                        <h4 className="text-sm font-semibold text-[#E6EDF7] group-hover:text-white">
                          {node.title}
                        </h4>
                        <p className="text-xs text-[#9FB0C9] mt-0.5">
                          {node.quantity}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${
                        isWarning 
                          ? 'bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/30'
                          : 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30'
                      }`}>
                        {node.statusText}
                      </span>
                      <ChevronRight className={`w-4 h-4 transition-transform ${isSelected ? 'translate-x-1 text-[#60A5FA]' : 'text-[#7A8BA8]'}`} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-[#24324D] flex items-center justify-between text-[11px] text-[#7A8BA8]">
            <span>Deterministic Graph Traversal: BFS depth 4</span>
            <span className="text-[#22C55E] flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Zero LLM Guesswork
            </span>
          </div>
        </div>

        {/* Right Side: Selected Entity Detail Drawer */}
        <div className="md:col-span-5 p-4 sm:p-5 bg-[#16223A]/70 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#24324D]">
              <div>
                <span className="text-[10px] uppercase font-mono text-[#60A5FA] tracking-wider block">
                  Entity Inspector
                </span>
                <h4 className="text-base font-bold text-[#E6EDF7] mt-0.5">
                  {selectedNode.title}
                </h4>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-pill border font-semibold ${
                selectedNode.status === 'warning'
                  ? 'bg-[#EF4444]/20 text-[#EF4444] border-[#EF4444]/40'
                  : 'bg-[#22C55E]/20 text-[#22C55E] border-[#22C55E]/40'
              }`}>
                {selectedNode.statusText}
              </span>
            </div>

            {/* Metadata Attributes */}
            <div className="mt-4 space-y-2.5 text-xs">
              {Object.entries(selectedNode.details).map(([key, val]) => (
                <div key={key} className="flex items-start justify-between gap-2 py-1 border-b border-[#24324D]/50">
                  <span className="text-[#7A8BA8] capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                  <span className="text-[#E6EDF7] font-medium text-right">{val}</span>
                </div>
              ))}
            </div>

            {/* Data Provenance Box */}
            <div className="mt-4 p-2.5 rounded bg-[#111A2E] border border-[#24324D] text-[11px] space-y-1">
              <div className="flex items-center gap-1.5 text-[#60A5FA] font-medium">
                <Database className="w-3.5 h-3.5" />
                <span>Data Provenance & Audit Trail</span>
              </div>
              <p className="text-[#9FB0C9]">
                Source: Ingested ERP file <code className="text-[#E6EDF7] bg-[#16223A] px-1 py-0.5 rounded">boms_2026_q4.xlsx</code> (Hash: <code className="text-xs">#7f3a9d</code>).
              </p>
              <p className="text-[#7A8BA8]">
                Last validated: 2026-11-07 18:30 IST · Verified by local gateway.
              </p>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-[#24324D]">
            <button
              onClick={onExploreClick}
              className="w-full text-xs text-center text-[#60A5FA] hover:text-white font-medium py-2 rounded bg-[#111A2E] border border-[#24324D] hover:border-[#60A5FA] transition-colors"
            >
              Trace Full Downstream Impact →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
