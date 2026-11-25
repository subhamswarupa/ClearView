import React, { useState } from 'react';
import { Sparkles, AlertTriangle, ArrowRight } from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  AreaChart, Area, ReferenceLine
} from 'recharts';

interface AiShowcaseProps {
  onStartDemo: () => void;
}

const inventoryRows = [
  { name: 'HDPE 500', usable: '8.3 t', required: '12.5 t', cover: '9 days', status: 'Shortage' },
  { name: 'PP Copolymer', usable: '24.0 t', required: '18.0 t', cover: '28 days', status: 'Healthy' },
  { name: 'LDPE Granules', usable: '5.0 t', required: '9.0 t', cover: '14 days', status: 'Low Stock' },
  { name: 'Masterbatch', usable: '16.5 t', required: '14.0 t', cover: '32 days', status: 'Healthy' },
];

const financialData = [
  { month: 'Aug', budget: 52, actual: 46 },
  { month: 'Sep', budget: 52, actual: 49 },
  { month: 'Oct', budget: 54, actual: 51 },
  { month: 'Nov', budget: 55, actual: 48 },
];

const forecastData = [
  { day: 'D1', stock: 8300 }, { day: 'D3', stock: 7100 }, { day: 'D5', stock: 5800 },
  { day: 'D7', stock: 4200 }, { day: 'D9', stock: 2800 }, { day: 'D11', stock: 1100 },
  { day: 'D13', stock: 400 }, { day: 'D15', stock: 0 },
];

const statusStyle = (status: string) => {
  if (status === 'Shortage')  return 'bg-[var(--danger)]/12 text-[var(--danger)] border-[var(--danger)]/25';
  if (status === 'Low Stock') return 'bg-[var(--warning)]/12 text-[var(--warning)] border-[var(--warning)]/25';
  return 'bg-[var(--accent)]/12 text-[var(--accent)] border-[var(--accent)]/25';
};

