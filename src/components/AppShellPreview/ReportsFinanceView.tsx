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
          <h2 className="text-xl sm:text-2xl font-bold text-[#110300] tracking-tight">Reports & Finance</h2>
          <p className="text-xs sm:text-sm text-[#685C54] mt-0.5">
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
        <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl p-4 shadow-md">
          <span className="text-xs text-[#685C54] block">Monthly Procurement Budget</span>
          <span className="text-2xl font-bold text-[#110300] font-mono mt-1 block">
            {financials.totalMonthlyProcurement}
          </span>
          <span className="text-[10px] text-[#1E5E3A] mt-1 block">Within allocated limit</span>
        </div>

        <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl p-4 shadow-md">
          <span className="text-xs text-[#685C54] block">Total Inventory Valuation</span>
          <span className="text-2xl font-bold text-[#611609] font-mono mt-1 block">
            {financials.totalInventoryValuation}
          </span>
          <span className="text-[10px] text-[#685C54] mt-1 block">Valued at standard FIFO landed cost</span>
        </div>

        <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl p-4 shadow-md">
          <span className="text-xs text-[#685C54] block">Liquid Cash Reserve</span>
          <span className="text-2xl font-bold text-[#1E5E3A] font-mono mt-1 block">
            {financials.currentLiquidReserve}
          </span>
          <span className="text-[10px] text-[#1E5E3A] mt-1 block">
            Floor: ₹{constraints.minCashReserveFloor}.0L (Compliant)
          </span>
        </div>

        <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl p-4 shadow-md">
          <span className="text-xs text-[#685C54] block">Projected Revenue at Risk</span>
          <span className="text-2xl font-bold text-[#8F1D14] font-mono mt-1 block">
            {financials.projectedShortfallRisk}
          </span>
          <span className="text-[10px] text-[#8F1D14] mt-1 block">Line 2 disruption exposure</span>
        </div>
      </div>

      {/* Financial Exposure & Decision Trade-off Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Working Capital & Spot Sourcing Safeguard (7 cols) */}
        <div className="lg:col-span-7 bg-[#ECE2D2] border border-[#DFD5C6] rounded-card p-5 shadow-xl space-y-4">
          <div className="pb-3 border-b border-[#DFD5C6]">
            <h3 className="text-sm font-bold text-[#110300]">
              Spot Sourcing Variance vs Commercial Revenue Protected
            </h3>
            <span className="text-xs text-[#685C54]">
              Quantified return on emergency purchase decisions
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 bg-[#FFFFFF] rounded-xl border border-[#DFD5C6] space-y-1">
              <span className="text-[#685C54] block">Emergency PO Outlay (Supplier Z)</span>
              <span className="text-xl font-bold text-[#110300] font-mono">₹5,96,400</span>
              <span className="text-[10px] text-[#A4580C] block">4.2 Tonnes @ ₹142/kg (+₹25,200 variance)</span>
            </div>

            <div className="p-3.5 bg-[#FFFFFF] rounded-xl border border-[#1E5E3A]/40 space-y-1">
              <span className="text-[#685C54] block">Committed Revenue Protected</span>
              <span className="text-xl font-bold text-[#1E5E3A] font-mono">₹28,50,000</span>
              <span className="text-[10px] text-[#1E5E3A] block">47.8× Protection Multiple</span>
            </div>
          </div>

          <div className="p-4 bg-[#FFFFFF] rounded-xl border border-[#DFD5C6] text-xs space-y-2">
            <div className="flex justify-between font-semibold text-[#110300]">
              <span>Cash Reserve Guardrail Check:</span>
              <span className="text-[#1E5E3A] font-mono">PASSED</span>
            </div>
            <p className="text-[#685C54] text-[11px] leading-relaxed">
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
        <div className="lg:col-span-5 bg-[#ECE2D2] border border-[#DFD5C6] rounded-card p-5 shadow-xl space-y-4">
          <div className="pb-3 border-b border-[#DFD5C6]">
            <h3 className="text-sm font-bold text-[#110300]">
              At-Risk Commercial Value Breakdown
            </h3>
            <span className="text-xs text-[#685C54]">
              Orders dependent on Extrusion Line 2 run
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 bg-[#FFFFFF] rounded-xl border border-[#DFD5C6] flex justify-between items-center">
              <div>
                <span className="font-bold text-[#110300] block">Tata Consumer Packaging Ltd</span>
                <span className="text-[#685C54] text-[10px] font-mono">PO#4401 · Due in 14 days</span>
              </div>
              <span className="font-mono font-bold text-[#8F1D14]">₹14,20,000</span>
            </div>

            <div className="p-3 bg-[#FFFFFF] rounded-xl border border-[#DFD5C6] flex justify-between items-center">
              <div>
                <span className="font-bold text-[#110300] block">Marico Agro-Industrial Supply</span>
                <span className="text-[#685C54] text-[10px] font-mono">PO#4409 · Due in 18 days</span>
              </div>
              <span className="font-mono font-bold text-[#8F1D14]">₹8,90,000</span>
            </div>

            <div className="p-3 bg-[#FFFFFF] rounded-xl border border-[#DFD5C6] flex justify-between items-center">
              <div>
                <span className="font-bold text-[#110300] block">Haldiram Snacks Logistics</span>
                <span className="text-[#685C54] text-[10px] font-mono">PO#4412 · Due in 22 days</span>
              </div>
              <span className="font-mono font-bold text-[#8F1D14]">₹5,40,000</span>
            </div>
          </div>

          <div className="p-3 bg-[#F6F0E9] rounded-xl border border-[#DFD5C6] text-[11px] text-[#685C54] flex justify-between">
            <span>Cumulative Exposed Revenue:</span>
            <span className="font-mono font-bold text-[#8F1D14]">₹28,50,000</span>
          </div>
        </div>

      </div>

    </div>
  );
};
