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
          <h2 className="text-xl sm:text-2xl font-bold text-[#110300] tracking-tight">Operations · Materials & Inventory</h2>
          <p className="text-xs sm:text-sm text-[#685C54] mt-0.5">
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
      <div className="p-4 bg-[#8F1D14]/10 border border-[#8F1D14]/40 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#8F1D14]/20 border border-[#8F1D14]/40 flex items-center justify-center text-[#8F1D14] shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-sm text-[#110300] block">
              Critical Shortage Horizon: HDPE 500 Virgin Polymer
            </span>
            <span className="text-xs text-[#685C54]">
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
      <div className="bg-[#ECE2D2] p-3 rounded-card border border-[#DFD5C6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {['all', 'critical', 'warning', 'healthy'].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                filterStatus === status
                  ? 'bg-[#611609] text-white'
                  : 'bg-[#FFFFFF] text-[#685C54] hover:text-[#110300]'
              }`}
            >
              {status} ({status === 'all' ? materials.length : materials.filter(m => m.statusType === status).length})
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-[#685C54] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search material SKU or name..."
            className="w-full bg-[#FFFFFF] border border-[#DFD5C6] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#110300] placeholder-[#685C54] focus-ring"
          />
        </div>
      </div>

      {/* Materials Table */}
      <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-card p-5 shadow-xl space-y-3">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#DFD5C6] text-[#685C54]">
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
            <tbody className="divide-y divide-[#DFD5C6]/60 font-mono">
              {filteredMaterials.map((mat) => (
                <tr key={mat.id} className="hover:bg-[#FFFFFF]/50 transition-colors">
                  <td className="py-3 font-sans">
                    <div className="font-bold text-[#110300]">{mat.name}</div>
                    <div className="text-[10px] text-[#611609] font-mono">{mat.code}</div>
                  </td>
                  <td className="py-3 font-sans text-[#685C54]">{mat.category}</td>
                  <td className="py-3 text-[#110300] font-bold text-sm">
                    {mat.usableStock} {mat.unit}
                  </td>
                  <td className="py-3 text-[#685C54]">{mat.safetyStock} {mat.unit}</td>
                  <td className="py-3 text-[#685C54]">{mat.dailyBurnRate} {mat.unit}/day</td>
                  <td className="py-3">
                    <span className={`font-bold ${mat.daysOfCover <= 10 ? 'text-[#8F1D14]' : mat.daysOfCover <= 16 ? 'text-[#A4580C]' : 'text-[#1E5E3A]'}`}>
                      {mat.daysOfCover} Days
                    </span>
                  </td>
                  <td className="py-3 font-sans text-[#685C54]">{mat.lineAssigned}</td>
                  <td className="py-3 text-right font-sans">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                      mat.statusType === 'critical'
                        ? 'bg-[#8F1D14]/15 text-[#8F1D14] border-[#8F1D14]/30'
                        : mat.statusType === 'warning'
                        ? 'bg-[#A4580C]/15 text-[#A4580C] border-[#A4580C]/30'
                        : 'bg-[#1E5E3A]/15 text-[#1E5E3A] border-[#1E5E3A]/30'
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
