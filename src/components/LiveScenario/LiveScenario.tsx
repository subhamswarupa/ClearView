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
    <section id="live-scenario" className="py-16 md:py-24 border-t border-[#DFD5C6] bg-[#F6F0E9] relative scroll-mt-20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs uppercase tracking-wider font-semibold text-[#611609] bg-[#FFFFFF] px-3 py-1 rounded-pill border border-[#DFD5C6]">
            Interactive Scenario Simulation
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#110300] mt-3 tracking-tight">
            See a supplier shutdown, from news to decision.
          </h2>
          <p className="text-sm sm:text-base text-[#685C54] mt-3">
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
                    ? 'bg-[#FFFFFF] border-[#611609] shadow-lg ring-1 ring-[#611609]/30'
                    : isCompleted
                    ? 'bg-[#ECE2D2] border-[#1E5E3A]/40 text-[#685C54]'
                    : 'bg-[#ECE2D2] border-[#DFD5C6] text-[#685C54] hover:border-[#611609]/30'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-mono text-[#685C54]">
                    0{s.step} / 04
                  </span>
                  {isCompleted ? (
                    <span className="w-2 h-2 rounded-full bg-[#1E5E3A]" />
                  ) : isCurrent ? (
                    <span className="w-2 h-2 rounded-full bg-[#611609] animate-pulse" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-[#DFD5C6]" />
                  )}
                </div>
                <h4 className={`text-xs sm:text-sm font-semibold truncate ${isCurrent ? 'text-white' : 'text-[#110300]'}`}>
                  {s.label.split(':')[1]}
                </h4>
              </button>
            );
          })}
        </div>

        {/* Step Visualizer Card */}
        <div className="bg-[#ECE2D2] rounded-card border border-[#DFD5C6] p-6 sm:p-8 relative overflow-hidden shadow-2xl">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#DFD5C6]">
            <div>
              <span className="text-xs font-mono uppercase text-[#611609] tracking-wider">
                {activeStepData.label}
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-[#110300] mt-1">
                {activeStepData.title}
              </h3>
            </div>

            <div className={`self-start sm:self-auto text-xs font-semibold px-3 py-1 rounded-pill border ${
              activeStepData.badgeColor === 'danger'
                ? 'bg-[#8F1D14]/15 text-[#8F1D14] border-[#8F1D14]/30'
                : activeStepData.badgeColor === 'warning'
                ? 'bg-[#A4580C]/15 text-[#A4580C] border-[#A4580C]/30'
                : activeStepData.badgeColor === 'success'
                ? 'bg-[#1E5E3A]/15 text-[#1E5E3A] border-[#1E5E3A]/30'
                : 'bg-[#611609]/15 text-[#611609] border-[#611609]/30'
            }`}>
              {activeStepData.badge}
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#685C54] mt-5 leading-relaxed">
            {activeStepData.description}
          </p>

          {/* STEP SPECIFIC VISUALIZATION DETAILS */}
          <div className="mt-6 pt-6 border-t border-[#DFD5C6]/80">
            
            {/* STEP 1: EVENT PUBLISHED */}
            {currentStep === 1 && (
              <div className="bg-[#FFFFFF] rounded-xl border border-[#DFD5C6] p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#685C54]">External Source Document:</span>
                  <span className="text-[#110300] font-semibold">PetroChem India Market Bulletin #014</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2 border-t border-[#DFD5C6]">
                  <div>
                    <span className="text-[#685C54] block text-[10px]">Publication Date</span>
                    <span className="text-[#110300] font-mono">2026-11-08</span>
                  </div>
                  <div>
                    <span className="text-[#685C54] block text-[10px]">Event Category</span>
                    <span className="text-[#8F1D14] font-semibold">Supplier Disruption</span>
                  </div>
                  <div>
                    <span className="text-[#685C54] block text-[10px]">Verification Status</span>
                    <span className="text-[#A4580C] font-semibold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Unverified (Corroborating)
                    </span>
                  </div>
                  <div>
                    <span className="text-[#685C54] block text-[10px]">Effective Date</span>
                    <span className="text-[#611609] font-mono">May 2027 (Rationing: 9 Days)</span>
                  </div>
                </div>
                <div className="p-3 bg-[#ECE2D2] rounded border border-[#DFD5C6] text-xs text-[#685C54]">
                  <strong className="text-[#110300]">Verification Policy Note:</strong> External reports are never automatically converted into verified facts. ClearView treats this as a scenario trigger and evaluates local business exposure while marking status as unverified.
                </div>
              </div>
            )}

            {/* STEP 2: MATCHED TO BUSINESS */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <span className="text-xs uppercase font-mono text-[#611609] block">
                  Local Relational Dependency Traversal:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="bg-[#FFFFFF] border border-[#8F1D14]/40 p-4 rounded-xl text-center">
                    <Building2 className="w-6 h-6 text-[#8F1D14] mx-auto mb-2" />
                    <span className="text-[10px] text-[#685C54] uppercase font-mono block">Supplier</span>
                    <h5 className="text-sm font-bold text-[#110300]">Supplier Y</h5>
                    <span className="text-xs text-[#8F1D14]">Paradip Facility</span>
                  </div>

                  <div className="bg-[#FFFFFF] border border-[#A4580C]/40 p-4 rounded-xl text-center">
                    <Package className="w-6 h-6 text-[#A4580C] mx-auto mb-2" />
                    <span className="text-[10px] text-[#685C54] uppercase font-mono block">Raw Material</span>
                    <h5 className="text-sm font-bold text-[#110300]">Raw Material A</h5>
                    <span className="text-xs text-[#A4580C]">Grade HD-500</span>
                  </div>

                  <div className="bg-[#FFFFFF] border border-[#611609]/40 p-4 rounded-xl text-center">
                    <Factory className="w-6 h-6 text-[#611609] mx-auto mb-2" />
                    <span className="text-[10px] text-[#685C54] uppercase font-mono block">Manufacturing Line</span>
                    <h5 className="text-sm font-bold text-[#110300]">Line 2 (Extrusion)</h5>
                    <span className="text-xs text-[#611609]">1.2t / day capacity</span>
                  </div>

                  <div className="bg-[#FFFFFF] border border-[#8F1D14]/40 p-4 rounded-xl text-center">
                    <Users className="w-6 h-6 text-[#8F1D14] mx-auto mb-2" />
                    <span className="text-[10px] text-[#685C54] uppercase font-mono block">Customer Orders</span>
                    <h5 className="text-sm font-bold text-[#110300]">3 Orders At Risk</h5>
                    <span className="text-xs text-[#8F1D14]">₹28.5L Contract Val</span>
                  </div>
                </div>

                <div className="p-3 bg-[#FFFFFF] rounded border border-[#DFD5C6] text-xs text-[#1E5E3A] flex items-center justify-between">
                  <span>Privacy Check: Matching was executed 100% inside local business process.</span>
                  <span className="font-mono text-[10px] text-[#685C54]">No private identifiers queried to cloud</span>
                </div>
              </div>
            )}

            {/* STEP 3: IMPACT CALCULATED */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 bg-[#FFFFFF] border border-[#8F1D14]/40 rounded-xl">
                    <span className="text-xs text-[#685C54] block">Current Usable Coverage</span>
                    <div className="text-3xl font-bold text-[#8F1D14] tabular-nums mt-1">9 Days</div>
                    <span className="text-[11px] text-[#685C54] mt-1 block">Exhausts safety buffer (1.0t) by Day 9</span>
                  </div>

                  <div className="p-4 bg-[#FFFFFF] border border-[#A4580C]/40 rounded-xl">
                    <span className="text-xs text-[#685C54] block">Customer Orders At Risk</span>
                    <div className="text-3xl font-bold text-[#A4580C] tabular-nums mt-1">3 Orders</div>
                    <span className="text-[11px] text-[#685C54] mt-1 block">PO#4401, PO#4409, PO#4412</span>
                  </div>

                  <div className="p-4 bg-[#FFFFFF] border border-[#8F1D14]/40 rounded-xl">
                    <span className="text-xs text-[#685C54] block">Net Material Shortfall</span>
                    <div className="text-3xl font-bold text-[#8F1D14] tabular-nums mt-1">4.2 tonnes</div>
                    <span className="text-[11px] text-[#685C54] mt-1 block">Required to fulfill 30-day production</span>
                  </div>
                </div>

                {/* Calculation Trace Formula Display */}
                <div className="p-3.5 bg-[#F6F0E9] rounded-lg border border-[#DFD5C6] text-xs space-y-1.5 font-mono">
                  <div className="text-[#611609] font-sans font-semibold">Calculation Trace (Deterministic Python Service):</div>
                  <div className="text-[#685C54]">usable_stock = 5,000kg (on_hand) - 500kg (reserved) - 200kg (blocked) = 4,300 kg</div>
                  <div className="text-[#685C54]">projected_balance = 4,300kg + 800kg (inbound Day 3) - 3,200kg (consumption) = 1,900 kg</div>
                  <div className="text-[#8F1D14]">first_breach_date = Day 9 (Stock &lt; 1,000 kg safety stock threshold)</div>
                </div>

                <p className="text-[11px] text-[#685C54] italic">
                  * All figures and calculations are illustrative synthetic demo data.
                </p>
              </div>
            )}

            {/* STEP 4: OPTIONS COMPARED */}
            {currentStep === 4 && (
              <div className="space-y-4">
                <span className="text-xs uppercase font-mono text-[#611609] block">
                  Candidate Pathways Evaluated by Multi-Objective Engine:
                </span>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Option 1 */}
                  <div className="p-4 bg-[#FFFFFF] border-2 border-[#1E5E3A] rounded-xl flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] uppercase font-mono text-[#1E5E3A] font-bold">Top Ranked Option</span>
                        <span className="text-[10px] bg-[#1E5E3A]/20 text-[#1E5E3A] px-2 py-0.5 rounded-full font-semibold">Low Risk</span>
                      </div>
                      <h5 className="text-sm font-bold text-[#110300]">
                        Purchase 4.2t from Supplier Z (Apex Polymers)
                      </h5>
                      <div className="space-y-1.5 mt-3 text-xs text-[#685C54]">
                        <div>Cost: <strong className="text-[#110300]">₹5,96,400</strong> (₹142/kg)</div>
                        <div>Delivery: <strong className="text-[#611609]">4 Days</strong> (In stock)</div>
                        <div>Impact: <strong className="text-[#1E5E3A]">0 Downtime on Line 2</strong></div>
                      </div>
                    </div>
                    <span className="text-[11px] text-[#1E5E3A] mt-3 pt-2 border-t border-[#DFD5C6] block font-medium">
                      ✓ Respects ₹15L working capital reserve
                    </span>
                  </div>

                  {/* Option 2 */}
                  <div className="p-4 bg-[#FFFFFF] border border-[#DFD5C6] rounded-xl flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] uppercase font-mono text-[#685C54]">Alternative 2</span>
                        <span className="text-[10px] bg-[#A4580C]/20 text-[#A4580C] px-2 py-0.5 rounded-full font-semibold">Medium Risk</span>
                      </div>
                      <h5 className="text-sm font-bold text-[#110300]">
                        Advance Order with Existing Supplier Y
                      </h5>
                      <div className="space-y-1.5 mt-3 text-xs text-[#685C54]">
                        <div>Cost: <strong className="text-[#110300]">₹5,71,200</strong> (₹136/kg)</div>
                        <div>Delivery: <strong className="text-[#A4580C]">8 Days</strong> (Borderline)</div>
                        <div>Impact: <strong className="text-[#A4580C]">High vulnerability to storm delay</strong></div>
                      </div>
                    </div>
                    <span className="text-[11px] text-[#A4580C] mt-3 pt-2 border-t border-[#DFD5C6] block font-medium">
                      ⚠ Narrow 0.8-day buffer
                    </span>
                  </div>

                  {/* Option 3 */}
                  <div className="p-4 bg-[#FFFFFF] border border-[#DFD5C6] rounded-xl flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] uppercase font-mono text-[#685C54]">Alternative 3</span>
                        <span className="text-[10px] bg-[#8F1D14]/20 text-[#8F1D14] px-2 py-0.5 rounded-full font-semibold">High Risk</span>
                      </div>
                      <h5 className="text-sm font-bold text-[#110300]">
                        Reschedule Line 2 to Polypropylene Liners
                      </h5>
                      <div className="space-y-1.5 mt-3 text-xs text-[#685C54]">
                        <div>Cost: <strong className="text-[#8F1D14]">₹1,20,000</strong> retooling</div>
                        <div>Delivery: <strong className="text-[#8F1D14]">12-day delay</strong> for Tata</div>
                        <div>Impact: <strong className="text-[#8F1D14]">Breaches customer SLA terms</strong></div>
                      </div>
                    </div>
                    <span className="text-[11px] text-[#8F1D14] mt-3 pt-2 border-t border-[#DFD5C6] block font-medium">
                      ✕ Customer relationship penalty
                    </span>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Stepper Navigation Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 mt-8 pt-6 border-t border-[#DFD5C6]">
            <div className="flex items-center gap-2">
              <button
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-btn text-xs font-medium bg-[#FFFFFF] hover:bg-[#DFD5C6] border border-[#DFD5C6] text-[#110300] transition-colors focus-ring"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay Scenario</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {currentStep < 4 ? (
                <button
                  onClick={() => setCurrentStep(prev => prev + 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-btn text-xs font-semibold bg-[#611609] hover:bg-[#7D1E0C] text-white transition-all focus-ring"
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
