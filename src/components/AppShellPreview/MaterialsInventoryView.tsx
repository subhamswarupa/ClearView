import React, { useState } from 'react';
import { 
  Box, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Search, 
  Filter, 
  ArrowRight,
  TrendingDown,
  Layers
} from 'lucide-react';
import { MaterialInventoryItem } from '../../types';
import { Button } from '../common/Button';

interface MaterialsInventoryViewProps {
  materials: MaterialInventoryItem[];
  onNavigateToUpload?: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const MaterialsInventoryView: React.FC<MaterialsInventoryViewProps> = ({ 
  materials, 
  onNavigateToUpload,
  onNavigateTab
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filteredMaterials = materials.filter(m => {
    const matchesStatus = filterStatus === 'all' || m.statusType === filterStatus;
    const matchesSearch = searchQuery === '' || 
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#E6EDF7] tracking-tight">Operations · Materials & Inventory</h2>
          <p className="text-xs sm:text-sm text-[#9FB0C9] mt-0.5">
            Real-time usable stock calculation: On-Hand − Reserved − Blocked. Automated days of cover and stockout alarms.
          </p>
        </div>

        {onNavigateToUpload && (
          <Button
            variant="secondary"
            onClick={onNavigateToUpload}
            className="text-xs py-1.5 px-3 self-start sm:self-auto"
          >
            + Upload Inventory File
          </Button>
        )}
      </div>

      {/* Critical Runway Banner */}
      <div className="p-4 bg-[#EF4444]/10 border border-[#EF4444]/40 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#EF4444]/20 border border-[#EF4444]/40 flex items-center justify-center text-[#EF4444] shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-sm text-[#E6EDF7] block">
              Critical Shortage Horizon: HDPE 500 Virgin Polymer
            </span>
            <span className="text-xs text-[#9FB0C9]">
              Net usable stock (4.3 tonnes) breaches mandatory 1.0t safety stock floor in 9 days.
            </span>
          </div>
        </div>

        {onNavigateTab && (
          <Button
            variant="primary"
            onClick={() => onNavigateTab('impact-recommendations')}
            className="text-xs py-1.5 px-3 shrink-0"
          >
            Review Alternate Sourcing →
          </Button>
        )}
      </div>

      {/* Filters and Search */}
      <div className="bg-[#111A2E] p-3 rounded-card border border-[#24324D] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {['all', 'critical', 'warning', 'healthy'].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                filterStatus === status
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-[#16223A] text-[#7A8BA8] hover:text-[#E6EDF7]'
              }`}
            >
              {status} ({status === 'all' ? materials.length : materials.filter(m => m.statusType === status).length})
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-[#7A8BA8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search material SKU or name..."
            className="w-full bg-[#16223A] border border-[#24324D] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#E6EDF7] placeholder-[#7A8BA8] focus-ring"
          />
        </div>
      </div>

      {/* Materials Table */}
      <div className="bg-[#111A2E] border border-[#24324D] rounded-card p-5 shadow-xl space-y-3">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#24324D] text-[#7A8BA8]">
                <th className="py-2.5 font-medium">Material Code & Description</th>
                <th className="py-2.5 font-medium">Category</th>
                <th className="py-2.5 font-medium">Net Usable Stock</th>
                <th className="py-2.5 font-medium">Safety Buffer</th>
                <th className="py-2.5 font-medium">Daily Consumption</th>
                <th className="py-2.5 font-medium">Days of Cover</th>
                <th className="py-2.5 font-medium">Assigned Line</th>
                <th className="py-2.5 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#24324D]/60 font-mono">
              {filteredMaterials.map((mat) => (
                <tr key={mat.id} className="hover:bg-[#16223A]/50 transition-colors">
                  <td className="py-3 font-sans">
                    <div className="font-bold text-[#E6EDF7]">{mat.name}</div>
                    <div className="text-[10px] text-[#60A5FA] font-mono">{mat.code}</div>
                  </td>
                  <td className="py-3 font-sans text-[#9FB0C9]">{mat.category}</td>
                  <td className="py-3 text-[#E6EDF7] font-bold text-sm">
                    {mat.usableStock} {mat.unit}
                  </td>
                  <td className="py-3 text-[#7A8BA8]">{mat.safetyStock} {mat.unit}</td>
                  <td className="py-3 text-[#9FB0C9]">{mat.dailyBurnRate} {mat.unit}/day</td>
                  <td className="py-3">
                    <span className={`font-bold ${mat.daysOfCover <= 10 ? 'text-[#EF4444]' : mat.daysOfCover <= 16 ? 'text-[#F59E0B]' : 'text-[#22C55E]'}`}>
                      {mat.daysOfCover} Days
                    </span>
                  </td>
                  <td className="py-3 font-sans text-[#7A8BA8]">{mat.lineAssigned}</td>
                  <td className="py-3 text-right font-sans">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                      mat.statusType === 'critical'
                        ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                        : mat.statusType === 'warning'
                        ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                        : 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30'
                    }`}>
                      {mat.statusType === 'critical' && <AlertTriangle className="w-3 h-3" />}
                      {mat.statusType === 'warning' && <Clock className="w-3 h-3" />}
                      {mat.statusType === 'healthy' && <CheckCircle2 className="w-3 h-3" />}
                      {mat.statusType === 'critical' ? 'Shortage · 9d' : mat.statusType === 'warning' ? 'Low Stock' : 'Healthy'}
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
