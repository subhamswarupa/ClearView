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
    <div className="bg-[#ECE2D2] rounded-card border border-[#DFD5C6] overflow-hidden shadow-xl">
      {/* Top Bar with Filter Pills */}
      <div className="bg-[#FFFFFF] px-4 py-3 border-b border-[#DFD5C6] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#611609]" />
          <span className="text-xs font-semibold text-[#110300]">2D Relational Dependency Graph</span>
          <span className="text-[10px] text-[#685C54] bg-[#ECE2D2] px-2 py-0.5 rounded border border-[#DFD5C6]">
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
                  ? 'bg-[#611609] text-white font-medium'
                  : 'bg-[#ECE2D2] text-[#685C54] hover:text-[#110300]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[380px]">
        {/* Left Side: Interactive 2D Graph Visualizer */}
        <div className="md:col-span-7 p-4 bg-[#F6F0E9]/60 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#DFD5C6] relative">
          
          <div className="space-y-3">
            <div className="text-[11px] text-[#685C54] flex items-center justify-between">
              <span>Select an entity to traverse live dependencies:</span>
              <span className="text-[10px] text-[#611609]">Click to inspect</span>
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
                          ? 'bg-[#8F1D14]/15 border-[#8F1D14] shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                          : 'bg-[#611609]/15 border-[#611609] shadow-[0_0_15px_rgba(37,99,235,0.2)]'
                        : 'bg-[#ECE2D2] border-[#DFD5C6] hover:border-[#611609]/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${isWarning ? 'bg-[#8F1D14] animate-pulse' : 'bg-[#1E5E3A]'}`} />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] uppercase font-mono tracking-wider text-[#685C54]">
                            {node.type}
                          </span>
                        </div>
                        <h4 className="text-sm font-semibold text-[#110300] group-hover:text-white">
                          {node.title}
                        </h4>
                        <p className="text-xs text-[#685C54] mt-0.5">
                          {node.quantity}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${
                        isWarning 
                          ? 'bg-[#8F1D14]/10 text-[#8F1D14] border-[#8F1D14]/30'
                          : 'bg-[#1E5E3A]/10 text-[#1E5E3A] border-[#1E5E3A]/30'
                      }`}>
                        {node.statusText}
                      </span>
                      <ChevronRight className={`w-4 h-4 transition-transform ${isSelected ? 'translate-x-1 text-[#611609]' : 'text-[#685C54]'}`} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-[#DFD5C6] flex items-center justify-between text-[11px] text-[#685C54]">
            <span>Deterministic Graph Traversal: BFS depth 4</span>
            <span className="text-[#1E5E3A] flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Zero LLM Guesswork
            </span>
          </div>
        </div>

        {/* Right Side: Selected Entity Detail Drawer */}
        <div className="md:col-span-5 p-4 sm:p-5 bg-[#FFFFFF]/70 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#DFD5C6]">
              <div>
                <span className="text-[10px] uppercase font-mono text-[#611609] tracking-wider block">
                  Entity Inspector
                </span>
                <h4 className="text-base font-bold text-[#110300] mt-0.5">
                  {selectedNode.title}
                </h4>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-pill border font-semibold ${
                selectedNode.status === 'warning'
                  ? 'bg-[#8F1D14]/20 text-[#8F1D14] border-[#8F1D14]/40'
                  : 'bg-[#1E5E3A]/20 text-[#1E5E3A] border-[#1E5E3A]/40'
              }`}>
                {selectedNode.statusText}
              </span>
            </div>

            {/* Metadata Attributes */}
            <div className="mt-4 space-y-2.5 text-xs">
              {Object.entries(selectedNode.details).map(([key, val]) => (
                <div key={key} className="flex items-start justify-between gap-2 py-1 border-b border-[#DFD5C6]/50">
                  <span className="text-[#685C54] capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                  <span className="text-[#110300] font-medium text-right">{val}</span>
                </div>
              ))}
            </div>

            {/* Data Provenance Box */}
            <div className="mt-4 p-2.5 rounded bg-[#ECE2D2] border border-[#DFD5C6] text-[11px] space-y-1">
              <div className="flex items-center gap-1.5 text-[#611609] font-medium">
                <Database className="w-3.5 h-3.5" />
                <span>Data Provenance & Audit Trail</span>
              </div>
              <p className="text-[#685C54]">
                Source: Ingested ERP file <code className="text-[#110300] bg-[#FFFFFF] px-1 py-0.5 rounded">boms_2026_q4.xlsx</code> (Hash: <code className="text-xs">#7f3a9d</code>).
              </p>
              <p className="text-[#685C54]">
                Last validated: 2026-11-07 18:30 IST · Verified by local gateway.
              </p>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-[#DFD5C6]">
            <button
              onClick={onExploreClick}
              className="w-full text-xs text-center text-[#611609] hover:text-white font-medium py-2 rounded bg-[#ECE2D2] border border-[#DFD5C6] hover:border-[#611609] transition-colors"
            >
              Trace Full Downstream Impact →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
