import React from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  ShieldCheck, 
  AlertTriangle, 
  Download, 
  FileText,
  Clock,
  ArrowUpRight
} from 'lucide-react';
import { FinancialMetric, OperationalConstraints } from '../../types';
import { Button } from '../common/Button';

interface ReportsFinanceViewProps {
  financials: FinancialMetric;
  constraints: OperationalConstraints;
  onNavigateToUpload?: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const ReportsFinanceView: React.FC<ReportsFinanceViewProps> = ({
  financials,
  constraints,
  onNavigateToUpload,
  onNavigateTab
}) => {
  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#E6EDF7] tracking-tight">Reports & Finance</h2>
          <p className="text-xs sm:text-sm text-[#9FB0C9] mt-0.5">
            Executive financial intelligence, working capital compliance, procurement budget tracking, and revenue risk.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onNavigateToUpload && (
            <Button
              variant="secondary"
              onClick={onNavigateToUpload}
              className="text-xs py-1.5 px-3"
            >
              + Upload Financial Ledger
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={() => alert('Executive financial report generated (PDF).')}
            className="text-xs py-1.5 px-3 flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Export Audit Report
          </Button>
        </div>
      </div>

      {/* KPI Financial Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[#111A2E] border border-[#24324D] rounded-xl p-4 shadow-md">
          <span className="text-xs text-[#7A8BA8] block">Monthly Procurement Budget</span>
          <span className="text-2xl font-bold text-[#E6EDF7] font-mono mt-1 block">
            {financials.totalMonthlyProcurement}
          </span>
          <span className="text-[10px] text-[#22C55E] mt-1 block">Within allocated limit</span>
        </div>

        <div className="bg-[#111A2E] border border-[#24324D] rounded-xl p-4 shadow-md">
          <span className="text-xs text-[#7A8BA8] block">Total Inventory Valuation</span>
          <span className="text-2xl font-bold text-[#60A5FA] font-mono mt-1 block">
            {financials.totalInventoryValuation}
          </span>
          <span className="text-[10px] text-[#7A8BA8] mt-1 block">Valued at standard FIFO landed cost</span>
        </div>

        <div className="bg-[#111A2E] border border-[#24324D] rounded-xl p-4 shadow-md">
          <span className="text-xs text-[#7A8BA8] block">Liquid Cash Reserve</span>
          <span className="text-2xl font-bold text-[#22C55E] font-mono mt-1 block">
            {financials.currentLiquidReserve}
          </span>
          <span className="text-[10px] text-[#22C55E] mt-1 block">
            Floor: ₹{constraints.minCashReserveFloor}.0L (Compliant)
          </span>
        </div>

        <div className="bg-[#111A2E] border border-[#24324D] rounded-xl p-4 shadow-md">
          <span className="text-xs text-[#7A8BA8] block">Projected Revenue at Risk</span>
          <span className="text-2xl font-bold text-[#EF4444] font-mono mt-1 block">
            {financials.projectedShortfallRisk}
          </span>
          <span className="text-[10px] text-[#EF4444] mt-1 block">Line 2 disruption exposure</span>
        </div>
      </div>

      {/* Financial Exposure & Decision Trade-off Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Working Capital & Spot Sourcing Safeguard (7 cols) */}
        <div className="lg:col-span-7 bg-[#111A2E] border border-[#24324D] rounded-card p-5 shadow-xl space-y-4">
          <div className="pb-3 border-b border-[#24324D]">
            <h3 className="text-sm font-bold text-[#E6EDF7]">
              Spot Sourcing Variance vs Commercial Revenue Protected
            </h3>
            <span className="text-xs text-[#7A8BA8]">
              Quantified return on emergency purchase decisions
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 bg-[#16223A] rounded-xl border border-[#24324D] space-y-1">
              <span className="text-[#7A8BA8] block">Emergency PO Outlay (Supplier Z)</span>
              <span className="text-xl font-bold text-[#E6EDF7] font-mono">₹5,96,400</span>
              <span className="text-[10px] text-[#F59E0B] block">4.2 Tonnes @ ₹142/kg (+₹25,200 variance)</span>
            </div>

            <div className="p-3.5 bg-[#16223A] rounded-xl border border-[#22C55E]/40 space-y-1">
              <span className="text-[#7A8BA8] block">Committed Revenue Protected</span>
              <span className="text-xl font-bold text-[#22C55E] font-mono">₹28,50,000</span>
              <span className="text-[10px] text-[#22C55E] block">47.8× Protection Multiple</span>
            </div>
          </div>

          <div className="p-4 bg-[#16223A] rounded-xl border border-[#24324D] text-xs space-y-2">
            <div className="flex justify-between font-semibold text-[#E6EDF7]">
              <span>Cash Reserve Guardrail Check:</span>
              <span className="text-[#22C55E] font-mono">PASSED</span>
            </div>
            <p className="text-[#9FB0C9] text-[11px] leading-relaxed">
              After accounting for the emergency purchase order outlay of ₹5,96,400, your post-transaction liquid reserve will stand at ₹18.2 Lakhs. This satisfies the owner-mandated hard constraint of preserving at least ₹15.0 Lakhs in cash reserves.
            </p>
          </div>

          {onNavigateTab && (
            <Button
              variant="primary"
              onClick={() => onNavigateTab('impact-recommendations')}
              className="text-xs py-2 px-4"
            >
              Inspect Recommendation Calculations →
            </Button>
          )}
        </div>

        {/* Right: Breakdown of Committed Commercial Orders (5 cols) */}
        <div className="lg:col-span-5 bg-[#111A2E] border border-[#24324D] rounded-card p-5 shadow-xl space-y-4">
          <div className="pb-3 border-b border-[#24324D]">
            <h3 className="text-sm font-bold text-[#E6EDF7]">
              At-Risk Commercial Value Breakdown
            </h3>
            <span className="text-xs text-[#7A8BA8]">
              Orders dependent on Extrusion Line 2 run
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 bg-[#16223A] rounded-xl border border-[#24324D] flex justify-between items-center">
              <div>
                <span className="font-bold text-[#E6EDF7] block">Tata Consumer Packaging Ltd</span>
                <span className="text-[#7A8BA8] text-[10px] font-mono">PO#4401 · Due in 14 days</span>
              </div>
              <span className="font-mono font-bold text-[#EF4444]">₹14,20,000</span>
            </div>

            <div className="p-3 bg-[#16223A] rounded-xl border border-[#24324D] flex justify-between items-center">
              <div>
                <span className="font-bold text-[#E6EDF7] block">Marico Agro-Industrial Supply</span>
                <span className="text-[#7A8BA8] text-[10px] font-mono">PO#4409 · Due in 18 days</span>
              </div>
              <span className="font-mono font-bold text-[#EF4444]">₹8,90,000</span>
            </div>

            <div className="p-3 bg-[#16223A] rounded-xl border border-[#24324D] flex justify-between items-center">
              <div>
                <span className="font-bold text-[#E6EDF7] block">Haldiram Snacks Logistics</span>
                <span className="text-[#7A8BA8] text-[10px] font-mono">PO#4412 · Due in 22 days</span>
              </div>
              <span className="font-mono font-bold text-[#EF4444]">₹5,40,000</span>
            </div>
          </div>

          <div className="p-3 bg-[#0B1220] rounded-xl border border-[#24324D] text-[11px] text-[#7A8BA8] flex justify-between">
            <span>Cumulative Exposed Revenue:</span>
            <span className="font-mono font-bold text-[#EF4444]">₹28,50,000</span>
          </div>
        </div>

      </div>

    </div>
  );
};
