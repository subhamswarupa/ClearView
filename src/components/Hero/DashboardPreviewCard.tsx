import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip } from 'recharts';
import { AlertTriangle, TrendingUp, Package, Sparkles, Activity } from 'lucide-react';

interface DashboardPreviewCardProps {
  onStartDemo: () => void;
}

const miniTrendData = [
  { m: 'Jul', rev: 42, exp: 29 },
  { m: 'Aug', rev: 46, exp: 31 },
  { m: 'Sep', rev: 44, exp: 30 },
  { m: 'Oct', rev: 51, exp: 33 },
  { m: 'Nov', rev: 54, exp: 32 },
  { m: 'Dec', rev: 59, exp: 34 },
];

export const DashboardPreviewCard: React.FC<DashboardPreviewCardProps> = ({ onStartDemo }) => {
  return (
    <div className="relative group">
      {/* Soft restrained teal glow */}
      <div
        className="absolute -inset-4 bg-[#611609]/10 rounded-2xl blur-2xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative rounded-card bg-[#110300] border border-[#ECE2D2] shadow-2xl overflow-hidden">
        {/* Enterprise Top Chrome */}
        <div className="bg-[#F6F0E9] px-4 py-2.5 border-b border-[#ECE2D2] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ECE2D2]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#ECE2D2]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#611609]" />
            <span className="ml-2 text-[11px] font-mono text-[#8C7F76]">
              clearview.enterprise / executive-overview
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#611609] bg-[#ECE2D2]/60 px-2.5 py-0.5 rounded-pill border border-[#611609]/30">
            <Activity className="w-3 h-3" />
            Health Index: 88.4%
          </span>
        </div>

        <div className="p-5 space-y-4">
          {/* Top KPI Row: Business Performance & Inventory Intelligence */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-lg bg-[#F6F0E9]/80 border border-[#ECE2D2]">
              <span className="text-[10px] uppercase tracking-wider text-[#8C7F76] block">
                Operating Revenue
              </span>
              <div className="text-lg font-semibold text-[#110300] tabular-nums mt-0.5">
                ₹59.4L
              </div>
              <span className="text-[10px] text-[#611609] flex items-center gap-1 mt-0.5">
                <TrendingUp className="w-3 h-3" /> +9.2% forecast
              </span>
            </div>

            <div className="p-3 rounded-lg bg-[#F6F0E9]/80 border border-[#ECE2D2]">
              <span className="text-[10px] uppercase tracking-wider text-[#8C7F76] block">
                Inventory Cover
              </span>
              <div className="text-lg font-semibold text-[#110300] tabular-nums mt-0.5">
                9 Days
              </div>
              <span className="text-[10px] text-[#A4580C] flex items-center gap-1 mt-0.5">
                <Package className="w-3 h-3" /> 4.2t shortfall
              </span>
            </div>

            <div className="p-3 rounded-lg bg-[#F6F0E9]/80 border border-[#ECE2D2]">
              <span className="text-[10px] uppercase tracking-wider text-[#8C7F76] block">
                Orders Exposed
              </span>
              <div className="text-lg font-semibold text-[#110300] tabular-nums mt-0.5">
                3 POs
              </div>
              <span className="text-[10px] text-[#8F1D14] flex items-center gap-1 mt-0.5">
                <AlertTriangle className="w-3 h-3" /> ₹28.5L at risk
              </span>
            </div>
          </div>

          {/* Revenue & Expense Trends + Project Forecasting */}
          <div className="p-3.5 rounded-lg bg-[#F6F0E9]/70 border border-[#ECE2D2]">
            <div className="flex items-center justify-between mb-2">
              <div>
                <span className="text-xs font-medium text-[#110300] block">
                  Revenue vs Procurement Expense Trend
                </span>
                <span className="text-[10px] text-[#8C7F76]">
                  6-month deterministic operational projection (₹ Lakhs)
                </span>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-[#8C7F76]">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#611609]" /> Revenue
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#611609]/50" /> Expense
                </span>
              </div>
            </div>

            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={miniTrendData} margin={{ top: 5, right: 5, left: 5, bottom: 0 }}>
                  <defs>
                    <linearGradient id="tealRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#611609" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#611609" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="m" stroke="#8C7F76" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#F6F0E9',
                      borderColor: '#ECE2D2',
                      fontSize: '11px',
                      color: '#110300',
                      borderRadius: '6px'
                    }}
                  />
                  <Area type="monotone" dataKey="rev" stroke="#611609" strokeWidth={2} fill="url(#tealRev)" />
                  <Area type="monotone" dataKey="exp" stroke="#611609" strokeWidth={1.5} strokeDasharray="3 3" fill="transparent" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI-Generated Insight Banner */}
          <div className="p-3.5 rounded-lg bg-[#ECE2D2]/50 border border-[#611609]/40 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[#611609] shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-semibold text-[#110300] block">
                  AI Decision Insight · Supplier Disruption Detected
                </span>
                <p className="text-[#8C7F76] mt-0.5 leading-relaxed">
                  Supplier Y shutdown may stop Line 2 in 9 days. Pre-approved Supplier Z can cover 4.2t within 4 days.
                </p>
              </div>
            </div>
            <button
              onClick={onStartDemo}
              className="text-[11px] font-semibold text-[#F6F0E9] bg-[#611609] hover:bg-[#611609] px-3 py-1.5 rounded-btn shrink-0 transition-colors focus-ring"
            >
              Inspect
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
