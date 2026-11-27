import React, { useState } from 'react';
import { 
  Building, 
  Search, 
  Filter, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  ShieldCheck, 
  ExternalLink,
  Plus,
  Mail,
  MapPin
} from 'lucide-react';
import { Supplier } from '../../types';
import { Button } from '../common/Button';

interface SupplyChainViewProps {
  suppliers: Supplier[];
  onNavigateToUpload?: () => void;
}

export const SupplyChainView: React.FC<SupplyChainViewProps> = ({ 
  suppliers, 
  onNavigateToUpload 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'at-risk'>('all');

  const filteredSuppliers = suppliers.filter(s => {
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    const matchesSearch = searchQuery === '' || 
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#E6EDF7] tracking-tight">Operations · Supply Chain</h2>
          <p className="text-xs sm:text-sm text-[#9FB0C9] mt-0.5">
            Monitor primary vendor performance, lead time compliance, reliability ratings, and procurement contracts.
          </p>
        </div>

        {onNavigateToUpload && (
          <Button
            variant="secondary"
            onClick={onNavigateToUpload}
            className="text-xs py-1.5 px-3 self-start sm:self-auto"
          >
            + Upload Supplier Data
          </Button>
        )}
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-[#111A2E] border border-[#24324D] rounded-xl p-4">
          <span className="text-xs text-[#7A8BA8] block">Active Suppliers</span>
          <span className="text-2xl font-bold text-[#E6EDF7] font-mono mt-1 block">
            {suppliers.length} Vendors
          </span>
          <span className="text-[10px] text-[#22C55E] mt-1 block">Contracted network</span>
        </div>

        <div className="bg-[#111A2E] border border-[#24324D] rounded-xl p-4">
          <span className="text-xs text-[#7A8BA8] block">Average Lead Time</span>
          <span className="text-2xl font-bold text-[#60A5FA] font-mono mt-1 block">
            {Math.round(suppliers.reduce((a, s) => a + s.leadTimeDays, 0) / (suppliers.length || 1))} Days
          </span>
          <span className="text-[10px] text-[#7A8BA8] mt-1 block">From PO issuance to arrival</span>
        </div>

        <div className="bg-[#111A2E] border border-[#24324D] rounded-xl p-4">
          <span className="text-xs text-[#7A8BA8] block">Network Reliability</span>
          <span className="text-2xl font-bold text-[#22C55E] font-mono mt-1 block">
            {Math.round(suppliers.reduce((a, s) => a + s.reliabilityScore, 0) / (suppliers.length || 1))}%
          </span>
          <span className="text-[10px] text-[#22C55E] mt-1 block">On-time fulfillment index</span>
        </div>

        <div className="bg-[#111A2E] border border-[#24324D] rounded-xl p-4">
          <span className="text-xs text-[#7A8BA8] block">Suppliers At Risk</span>
          <span className="text-2xl font-bold text-[#EF4444] font-mono mt-1 block">
            {suppliers.filter(s => s.status === 'at-risk' || s.status === 'disrupted').length} Flagged
          </span>
          <span className="text-[10px] text-[#EF4444] mt-1 block">Turnaround / storm delays</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#111A2E] p-3 rounded-card border border-[#24324D] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              statusFilter === 'all' ? 'bg-[#2563EB] text-white' : 'bg-[#16223A] text-[#7A8BA8] hover:text-[#E6EDF7]'
            }`}
          >
            All Vendors ({suppliers.length})
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              statusFilter === 'active' ? 'bg-[#22C55E] text-white' : 'bg-[#16223A] text-[#7A8BA8] hover:text-[#E6EDF7]'
            }`}
          >
            Active & Stable
          </button>
          <button
            onClick={() => setStatusFilter('at-risk')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              statusFilter === 'at-risk' ? 'bg-[#EF4444] text-white' : 'bg-[#16223A] text-[#7A8BA8] hover:text-[#E6EDF7]'
            }`}
          >
            At Risk
          </button>
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-[#7A8BA8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vendor or hub location..."
            className="w-full bg-[#16223A] border border-[#24324D] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#E6EDF7] placeholder-[#7A8BA8] focus-ring"
          />
        </div>
      </div>

      {/* Suppliers Table */}
      <div className="bg-[#111A2E] border border-[#24324D] rounded-card p-5 shadow-xl space-y-3">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#24324D] text-[#7A8BA8]">
                <th className="py-2.5 font-medium">Supplier Name</th>
                <th className="py-2.5 font-medium">Hub / Location</th>
                <th className="py-2.5 font-medium">Lead Time</th>
                <th className="py-2.5 font-medium">Reliability Score</th>
                <th className="py-2.5 font-medium">Materials Supplied</th>
                <th className="py-2.5 font-medium">Terms</th>
                <th className="py-2.5 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#24324D]/60 font-mono">
              {filteredSuppliers.map((supplier) => (
                <tr key={supplier.id} className="hover:bg-[#16223A]/50 transition-colors">
                  <td className="py-3 font-sans">
                    <div className="font-bold text-[#E6EDF7]">{supplier.name}</div>
                    <div className="text-[10px] text-[#7A8BA8] font-mono">{supplier.id} · {supplier.contactEmail}</div>
                  </td>
                  <td className="py-3 font-sans text-[#9FB0C9] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#7A8BA8] shrink-0" />
                    <span>{supplier.location}</span>
                  </td>
                  <td className="py-3 text-[#E6EDF7] font-semibold">{supplier.leadTimeDays} Days</td>
                  <td className="py-3">
                    <span className={`font-bold ${supplier.reliabilityScore >= 95 ? 'text-[#22C55E]' : supplier.reliabilityScore >= 88 ? 'text-[#60A5FA]' : 'text-[#EF4444]'}`}>
                      {supplier.reliabilityScore}%
                    </span>
                  </td>
                  <td className="py-3 font-sans text-[#9FB0C9]">
                    {supplier.materialsSupplied.join(', ')}
                  </td>
                  <td className="py-3 text-[#7A8BA8]">{supplier.paymentTerms}</td>
                  <td className="py-3 text-right font-sans">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                      supplier.status === 'at-risk'
                        ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                        : 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30'
                    }`}>
                      {supplier.status === 'at-risk' ? <AlertTriangle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                      {supplier.status === 'at-risk' ? 'Turnaround Alert' : 'Active'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
