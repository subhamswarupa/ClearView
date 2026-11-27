import React, { useState } from 'react';
import { 
  Network, 
  Layers, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  Search, 
  Filter,
  ShieldCheck,
  ChevronRight,
  Database,
  Building,
  Box,
  Cpu,
  ShoppingBag
} from 'lucide-react';
import { Supplier, MaterialInventoryItem, ProductionLineItem, CustomerOrderItem } from '../../types';

interface BusinessTwinViewProps {
  suppliers: Supplier[];
  materials: MaterialInventoryItem[];
  productionLines: ProductionLineItem[];
  customerOrders: CustomerOrderItem[];
  onInspectEvidence?: () => void;
}

export const BusinessTwinView: React.FC<BusinessTwinViewProps> = ({
  suppliers,
  materials,
  productionLines,
  customerOrders,
  onInspectEvidence
}) => {
  const [selectedEntityId, setSelectedEntityId] = useState<string>('mat_hdpe_500');
  const [statusFilter, setStatusFilter] = useState<'all' | 'critical' | 'healthy'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected material or related item
  const selectedMaterial = materials.find(m => m.id === selectedEntityId) || materials[0];
  const relatedSupplier = suppliers.find(s => s.id === selectedMaterial?.primarySupplierId);
  const relatedLine = productionLines.find(l => l.name === selectedMaterial?.lineAssigned || l.criticalMaterial.includes('HDPE'));
  const relatedOrders = customerOrders.filter(o => o.lineId === 'line_2' || o.status === 'At Risk');

  return (
    <div className="space-y-6">
      
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#E6EDF7]">Business Digital Twin</h2>
          <p className="text-xs text-[#9FB0C9] mt-0.5">
            Relational dependency graph connecting Suppliers, Raw Materials, Inventory Nodes, Production Lines, and Customer Orders.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Status Filter */}
          <div className="flex items-center gap-1 bg-[#16223A] p-1 rounded-lg border border-[#24324D] text-xs">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                statusFilter === 'all' ? 'bg-[#2563EB] text-white' : 'text-[#7A8BA8] hover:text-[#E6EDF7]'
              }`}
            >
              All Entities
            </button>
            <button
              onClick={() => setStatusFilter('critical')}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                statusFilter === 'critical' ? 'bg-[#EF4444] text-white' : 'text-[#7A8BA8] hover:text-[#E6EDF7]'
              }`}
            >
              Disrupted / At-Risk
            </button>
            <button
              onClick={() => setStatusFilter('healthy')}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                statusFilter === 'healthy' ? 'bg-[#22C55E] text-white' : 'text-[#7A8BA8] hover:text-[#E6EDF7]'
              }`}
            >
              Healthy
            </button>
          </div>
        </div>
      </div>

      {/* Ripple Disruption Path Highlight Banner */}
      <div className="bg-[#EF4444]/10 border border-[#EF4444]/40 rounded-card p-4 text-xs shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#EF4444]/20 border border-[#EF4444]/40 flex items-center justify-center text-[#EF4444] shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-[#E6EDF7] block">
                Disruption Propagation Trace Detected
              </span>
              <p className="text-[#9FB0C9] text-[11px] mt-0.5">
                Supplier Y turnaround in 9 days halts HDPE 500 replenishment → Extrusion Line 2 halts on Day 9 → 3 Customer commitments at risk (₹28.5L exposure).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-[#EF4444] font-bold bg-[#EF4444]/20 px-2.5 py-1 rounded-full border border-[#EF4444]/30">
              Coverage: 9 Days Left
            </span>
          </div>
        </div>
      </div>

      {/* Main Graph Grid: Visual Flow (8 cols) & Detail Inspector (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Visual Graph View (8 cols) */}
        <div className="lg:col-span-8 bg-[#111A2E] border border-[#24324D] rounded-card p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#24324D]">
            <span className="text-xs font-bold text-[#E6EDF7] flex items-center gap-2">
              <Network className="w-4 h-4 text-[#60A5FA]" />
              Interactive Multi-Tier Relational Model
            </span>
            <span className="text-[11px] text-[#7A8BA8]">
              Click any node to inspect parameters & dependencies
            </span>
          </div>

          {/* 5-Column Relational Pipeline */}
          <div className="space-y-4">
            
            {/* TIER 1: SUPPLIERS */}
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#7A8BA8] block mb-2 flex items-center gap-1.5">
                <Building className="w-3 h-3 text-[#60A5FA]" /> Tier 1 · Suppliers & Vendor Network
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {suppliers.map(s => {
                  const isDisrupted = s.status === 'at-risk';
                  return (
                    <div 
                      key={s.id}
                      onClick={() => setSelectedEntityId('mat_hdpe_500')}
                      className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                        isDisrupted 
                          ? 'bg-[#EF4444]/10 border-[#EF4444]/60 hover:border-[#EF4444]' 
                          : 'bg-[#16223A] border-[#24324D] hover:border-[#60A5FA]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#E6EDF7]">{s.name}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                          isDisrupted ? 'bg-[#EF4444]/20 text-[#EF4444]' : 'bg-[#22C55E]/15 text-[#22C55E]'
                        }`}>
                          {isDisrupted ? 'Turnaround Alert' : 'Active'}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#7A8BA8] mt-1 flex justify-between">
                        <span>Lead Time: {s.leadTimeDays}d</span>
                        <span>Reliability: {s.reliabilityScore}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Connecting Flow Arrow */}
            <div className="flex justify-center text-[#7A8BA8]">
              <div className="w-0.5 h-4 bg-[#24324D]" />
            </div>

            {/* TIER 2: RAW MATERIALS & USABLE STOCK */}
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#7A8BA8] block mb-2 flex items-center gap-1.5">
                <Box className="w-3 h-3 text-[#A78BFA]" /> Tier 2 · Raw Materials & On-Hand Usable Balance
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {materials.map(m => {
                  const isSelected = selectedEntityId === m.id;
                  const isCritical = m.statusType === 'critical';
                  const isWarning = m.statusType === 'warning';

                  return (
                    <div
                      key={m.id}
                      onClick={() => setSelectedEntityId(m.id)}
                      className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                        isSelected 
                          ? isCritical 
                            ? 'bg-[#EF4444]/15 border-[#EF4444] ring-1 ring-[#EF4444]' 
                            : 'bg-[#2563EB]/15 border-[#60A5FA] ring-1 ring-[#60A5FA]'
                          : 'bg-[#16223A] border-[#24324D] hover:border-[#60A5FA]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#E6EDF7]">{m.name}</span>
                        <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          isCritical 
                            ? 'bg-[#EF4444]/20 text-[#EF4444]' 
                            : isWarning 
                            ? 'bg-[#F59E0B]/20 text-[#F59E0B]' 
                            : 'bg-[#22C55E]/20 text-[#22C55E]'
                        }`}>
                          {m.daysOfCover}d runway
                        </span>
                      </div>
                      <div className="text-[11px] text-[#9FB0C9] mt-1 flex justify-between font-mono">
                        <span>Usable: {m.usableStock} t</span>
                        <span>Safety: {m.safetyStock} t</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Connecting Flow Arrow */}
            <div className="flex justify-center text-[#7A8BA8]">
              <div className="w-0.5 h-4 bg-[#24324D]" />
            </div>

            {/* TIER 3: PRODUCTION LINES */}
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#7A8BA8] block mb-2 flex items-center gap-1.5">
                <Cpu className="w-3 h-3 text-[#22C55E]" /> Tier 3 · Production Lines & Output
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {productionLines.map(l => (
                  <div
                    key={l.id}
                    className={`p-3 rounded-xl border text-xs ${
                      l.status === 'Risk of Stoppage'
                        ? 'bg-[#EF4444]/10 border-[#EF4444]/60'
                        : 'bg-[#16223A] border-[#24324D]'
                    }`}
                  >
                    <div className="font-bold text-[#E6EDF7] truncate">{l.name}</div>
                    <div className="text-[10px] text-[#7A8BA8] truncate mt-0.5">{l.product}</div>
                    <div className="mt-2 text-[10px] font-mono flex justify-between">
                      <span className="text-[#9FB0C9]">Capacity: {l.capacityUtilization}</span>
                      <span className={l.status === 'Risk of Stoppage' ? 'text-[#EF4444] font-bold' : 'text-[#22C55E]'}>
                        {l.bufferDays}d buffer
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Connecting Flow Arrow */}
            <div className="flex justify-center text-[#7A8BA8]">
              <div className="w-0.5 h-4 bg-[#24324D]" />
            </div>

            {/* TIER 4: CUSTOMER ORDERS */}
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#7A8BA8] block mb-2 flex items-center gap-1.5">
                <ShoppingBag className="w-3 h-3 text-[#F59E0B]" /> Tier 4 · Customer Commitments & Commercial Exposure
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {customerOrders.slice(0, 3).map(o => (
                  <div
                    key={o.orderId}
                    className="p-3 bg-[#16223A] border border-[#EF4444]/50 rounded-xl text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[#E6EDF7] font-bold">{o.orderId}</span>
                      <span className="text-[10px] font-mono text-[#EF4444] bg-[#EF4444]/15 px-1.5 py-0.5 rounded font-bold">
                        {o.value}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#9FB0C9] truncate">{o.customer}</p>
                    <span className="text-[10px] text-[#7A8BA8] block">Due: {o.dueDate}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Entity Inspector Side Panel (4 cols) */}
        <div className="lg:col-span-4 bg-[#111A2E] border border-[#24324D] rounded-card p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#24324D]">
            <span className="text-xs font-bold text-[#E6EDF7] uppercase tracking-wider font-mono">
              Entity Inspector
            </span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
              selectedMaterial?.statusType === 'critical'
                ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                : 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30'
            }`}>
              {selectedMaterial?.statusType === 'critical' ? 'Critical Shortage' : 'Nominal'}
            </span>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#E6EDF7]">{selectedMaterial?.name}</h3>
            <span className="text-xs font-mono text-[#60A5FA]">{selectedMaterial?.code} · {selectedMaterial?.category}</span>
          </div>

          {/* Formula calculation breakdown */}
          <div className="p-3.5 bg-[#16223A] rounded-xl border border-[#24324D] text-xs space-y-2">
            <span className="text-[11px] font-semibold text-[#E6EDF7] block">
              Stock Breakdown Formula
            </span>
            <div className="flex justify-between text-[11px]">
              <span className="text-[#7A8BA8]">Physical On-Hand:</span>
              <span className="font-mono text-[#E6EDF7]">5.0 Tonnes</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-[#7A8BA8]">Reserved (PO#4380):</span>
              <span className="font-mono text-[#F59E0B]">-0.5 Tonnes</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-[#7A8BA8]">Blocked (Lab QA):</span>
              <span className="font-mono text-[#EF4444]">-0.2 Tonnes</span>
            </div>
            <div className="pt-2 border-t border-[#24324D] flex justify-between text-xs font-bold">
              <span className="text-[#22C55E]">Net Usable Stock:</span>
              <span className="font-mono text-[#22C55E]">{selectedMaterial?.usableStock} Tonnes</span>
            </div>
          </div>

          {/* Consumption & Days of Cover */}
          <div className="space-y-2 text-xs">
            <div className="flex justify-between p-2.5 bg-[#16223A] rounded-lg border border-[#24324D]">
              <span className="text-[#7A8BA8]">Daily Burn Rate:</span>
              <span className="font-mono text-[#E6EDF7] font-semibold">{selectedMaterial?.dailyBurnRate} t / day</span>
            </div>
            <div className="flex justify-between p-2.5 bg-[#16223A] rounded-lg border border-[#24324D]">
              <span className="text-[#7A8BA8]">Days of Cover:</span>
              <span className="font-mono text-[#EF4444] font-bold">{selectedMaterial?.daysOfCover} Days</span>
            </div>
            <div className="flex justify-between p-2.5 bg-[#16223A] rounded-lg border border-[#24324D]">
              <span className="text-[#7A8BA8]">Safety Threshold:</span>
              <span className="font-mono text-[#E6EDF7]">{selectedMaterial?.safetyStock} Tonnes</span>
            </div>
          </div>

          {/* Connected Dependencies */}
          <div className="space-y-2 pt-2 border-t border-[#24324D] text-xs">
            <span className="text-[11px] font-semibold text-[#7A8BA8] block">
              Direct Business Dependencies
            </span>

            <div className="p-2.5 bg-[#16223A] rounded-lg border border-[#24324D] space-y-1">
              <span className="text-[10px] uppercase font-mono text-[#60A5FA]">Primary Supplier</span>
              <div className="font-semibold text-[#E6EDF7]">{relatedSupplier?.name}</div>
              <div className="text-[10px] text-[#7A8BA8]">Location: {relatedSupplier?.location}</div>
            </div>

            <div className="p-2.5 bg-[#16223A] rounded-lg border border-[#24324D] space-y-1">
              <span className="text-[10px] uppercase font-mono text-[#22C55E]">Assigned Production Line</span>
              <div className="font-semibold text-[#E6EDF7]">{relatedLine?.name}</div>
              <div className="text-[10px] text-[#7A8BA8]">Output: {relatedLine?.product}</div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
