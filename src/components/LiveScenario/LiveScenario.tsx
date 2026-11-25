import React, { useState } from 'react';
import { RotateCcw, ArrowRight, CheckCircle2, AlertTriangle, ArrowRightCircle, Shield, Building2, Package, Factory, Users, Sparkles } from 'lucide-react';
import { mockScenarioSteps } from '../../data/mockScenario';
import { Button } from '../common/Button';

interface LiveScenarioProps {
  onLaunchDemo: () => void;
}

export const LiveScenario: React.FC<LiveScenarioProps> = ({ onLaunchDemo }) => {
  const [currentStep, setCurrentStep] = useState<number>(1);

  const steps = mockScenarioSteps;
  const activeStepData = steps.find(s => s.step === currentStep) || steps[0];

  const handleReplay = () => {
    setCurrentStep(1);
  };

  return (
    <section id="live-scenario" className="py-16 md:py-24 border-t border-[#24324D] bg-[#0B1220] relative scroll-mt-20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs uppercase tracking-wider font-semibold text-[#60A5FA] bg-[#16223A] px-3 py-1 rounded-pill border border-[#24324D]">
            Interactive Scenario Simulation
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#E6EDF7] mt-3 tracking-tight">
            See a supplier shutdown, from news to decision.
          </h2>
          <p className="text-sm sm:text-base text-[#9FB0C9] mt-3">
            Follow how ClearView converts an external development into a business-specific decision.
          </p>
        </div>

        {/* 4-Step Stepper Header */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {steps.map((s) => {
            const isCurrent = currentStep === s.step;
            const isCompleted = currentStep > s.step;

            return (
              <button
                key={s.step}
                onClick={() => setCurrentStep(s.step)}
                className={`p-3.5 rounded-xl border text-left transition-all duration-200 focus-ring ${
                  isCurrent
                    ? 'bg-[#16223A] border-[#60A5FA] shadow-lg ring-1 ring-[#60A5FA]/30'
                    : isCompleted
                    ? 'bg-[#111A2E] border-[#22C55E]/40 text-[#9FB0C9]'
                    : 'bg-[#111A2E] border-[#24324D] text-[#7A8BA8] hover:border-[#60A5FA]/30'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-mono text-[#7A8BA8]">
                    0{s.step} / 04
                  </span>
                  {isCompleted ? (
                    <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
                  ) : isCurrent ? (
                    <span className="w-2 h-2 rounded-full bg-[#60A5FA] animate-pulse" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-[#24324D]" />
                  )}
                </div>
                <h4 className={`text-xs sm:text-sm font-semibold truncate ${isCurrent ? 'text-white' : 'text-[#E6EDF7]'}`}>
                  {s.label.split(':')[1]}
                </h4>
              </button>
            );
          })}
        </div>

        {/* Step Visualizer Card */}
        <div className="bg-[#111A2E] rounded-card border border-[#24324D] p-6 sm:p-8 relative overflow-hidden shadow-2xl">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#24324D]">
            <div>
              <span className="text-xs font-mono uppercase text-[#60A5FA] tracking-wider">
                {activeStepData.label}
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-[#E6EDF7] mt-1">
                {activeStepData.title}
              </h3>
            </div>

            <div className={`self-start sm:self-auto text-xs font-semibold px-3 py-1 rounded-pill border ${
              activeStepData.badgeColor === 'danger'
                ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                : activeStepData.badgeColor === 'warning'
                ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                : activeStepData.badgeColor === 'success'
                ? 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30'
                : 'bg-[#2563EB]/15 text-[#60A5FA] border-[#2563EB]/30'
            }`}>
              {activeStepData.badge}
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#9FB0C9] mt-5 leading-relaxed">
            {activeStepData.description}
          </p>

          {/* STEP SPECIFIC VISUALIZATION DETAILS */}
          <div className="mt-6 pt-6 border-t border-[#24324D]/80">
            
            {/* STEP 1: EVENT PUBLISHED */}
            {currentStep === 1 && (
              <div className="bg-[#16223A] rounded-xl border border-[#24324D] p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#7A8BA8]">External Source Document:</span>
                  <span className="text-[#E6EDF7] font-semibold">PetroChem India Market Bulletin #014</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2 border-t border-[#24324D]">
                  <div>
                    <span className="text-[#7A8BA8] block text-[10px]">Publication Date</span>
                    <span className="text-[#E6EDF7] font-mono">2026-11-08</span>
                  </div>
                  <div>
                    <span className="text-[#7A8BA8] block text-[10px]">Event Category</span>
                    <span className="text-[#EF4444] font-semibold">Supplier Disruption</span>
                  </div>
                  <div>
                    <span className="text-[#7A8BA8] block text-[10px]">Verification Status</span>
                    <span className="text-[#F59E0B] font-semibold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Unverified (Corroborating)
                    </span>
                  </div>
                  <div>
                    <span className="text-[#7A8BA8] block text-[10px]">Effective Date</span>
                    <span className="text-[#60A5FA] font-mono">May 2027 (Rationing: 9 Days)</span>
                  </div>
                </div>
                <div className="p-3 bg-[#111A2E] rounded border border-[#24324D] text-xs text-[#9FB0C9]">
                  <strong className="text-[#E6EDF7]">Verification Policy Note:</strong> External reports are never automatically converted into verified facts. ClearView treats this as a scenario trigger and evaluates local business exposure while marking status as unverified.
                </div>
              </div>
            )}

            {/* STEP 2: MATCHED TO BUSINESS */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <span className="text-xs uppercase font-mono text-[#60A5FA] block">
                  Local Relational Dependency Traversal:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="bg-[#16223A] border border-[#EF4444]/40 p-4 rounded-xl text-center">
                    <Building2 className="w-6 h-6 text-[#EF4444] mx-auto mb-2" />
                    <span className="text-[10px] text-[#7A8BA8] uppercase font-mono block">Supplier</span>
                    <h5 className="text-sm font-bold text-[#E6EDF7]">Supplier Y</h5>
                    <span className="text-xs text-[#EF4444]">Paradip Facility</span>
                  </div>

                  <div className="bg-[#16223A] border border-[#F59E0B]/40 p-4 rounded-xl text-center">
                    <Package className="w-6 h-6 text-[#F59E0B] mx-auto mb-2" />
                    <span className="text-[10px] text-[#7A8BA8] uppercase font-mono block">Raw Material</span>
                    <h5 className="text-sm font-bold text-[#E6EDF7]">Raw Material A</h5>
                    <span className="text-xs text-[#F59E0B]">Grade HD-500</span>
                  </div>

                  <div className="bg-[#16223A] border border-[#60A5FA]/40 p-4 rounded-xl text-center">
                    <Factory className="w-6 h-6 text-[#60A5FA] mx-auto mb-2" />
                    <span className="text-[10px] text-[#7A8BA8] uppercase font-mono block">Manufacturing Line</span>
                    <h5 className="text-sm font-bold text-[#E6EDF7]">Line 2 (Extrusion)</h5>
                    <span className="text-xs text-[#60A5FA]">1.2t / day capacity</span>
                  </div>

                  <div className="bg-[#16223A] border border-[#EF4444]/40 p-4 rounded-xl text-center">
                    <Users className="w-6 h-6 text-[#EF4444] mx-auto mb-2" />
                    <span className="text-[10px] text-[#7A8BA8] uppercase font-mono block">Customer Orders</span>
                    <h5 className="text-sm font-bold text-[#E6EDF7]">3 Orders At Risk</h5>
                    <span className="text-xs text-[#EF4444]">₹28.5L Contract Val</span>
                  </div>
                </div>

                <div className="p-3 bg-[#16223A] rounded border border-[#24324D] text-xs text-[#22C55E] flex items-center justify-between">
                  <span>Privacy Check: Matching was executed 100% inside local business process.</span>
                  <span className="font-mono text-[10px] text-[#7A8BA8]">No private identifiers queried to cloud</span>
                </div>
              </div>
            )}

            {/* STEP 3: IMPACT CALCULATED */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 bg-[#16223A] border border-[#EF4444]/40 rounded-xl">
                    <span className="text-xs text-[#7A8BA8] block">Current Usable Coverage</span>
                    <div className="text-3xl font-bold text-[#EF4444] tabular-nums mt-1">9 Days</div>
                    <span className="text-[11px] text-[#7A8BA8] mt-1 block">Exhausts safety buffer (1.0t) by Day 9</span>
                  </div>

                  <div className="p-4 bg-[#16223A] border border-[#F59E0B]/40 rounded-xl">
                    <span className="text-xs text-[#7A8BA8] block">Customer Orders At Risk</span>
                    <div className="text-3xl font-bold text-[#F59E0B] tabular-nums mt-1">3 Orders</div>
                    <span className="text-[11px] text-[#7A8BA8] mt-1 block">PO#4401, PO#4409, PO#4412</span>
                  </div>

                  <div className="p-4 bg-[#16223A] border border-[#EF4444]/40 rounded-xl">
                    <span className="text-xs text-[#7A8BA8] block">Net Material Shortfall</span>
                    <div className="text-3xl font-bold text-[#EF4444] tabular-nums mt-1">4.2 tonnes</div>
                    <span className="text-[11px] text-[#7A8BA8] mt-1 block">Required to fulfill 30-day production</span>
                  </div>
                </div>

                {/* Calculation Trace Formula Display */}
                <div className="p-3.5 bg-[#0B1220] rounded-lg border border-[#24324D] text-xs space-y-1.5 font-mono">
                  <div className="text-[#60A5FA] font-sans font-semibold">Calculation Trace (Deterministic Python Service):</div>
                  <div className="text-[#9FB0C9]">usable_stock = 5,000kg (on_hand) - 500kg (reserved) - 200kg (blocked) = 4,300 kg</div>
                  <div className="text-[#9FB0C9]">projected_balance = 4,300kg + 800kg (inbound Day 3) - 3,200kg (consumption) = 1,900 kg</div>
                  <div className="text-[#EF4444]">first_breach_date = Day 9 (Stock &lt; 1,000 kg safety stock threshold)</div>
                </div>

                <p className="text-[11px] text-[#7A8BA8] italic">
                  * All figures and calculations are illustrative synthetic demo data.
                </p>
              </div>
            )}

            {/* STEP 4: OPTIONS COMPARED */}
            {currentStep === 4 && (
              <div className="space-y-4">
                <span className="text-xs uppercase font-mono text-[#60A5FA] block">
                  Candidate Pathways Evaluated by Multi-Objective Engine:
                </span>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Option 1 */}
                  <div className="p-4 bg-[#16223A] border-2 border-[#22C55E] rounded-xl flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] uppercase font-mono text-[#22C55E] font-bold">Top Ranked Option</span>
                        <span className="text-[10px] bg-[#22C55E]/20 text-[#22C55E] px-2 py-0.5 rounded-full font-semibold">Low Risk</span>
                      </div>
                      <h5 className="text-sm font-bold text-[#E6EDF7]">
                        Purchase 4.2t from Supplier Z (Apex Polymers)
                      </h5>
                      <div className="space-y-1.5 mt-3 text-xs text-[#9FB0C9]">
                        <div>Cost: <strong className="text-[#E6EDF7]">₹5,96,400</strong> (₹142/kg)</div>
                        <div>Delivery: <strong className="text-[#60A5FA]">4 Days</strong> (In stock)</div>
                        <div>Impact: <strong className="text-[#22C55E]">0 Downtime on Line 2</strong></div>
                      </div>
                    </div>
                    <span className="text-[11px] text-[#22C55E] mt-3 pt-2 border-t border-[#24324D] block font-medium">
                      ✓ Respects ₹15L working capital reserve
                    </span>
                  </div>

                  {/* Option 2 */}
                  <div className="p-4 bg-[#16223A] border border-[#24324D] rounded-xl flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] uppercase font-mono text-[#7A8BA8]">Alternative 2</span>
                        <span className="text-[10px] bg-[#F59E0B]/20 text-[#F59E0B] px-2 py-0.5 rounded-full font-semibold">Medium Risk</span>
                      </div>
                      <h5 className="text-sm font-bold text-[#E6EDF7]">
                        Advance Order with Existing Supplier Y
                      </h5>
                      <div className="space-y-1.5 mt-3 text-xs text-[#9FB0C9]">
                        <div>Cost: <strong className="text-[#E6EDF7]">₹5,71,200</strong> (₹136/kg)</div>
                        <div>Delivery: <strong className="text-[#F59E0B]">8 Days</strong> (Borderline)</div>
                        <div>Impact: <strong className="text-[#F59E0B]">High vulnerability to storm delay</strong></div>
                      </div>
                    </div>
                    <span className="text-[11px] text-[#F59E0B] mt-3 pt-2 border-t border-[#24324D] block font-medium">
                      ⚠ Narrow 0.8-day buffer
                    </span>
                  </div>

                  {/* Option 3 */}
                  <div className="p-4 bg-[#16223A] border border-[#24324D] rounded-xl flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] uppercase font-mono text-[#7A8BA8]">Alternative 3</span>
                        <span className="text-[10px] bg-[#EF4444]/20 text-[#EF4444] px-2 py-0.5 rounded-full font-semibold">High Risk</span>
                      </div>
                      <h5 className="text-sm font-bold text-[#E6EDF7]">
                        Reschedule Line 2 to Polypropylene Liners
                      </h5>
                      <div className="space-y-1.5 mt-3 text-xs text-[#9FB0C9]">
                        <div>Cost: <strong className="text-[#EF4444]">₹1,20,000</strong> retooling</div>
                        <div>Delivery: <strong className="text-[#EF4444]">12-day delay</strong> for Tata</div>
                        <div>Impact: <strong className="text-[#EF4444]">Breaches customer SLA terms</strong></div>
                      </div>
                    </div>
                    <span className="text-[11px] text-[#EF4444] mt-3 pt-2 border-t border-[#24324D] block font-medium">
                      ✕ Customer relationship penalty
                    </span>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Stepper Navigation Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 mt-8 pt-6 border-t border-[#24324D]">
            <div className="flex items-center gap-2">
              <button
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-btn text-xs font-medium bg-[#16223A] hover:bg-[#24324D] border border-[#24324D] text-[#E6EDF7] transition-colors focus-ring"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay Scenario</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {currentStep < 4 ? (
                <button
                  onClick={() => setCurrentStep(prev => prev + 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-btn text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-all focus-ring"
                >
                  <span>Proceed to Step 0{currentStep + 1}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <Button variant="primary" icon="arrow" onClick={onLaunchDemo} className="text-xs">
                  Launch Interactive Demo
                </Button>
              )}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
