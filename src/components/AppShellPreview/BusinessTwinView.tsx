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
          <h2 className="text-xl font-bold text-[#110300]">Business Digital Twin</h2>
          <p className="text-xs text-[#685C54] mt-0.5">
            Relational dependency graph connecting Suppliers, Raw Materials, Inventory Nodes, Production Lines, and Customer Orders.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Status Filter */}
          <div className="flex items-center gap-1 bg-[#FFFFFF] p-1 rounded-lg border border-[#DFD5C6] text-xs">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                statusFilter === 'all' ? 'bg-[#611609] text-white' : 'text-[#685C54] hover:text-[#110300]'
              }`}
            >
              All Entities
            </button>
            <button
              onClick={() => setStatusFilter('critical')}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                statusFilter === 'critical' ? 'bg-[#8F1D14] text-white' : 'text-[#685C54] hover:text-[#110300]'
              }`}
            >
              Disrupted / At-Risk
            </button>
            <button
              onClick={() => setStatusFilter('healthy')}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                statusFilter === 'healthy' ? 'bg-[#1E5E3A] text-white' : 'text-[#685C54] hover:text-[#110300]'
              }`}
            >
              Healthy
            </button>
          </div>
        </div>
      </div>

      {/* Ripple Disruption Path Highlight Banner */}
      <div className="bg-[#8F1D14]/10 border border-[#8F1D14]/40 rounded-card p-4 text-xs shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#8F1D14]/20 border border-[#8F1D14]/40 flex items-center justify-center text-[#8F1D14] shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-[#110300] block">
                Disruption Propagation Trace Detected
              </span>
              <p className="text-[#685C54] text-[11px] mt-0.5">
                Supplier Y turnaround in 9 days halts HDPE 500 replenishment → Extrusion Line 2 halts on Day 9 → 3 Customer commitments at risk (₹28.5L exposure).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-[#8F1D14] font-bold bg-[#8F1D14]/20 px-2.5 py-1 rounded-full border border-[#8F1D14]/30">
              Coverage: 9 Days Left
            </span>
          </div>
        </div>
      </div>

      {/* Main Graph Grid: Visual Flow (8 cols) & Detail Inspector (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Visual Graph View (8 cols) */}
        <div className="lg:col-span-8 bg-[#ECE2D2] border border-[#DFD5C6] rounded-card p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#DFD5C6]">
            <span className="text-xs font-bold text-[#110300] flex items-center gap-2">
              <Network className="w-4 h-4 text-[#611609]" />
              Interactive Multi-Tier Relational Model
            </span>
            <span className="text-[11px] text-[#685C54]">
              Click any node to inspect parameters & dependencies
            </span>
          </div>

          {/* 5-Column Relational Pipeline */}
          <div className="space-y-4">
            
            {/* TIER 1: SUPPLIERS */}
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#685C54] block mb-2 flex items-center gap-1.5">
                <Building className="w-3 h-3 text-[#611609]" /> Tier 1 · Suppliers & Vendor Network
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
                          ? 'bg-[#8F1D14]/10 border-[#8F1D14]/60 hover:border-[#8F1D14]' 
                          : 'bg-[#FFFFFF] border-[#DFD5C6] hover:border-[#611609]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#110300]">{s.name}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                          isDisrupted ? 'bg-[#8F1D14]/20 text-[#8F1D14]' : 'bg-[#1E5E3A]/15 text-[#1E5E3A]'
                        }`}>
                          {isDisrupted ? 'Turnaround Alert' : 'Active'}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#685C54] mt-1 flex justify-between">
                        <span>Lead Time: {s.leadTimeDays}d</span>
                        <span>Reliability: {s.reliabilityScore}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Connecting Flow Arrow */}
            <div className="flex justify-center text-[#685C54]">
              <div className="w-0.5 h-4 bg-[#DFD5C6]" />
            </div>

            {/* TIER 2: RAW MATERIALS & USABLE STOCK */}
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#685C54] block mb-2 flex items-center gap-1.5">
                <Box className="w-3 h-3 text-[#611609]" /> Tier 2 · Raw Materials & On-Hand Usable Balance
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
                            ? 'bg-[#8F1D14]/15 border-[#8F1D14] ring-1 ring-[#8F1D14]' 
                            : 'bg-[#611609]/15 border-[#611609] ring-1 ring-[#611609]'
                          : 'bg-[#FFFFFF] border-[#DFD5C6] hover:border-[#611609]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#110300]">{m.name}</span>
                        <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          isCritical 
                            ? 'bg-[#8F1D14]/20 text-[#8F1D14]' 
                            : isWarning 
                            ? 'bg-[#A4580C]/20 text-[#A4580C]' 
                            : 'bg-[#1E5E3A]/20 text-[#1E5E3A]'
                        }`}>
                          {m.daysOfCover}d runway
                        </span>
                      </div>
                      <div className="text-[11px] text-[#685C54] mt-1 flex justify-between font-mono">
                        <span>Usable: {m.usableStock} t</span>
                        <span>Safety: {m.safetyStock} t</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Connecting Flow Arrow */}
            <div className="flex justify-center text-[#685C54]">
              <div className="w-0.5 h-4 bg-[#DFD5C6]" />
            </div>

            {/* TIER 3: PRODUCTION LINES */}
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#685C54] block mb-2 flex items-center gap-1.5">
                <Cpu className="w-3 h-3 text-[#1E5E3A]" /> Tier 3 · Production Lines & Output
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {productionLines.map(l => (
                  <div
                    key={l.id}
                    className={`p-3 rounded-xl border text-xs ${
                      l.status === 'Risk of Stoppage'
                        ? 'bg-[#8F1D14]/10 border-[#8F1D14]/60'
                        : 'bg-[#FFFFFF] border-[#DFD5C6]'
                    }`}
                  >
                    <div className="font-bold text-[#110300] truncate">{l.name}</div>
                    <div className="text-[10px] text-[#685C54] truncate mt-0.5">{l.product}</div>
                    <div className="mt-2 text-[10px] font-mono flex justify-between">
                      <span className="text-[#685C54]">Capacity: {l.capacityUtilization}</span>
                      <span className={l.status === 'Risk of Stoppage' ? 'text-[#8F1D14] font-bold' : 'text-[#1E5E3A]'}>
                        {l.bufferDays}d buffer
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Connecting Flow Arrow */}
            <div className="flex justify-center text-[#685C54]">
              <div className="w-0.5 h-4 bg-[#DFD5C6]" />
            </div>

            {/* TIER 4: CUSTOMER ORDERS */}
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#685C54] block mb-2 flex items-center gap-1.5">
                <ShoppingBag className="w-3 h-3 text-[#A4580C]" /> Tier 4 · Customer Commitments & Commercial Exposure
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {customerOrders.slice(0, 3).map(o => (
                  <div
                    key={o.orderId}
                    className="p-3 bg-[#FFFFFF] border border-[#8F1D14]/50 rounded-xl text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[#110300] font-bold">{o.orderId}</span>
                      <span className="text-[10px] font-mono text-[#8F1D14] bg-[#8F1D14]/15 px-1.5 py-0.5 rounded font-bold">
                        {o.value}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#685C54] truncate">{o.customer}</p>
                    <span className="text-[10px] text-[#685C54] block">Due: {o.dueDate}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Entity Inspector Side Panel (4 cols) */}
        <div className="lg:col-span-4 bg-[#ECE2D2] border border-[#DFD5C6] rounded-card p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#DFD5C6]">
            <span className="text-xs font-bold text-[#110300] uppercase tracking-wider font-mono">
              Entity Inspector
            </span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
              selectedMaterial?.statusType === 'critical'
                ? 'bg-[#8F1D14]/15 text-[#8F1D14] border-[#8F1D14]/30'
                : 'bg-[#1E5E3A]/15 text-[#1E5E3A] border-[#1E5E3A]/30'
            }`}>
              {selectedMaterial?.statusType === 'critical' ? 'Critical Shortage' : 'Nominal'}
            </span>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#110300]">{selectedMaterial?.name}</h3>
            <span className="text-xs font-mono text-[#611609]">{selectedMaterial?.code} · {selectedMaterial?.category}</span>
          </div>

          {/* Formula calculation breakdown */}
          <div className="p-3.5 bg-[#FFFFFF] rounded-xl border border-[#DFD5C6] text-xs space-y-2">
            <span className="text-[11px] font-semibold text-[#110300] block">
              Stock Breakdown Formula
            </span>
            <div className="flex justify-between text-[11px]">
              <span className="text-[#685C54]">Physical On-Hand:</span>
              <span className="font-mono text-[#110300]">5.0 Tonnes</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-[#685C54]">Reserved (PO#4380):</span>
              <span className="font-mono text-[#A4580C]">-0.5 Tonnes</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-[#685C54]">Blocked (Lab QA):</span>
              <span className="font-mono text-[#8F1D14]">-0.2 Tonnes</span>
            </div>
            <div className="pt-2 border-t border-[#DFD5C6] flex justify-between text-xs font-bold">
              <span className="text-[#1E5E3A]">Net Usable Stock:</span>
              <span className="font-mono text-[#1E5E3A]">{selectedMaterial?.usableStock} Tonnes</span>
            </div>
          </div>

          {/* Consumption & Days of Cover */}
          <div className="space-y-2 text-xs">
            <div className="flex justify-between p-2.5 bg-[#FFFFFF] rounded-lg border border-[#DFD5C6]">
              <span className="text-[#685C54]">Daily Burn Rate:</span>
              <span className="font-mono text-[#110300] font-semibold">{selectedMaterial?.dailyBurnRate} t / day</span>
            </div>
            <div className="flex justify-between p-2.5 bg-[#FFFFFF] rounded-lg border border-[#DFD5C6]">
              <span className="text-[#685C54]">Days of Cover:</span>
              <span className="font-mono text-[#8F1D14] font-bold">{selectedMaterial?.daysOfCover} Days</span>
            </div>
            <div className="flex justify-between p-2.5 bg-[#FFFFFF] rounded-lg border border-[#DFD5C6]">
              <span className="text-[#685C54]">Safety Threshold:</span>
              <span className="font-mono text-[#110300]">{selectedMaterial?.safetyStock} Tonnes</span>
            </div>
          </div>

          {/* Connected Dependencies */}
          <div className="space-y-2 pt-2 border-t border-[#DFD5C6] text-xs">
            <span className="text-[11px] font-semibold text-[#685C54] block">
              Direct Business Dependencies
            </span>

            <div className="p-2.5 bg-[#FFFFFF] rounded-lg border border-[#DFD5C6] space-y-1">
              <span className="text-[10px] uppercase font-mono text-[#611609]">Primary Supplier</span>
              <div className="font-semibold text-[#110300]">{relatedSupplier?.name}</div>
              <div className="text-[10px] text-[#685C54]">Location: {relatedSupplier?.location}</div>
            </div>

            <div className="p-2.5 bg-[#FFFFFF] rounded-lg border border-[#DFD5C6] space-y-1">
              <span className="text-[10px] uppercase font-mono text-[#1E5E3A]">Assigned Production Line</span>
              <div className="font-semibold text-[#110300]">{relatedLine?.name}</div>
              <div className="text-[10px] text-[#685C54]">Output: {relatedLine?.product}</div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
