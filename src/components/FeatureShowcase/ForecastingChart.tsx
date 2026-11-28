import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from 'recharts';
import { AlertTriangle, TrendingDown, ArrowDownRight, CheckCircle2 } from 'lucide-react';
import { mockForecastingData } from '../../data/mockScenario';

export const ForecastingChart: React.FC = () => {
  return (
    <div className="bg-[#ECE2D2] rounded-card border border-[#DFD5C6] p-5 sm:p-6 shadow-xl">
      {/* Chart Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#DFD5C6]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase text-[#611609] tracking-wider">
              Deterministic Stock Projection
            </span>
            <span className="text-[10px] bg-[#8F1D14]/15 text-[#8F1D14] border border-[#8F1D14]/30 px-2 py-0.5 rounded-full font-semibold">
              Stockout Warning: Day 12
            </span>
          </div>
          <h4 className="text-base font-bold text-[#110300] mt-0.5">
            Raw Material A (Grade HD-500) Consumption vs Scheduled Inbound
          </h4>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#611609]" />
            <span className="text-[#685C54]">Projected Usable Stock</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-[#8F1D14]" />
            <span className="text-[#8F1D14]">Safety Buffer (1,000 kg)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#1E5E3A]" />
            <span className="text-[#1E5E3A]">Inbound +800kg (Day 3)</span>
          </div>
        </div>
      </div>

      {/* Chart Visualizer */}
      <div className="h-64 sm:h-72 w-full mt-5">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={mockForecastingData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="stockGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#611609" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#611609" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#DFD5C6" vertical={false} />
            <XAxis
              dataKey="day"
              stroke="#685C54"
              fontSize={11}
              tickLine={false}
            />
            <YAxis
              stroke="#685C54"
              fontSize={11}
              tickLine={false}
              domain={[-1000, 6000]}
              tickFormatter={(v) => `${v}kg`}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-[#ECE2D2] border border-[#DFD5C6] p-3 rounded-lg shadow-xl text-xs space-y-1">
                      <span className="font-bold text-[#110300] block">{label} Projection</span>
                      <div className="flex justify-between gap-4 text-[#685C54]">
                        <span>Projected Balance:</span>
                        <span className={`font-mono font-bold ${data.projectedStock < 1000 ? 'text-[#8F1D14]' : 'text-[#611609]'}`}>
                          {data.projectedStock} kg
                        </span>
                      </div>
                      <div className="flex justify-between gap-4 text-[#685C54]">
                        <span>Daily Run-rate:</span>
                        <span className="font-mono">-{data.consumption} kg</span>
                      </div>
                      {data.incoming > 0 && (
                        <div className="flex justify-between gap-4 text-[#1E5E3A]">
                          <span>Inbound Delivery:</span>
                          <span className="font-mono">+{data.incoming} kg</span>
                        </div>
                      )}
                    </div>
                  );
                }
                return null;
              }}
            />
            {/* Safety Stock Reference Line at 1,000 kg */}
            <ReferenceLine y={1000} stroke="#8F1D14" strokeDasharray="3 3" label={{ value: 'Safety Stock Limit', fill: '#8F1D14', fontSize: 10, position: 'right' }} />
            {/* Zero Axis Reference Line */}
            <ReferenceLine y={0} stroke="#DFD5C6" />
            <Area
              type="monotone"
              dataKey="projectedStock"
              stroke="#611609"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#stockGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Numerical Trace Summary Footer */}
      <div className="mt-4 pt-4 border-t border-[#DFD5C6] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="bg-[#FFFFFF] p-2.5 rounded border border-[#DFD5C6]">
          <span className="text-[#685C54] block">Current Coverage:</span>
          <span className="text-[#110300] font-bold text-sm">9 Days</span>
          <span className="text-[10px] text-[#8F1D14] block">Breaches 1.0t reserve</span>
        </div>
        <div className="bg-[#FFFFFF] p-2.5 rounded border border-[#DFD5C6]">
          <span className="text-[#685C54] block">Material Shortfall:</span>
          <span className="text-[#8F1D14] font-bold text-sm">4.2 tonnes</span>
          <span className="text-[10px] text-[#685C54] block">Over 30-day plan</span>
        </div>
        <div className="bg-[#FFFFFF] p-2.5 rounded border border-[#DFD5C6]">
          <span className="text-[#685C54] block">Formula Engine:</span>
          <span className="text-[#1E5E3A] font-bold text-sm flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Deterministic BOM
          </span>
          <span className="text-[10px] text-[#685C54] block">Python v2.0 domain math</span>
        </div>
      </div>
    </div>
  );
};
