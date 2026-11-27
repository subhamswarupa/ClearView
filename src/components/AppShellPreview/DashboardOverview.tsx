import React, { useState } from 'react';
import { 
  AlertTriangle, 
  TrendingDown, 
  Clock, 
  PackageX, 
  CheckCircle2, 
  AlertOctagon, 
  Layers, 
  ChevronRight, 
  Sparkles,
  ArrowUpRight,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';
import { mockDashboardData } from '../../data/mockDashboard';
import { Button } from '../common/Button';

interface DashboardOverviewProps {
  onOpenEvidence: () => void;
  onNavigateTab: (tab: string) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  onOpenEvidence,
  onNavigateTab
}) => {
  const data = mockDashboardData;
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filteredMaterials = filterStatus === 'all'
    ? data.materialsInventory
    : data.materialsInventory.filter(m => m.statusType === filterStatus);

  return (
    <div className="space-y-6">
      
      {/* 1. Critical "What needs attention" Hero Card */}
      <div className="bg-[#16223A] rounded-card border-2 border-[#EF4444]/60 p-5 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-[#7A8BA8]">
                {data.criticalAlert.title}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#EF4444]">
                <AlertTriangle className="w-3.5 h-3.5" />
                {data.criticalAlert.severity} · {data.criticalAlert.category}
              </span>
            </div>

            <h2 className="text-lg sm:text-2xl font-bold text-[#E6EDF7] mt-1.5">
              {data.criticalAlert.headline}
            </h2>

            <p className="text-xs sm:text-sm text-[#9FB0C9] mt-2 max-w-2xl leading-relaxed">
              {data.criticalAlert.impactSummary}
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-col gap-2 shrink-0">
            <Button
              variant="primary"
              onClick={() => onNavigateTab('impact-recommendations')}
              className="text-xs py-2 px-4"
            >
              Review Recommendation →
            </Button>
            <Button
              variant="secondary"
              onClick={onOpenEvidence}
              className="text-xs py-2 px-4"
            >
              Inspect Evidence Trace
            </Button>
          </div>
        </div>

        {/* 3 Mini-Stat Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-5 pt-4 border-t border-[#24324D]">
          <div className="bg-[#111A2E] p-3.5 rounded-xl border border-[#24324D]">
            <div className="flex items-center justify-between text-xs text-[#7A8BA8]">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#F59E0B]" />
                Days of Cover
              </span>
              <span className="text-[10px] text-[#EF4444] font-medium">Critical Threshold</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-[#E6EDF7] tabular-nums mt-1">
              {data.criticalAlert.daysOfCover}
            </div>
            <div className="text-[11px] text-[#7A8BA8] mt-1">
              Safety stock breached on Day 9
            </div>
          </div>

          <div className="bg-[#111A2E] p-3.5 rounded-xl border border-[#24324D]">
            <div className="flex items-center justify-between text-xs text-[#7A8BA8]">
              <span className="flex items-center gap-1.5">
                <TrendingDown className="w-3.5 h-3.5 text-[#EF4444]" />
                Orders at Risk
              </span>
              <span className="text-[10px] text-[#60A5FA] font-medium">Customer Exposure</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-[#E6EDF7] tabular-nums mt-1">
              {data.criticalAlert.ordersAtRisk}
            </div>
            <div className="text-[11px] text-[#7A8BA8] mt-1">
              {data.criticalAlert.financialExposure} committed commercial value
            </div>
          </div>

          <div className="bg-[#111A2E] p-3.5 rounded-xl border border-[#24324D]">
            <div className="flex items-center justify-between text-xs text-[#7A8BA8]">
              <span className="flex items-center gap-1.5">
                <PackageX className="w-3.5 h-3.5 text-[#EF4444]" />
                Material Shortfall
              </span>
              <span className="text-[10px] text-[#22C55E] font-medium">Grade HD-500</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-[#E6EDF7] tabular-nums mt-1">
              {data.criticalAlert.materialShortfall}
            </div>
            <div className="text-[11px] text-[#7A8BA8] mt-1">
              Required for 30-day production run
            </div>
          </div>
        </div>
      </div>

      {/* 2. Top Metric KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3.5 bg-[#111A2E] border border-[#24324D] rounded-xl">
          <span className="text-[11px] text-[#7A8BA8] block">Raw Materials Tracked</span>
          <span className="text-xl font-bold text-[#E6EDF7] tabular-nums mt-0.5 block">{data.overviewStats.totalMaterials}</span>
          <span className="text-[10px] text-[#22C55E] flex items-center gap-1 mt-0.5">
            <CheckCircle2 className="w-3 h-3" /> 87.5% Healthy
          </span>
        </div>

        <div className="p-3.5 bg-[#111A2E] border border-[#24324D] rounded-xl">
          <span className="text-[11px] text-[#7A8BA8] block">Active Suppliers</span>
          <span className="text-xl font-bold text-[#E6EDF7] tabular-nums mt-0.5 block">{data.overviewStats.activeSuppliers}</span>
          <span className="text-[10px] text-[#F59E0B] flex items-center gap-1 mt-0.5">
            <AlertTriangle className="w-3 h-3" /> 1 At Risk
          </span>
        </div>

        <div className="p-3.5 bg-[#111A2E] border border-[#24324D] rounded-xl">
          <span className="text-[11px] text-[#7A8BA8] block">Production Orders</span>
          <span className="text-xl font-bold text-[#E6EDF7] tabular-nums mt-0.5 block">{data.overviewStats.productionOrders}</span>
          <span className="text-[10px] text-[#EF4444] mt-0.5 block">3 Orders Exposed</span>
        </div>

        <div className="p-3.5 bg-[#111A2E] border border-[#24324D] rounded-xl">
          <span className="text-[11px] text-[#7A8BA8] block">Pending POs</span>
          <span className="text-xl font-bold text-[#E6EDF7] tabular-nums mt-0.5 block">{data.overviewStats.pendingPurchaseOrders}</span>
          <span className="text-[10px] text-[#60A5FA] mt-0.5 block">1 Inbound (Day 3)</span>
        </div>

        <div className="p-3.5 bg-[#111A2E] border border-[#8B5CF6]/40 rounded-xl col-span-2 sm:col-span-1 bg-[#8B5CF6]/5">
          <span className="text-[11px] text-[#A78BFA] block flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Recommendations
          </span>
          <span className="text-xl font-bold text-[#E6EDF7] tabular-nums mt-0.5 block">{data.overviewStats.openRecommendations} Open</span>
          <span className="text-[10px] text-[#F59E0B] font-semibold mt-0.5 block">Action Required</span>
        </div>
      </div>

      {/* 3. Materials Inventory Table & Production Lines Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Materials Table Left (8 cols) */}
        <div className="lg:col-span-8 bg-[#111A2E] rounded-card border border-[#24324D] p-5 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#24324D]">
            <div>
              <h3 className="text-base font-bold text-[#E6EDF7]">
                Materials Inventory Balance & Health
              </h3>
              <span className="text-xs text-[#7A8BA8]">
                Usable Stock = On-Hand - Reserved - Blocked
              </span>
            </div>

            {/* Filter buttons */}
            <div className="flex items-center gap-1 text-xs">
              {['all', 'danger', 'warning', 'healthy'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-2.5 py-1 rounded text-[11px] capitalize transition-colors ${
                    filterStatus === status
                      ? 'bg-[#2563EB] text-white font-medium'
                      : 'bg-[#16223A] text-[#7A8BA8] hover:text-[#E6EDF7]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto mt-3">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#24324D] text-[#7A8BA8]">
                  <th className="py-2.5 font-medium">Material</th>
                  <th className="py-2.5 font-medium">Usable Stock</th>
                  <th className="py-2.5 font-medium">Required</th>
                  <th className="py-2.5 font-medium">Days Cover</th>
                  <th className="py-2.5 font-medium">Status</th>
                  <th className="py-2.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#24324D]/60">
                {filteredMaterials.map((mat) => (
                  <tr key={mat.id} className="hover:bg-[#16223A]/50 transition-colors">
                    <td className="py-3">
                      <div className="font-semibold text-[#E6EDF7]">{mat.name}</div>
                      <div className="text-[10px] text-[#7A8BA8] font-mono">{mat.code} · {mat.lineAssigned}</div>
                    </td>
                    <td className="py-3 font-mono font-medium text-[#E6EDF7]">{mat.availableStock}</td>
                    <td className="py-3 font-mono text-[#9FB0C9]">{mat.requiredStock}</td>
                    <td className="py-3">
                      <span className={`font-mono font-bold ${mat.daysOfCover <= 10 ? 'text-[#EF4444]' : mat.daysOfCover <= 15 ? 'text-[#F59E0B]' : 'text-[#22C55E]'}`}>
                        {mat.daysOfCover} d
                      </span>
                    </td>
                    <td className="py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        mat.statusType === 'danger'
                          ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                          : mat.statusType === 'warning'
                          ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                          : 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30'
                      }`}>
                        {mat.statusType === 'danger' && <AlertTriangle className="w-3 h-3" />}
                        {mat.statusType === 'warning' && <Clock className="w-3 h-3" />}
                        {mat.statusType === 'healthy' && <CheckCircle2 className="w-3 h-3" />}
                        {mat.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => onNavigateTab('twin')}
                        className="text-[11px] text-[#60A5FA] hover:underline font-medium"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Production Lines Right (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#111A2E] rounded-card border border-[#24324D] p-5 shadow-xl">
            <h3 className="text-base font-bold text-[#E6EDF7] pb-3 border-b border-[#24324D]">
              Production Lines Status
            </h3>

            <div className="space-y-3.5 mt-3">
              {data.productionLines.map((line, idx) => (
                <div key={idx} className="p-3 bg-[#16223A] rounded-xl border border-[#24324D] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#E6EDF7]">{line.name}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${
                      line.statusColor === 'danger'
                        ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                        : line.statusColor === 'warning'
                        ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                        : 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30'
                    }`}>
                      {line.status}
                    </span>
                  </div>

                  <div className="flex justify-between text-[11px] text-[#7A8BA8]">
                    <span>Output SKU:</span>
                    <span className="text-[#E6EDF7] font-medium">{line.activeProduct}</span>
                  </div>

                  {/* Utilization Bar */}
                  <div>
                    <div className="flex justify-between text-[10px] text-[#7A8BA8] mb-1">
                      <span>Capacity Utilization</span>
                      <span className="font-mono text-[#E6EDF7]">{line.utilization}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#0B1220] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${line.statusColor === 'danger' ? 'bg-[#EF4444]' : 'bg-[#2563EB]'}`}
                        style={{ width: `${line.utilization}%` }}
                      />
                    </div>
                  </div>

                  {line.bottleneck !== 'None' && (
                    <div className="text-[10px] text-[#EF4444] pt-1 border-t border-[#24324D]/60 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      <span>Bottleneck: {line.bottleneck}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Financial Summary Card */}
          <div className="bg-[#111A2E] rounded-card border border-[#24324D] p-4 text-xs space-y-2.5">
            <span className="text-[10px] uppercase font-mono text-[#60A5FA] tracking-wider block">
              Financial Exposure Summary
            </span>
            <div className="flex justify-between">
              <span className="text-[#7A8BA8]">Monthly Procurement:</span>
              <span className="text-[#E6EDF7] font-mono font-semibold">{data.overviewStats.monthlyProcurement}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7A8BA8]">Total Inventory Valuation:</span>
              <span className="text-[#E6EDF7] font-mono font-semibold">{data.overviewStats.totalInventoryValue}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7A8BA8]">Projected Shortfall Risk:</span>
              <span className="text-[#EF4444] font-mono font-semibold">{data.overviewStats.projectedShortfallExposure}</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