export const AiShowcase: React.FC<AiShowcaseProps> = ({ onStartDemo }) => {
  const [scenario, setScenario] = useState<'inventory' | 'financial' | 'forecast'>('inventory');

  return (
    <section id="platform-preview" className="py-24 md:py-32 bg-[var(--bg)] border-t border-[var(--border)]">
      <div className="max-w-content mx-auto px-5 sm:px-8">

        {/* Header */}
        <div className="max-w-2xl mb-16">
          <div className="flex items-center gap-3 mb-5">
            <span className="inline-block w-6 h-px" style={{ backgroundColor: 'var(--accent)' }} />
            <span className="label-eyebrow">Platform Preview</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text)]">
            What ClearView looks like in practice.
          </h2>
          <p className="text-base text-[var(--text-muted)] mt-5 font-light leading-relaxed max-w-xl">
            Explore the kind of intelligence, analysis and interface ClearView provides — structured, traceable and built for manufacturing operations.
          </p>
        </div>

        {/* Scenario toggles */}
        <div className="flex flex-wrap gap-2 mb-8">
          {(['inventory', 'financial', 'forecast'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setScenario(s)}
              className={`text-xs font-medium px-4 py-2 rounded-btn border transition-all focus-ring capitalize ${
                scenario === s
                  ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                  : 'border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--accent-muted)] hover:text-[var(--text)]'
              }`}
            >
              {s === 'inventory' ? 'Material Availability' : s === 'financial' ? 'Procurement & Spend' : 'Stock Runway Forecast'}
            </button>
          ))}
        </div>

        {/* App shell */}
        <div
          className="rounded-[14px] border border-[var(--border)] overflow-hidden"
          style={{ boxShadow: '0 24px 64px rgba(0,0,0,0.5)' }}
        >
          {/* Top bar */}
          <div className="bg-[var(--surface)] border-b border-[var(--border)] px-5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
              <span className="text-xs font-semibold text-[var(--text)]">ClearView · Decision Workspace</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
              <span className="text-[10px] font-mono text-[var(--text-faint)]">Model Active</span>
            </div>
          </div>

          <div className="bg-[var(--elevated)] p-5 sm:p-7">

            {/* Inventory view */}
            {scenario === 'inventory' && (
              <div className="space-y-5">
                <div className="flex items-start gap-3 bg-[var(--surface)] border border-[var(--warning)]/25 rounded-card px-4 py-3.5">
                  <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'var(--warning)' }} />
                  <div>
                    <p className="text-xs font-semibold text-[var(--text)]">Port disruption detected — Nhava Sheva</p>
                    <p className="text-xs text-[var(--text-muted)] font-light mt-0.5">3 inbound shipments delayed 8–12 days. Impact traced through Digital Twin.</p>
                  </div>
                </div>
                <div className="bg-[var(--surface)] rounded-card border border-[var(--border)] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[var(--border)] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--text)]">Usable Material Availability</span>
                    <span className="text-[10px] font-mono text-[var(--text-faint)]">On-hand − Reserved − Blocked</span>
                  </div>
                  <div className="divide-y divide-[var(--border)]">
                    {inventoryRows.map((row) => (
                      <div key={row.name} className="px-5 py-3.5 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-medium text-[var(--text)]">{row.name}</p>
                          <p className="text-xs text-[var(--text-faint)] font-light mt-0.5">
                            Usable {row.usable} · Required {row.required}
                          </p>
                        </div>
                        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-pill border flex-shrink-0 ${statusStyle(row.status)}`}>
                          {row.status} · {row.cover}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Financial view */}
            {scenario === 'financial' && (
              <div className="bg-[var(--surface)] rounded-card border border-[var(--border)] p-5 sm:p-7">
                <div className="flex items-center justify-between pb-4 border-b border-[var(--border)] mb-5">
                  <div>
                    <p className="text-[10px] font-mono uppercase text-[var(--text-faint)] mb-1">Financial Control</p>
                    <h4 className="text-sm font-semibold text-[var(--text)]">Procurement Budget vs Actual Spend (₹ Lakhs)</h4>
                  </div>
                  <span className="text-xs font-mono text-[var(--accent)] bg-[var(--elevated)] px-2.5 py-1 rounded">78.4% utilised</span>
                </div>
                <div className="grid grid-cols-3 gap-3 mb-6">
                  {[
                    { label: 'Monthly Procurement', value: '₹48.2L' },
                    { label: 'Inventory Value', value: '₹86.5L' },
                    { label: 'Cash Reserve Floor', value: '₹15.0L', accent: true },
                  ].map((m) => (
                    <div key={m.label} className="p-3.5 bg-[var(--elevated)] border border-[var(--border)] rounded-card">
                      <span className="text-[10px] text-[var(--text-faint)] block">{m.label}</span>
                      <span className={`text-base font-bold tabular-nums mt-1 block ${m.accent ? 'text-[var(--accent)]' : 'text-[var(--text)]'}`}>{m.value}</span>
                    </div>
                  ))}
                </div>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={financialData}>
                      <XAxis dataKey="month" stroke="var(--text-faint)" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="var(--text-faint)" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', fontSize: '11px', color: 'var(--text)' }} />
                      <Bar dataKey="budget" name="Budgeted (₹L)" fill="var(--elevated)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="actual"  name="Actual (₹L)"   fill="var(--accent)" radius={[4, 4, 0, 0]} opacity={0.85} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Forecast view */}
            {scenario === 'forecast' && (
              <div className="bg-[var(--surface)] rounded-card border border-[var(--border)] p-5 sm:p-7">
                <div className="flex items-center justify-between pb-4 border-b border-[var(--border)] mb-5">
                  <div>
                    <p className="text-[10px] font-mono uppercase text-[var(--text-faint)] mb-1">15-Day Material Runway</p>
                    <h4 className="text-sm font-semibold text-[var(--text)]">Projected Stock Balance vs Safety Threshold</h4>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--warning)] font-medium">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Breach on Day 11
                  </span>
                </div>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={forecastData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                      <defs>
                        <linearGradient id="stockGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="var(--accent)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="day" stroke="var(--text-faint)" fontSize={10} tickLine={false} />
                      <YAxis stroke="var(--text-faint)" fontSize={10} tickLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', fontSize: '11px', color: 'var(--text)' }} />
                      <ReferenceLine y={1000} stroke="var(--danger)" strokeDasharray="4 3" />
                      <Area type="monotone" dataKey="stock" name="Stock (kg)" stroke="var(--accent)" strokeWidth={2} fill="url(#stockGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Open workspace CTA */}
            <div className="mt-5 flex justify-end">
              <button
                onClick={onStartDemo}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent)] hover:text-[var(--primary-hover)] transition-colors focus-ring"
              >
                Open full workspace
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
