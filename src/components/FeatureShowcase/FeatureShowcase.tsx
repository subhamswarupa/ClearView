import React from 'react';
import { ArrowRight, Sparkles, Layers, ShieldCheck, Database, Mic, Calculator } from 'lucide-react';
import { DigitalTwinGraph } from './DigitalTwinGraph';
import { IntelligenceFeed } from './IntelligenceFeed';
import { ForecastingChart } from './ForecastingChart';
import { VoiceAssistantDemo } from './VoiceAssistantDemo';
import { AuditableRecommendation } from './AuditableRecommendation';
import { Button } from '../common/Button';

interface FeatureShowcaseProps {
  onLaunchDemo: () => void;
  onExploreDigitalTwin: () => void;
}

export const FeatureShowcase: React.FC<FeatureShowcaseProps> = ({ onLaunchDemo, onExploreDigitalTwin }) => {
  return (
    <div className="space-y-24 py-12">
      
      {/* FEATURE A: BUSINESS DIGITAL TWIN */}
      <section id="digital-twin" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Content Left */}
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-[#FFFFFF] border border-[#DFD5C6] text-xs font-semibold text-[#611609]">
              <Layers className="w-3.5 h-3.5" />
              <span>Feature 01 · Business Digital Twin</span>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#110300] tracking-tight leading-tight">
              Your entire business. One connected view.
            </h2>

            <p className="text-base text-[#685C54] leading-relaxed">
              ClearView creates a structured representation of your business, connecting suppliers, raw materials, products, inventory, production, and customer orders.
            </p>

            <ul className="space-y-2.5 pt-2 text-sm text-[#110300]">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#611609]" />
                <span>Deterministic graph traversal linking supplier risks to customer order lines.</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#611609]" />
                <span>Tracks BOM consumption rates, yield scrap allowances, and stock states.</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#611609]" />
                <span>Retains complete provenance from imported CSV/Excel files.</span>
              </li>
            </ul>

            <div className="pt-3">
              <Button
                variant="tertiary"
                onClick={onExploreDigitalTwin}
                className="text-sm font-semibold"
              >
                Explore the Digital Twin →
              </Button>
            </div>
          </div>

          {/* Interactive UI Mockup Right */}
          <div className="lg:col-span-7">
            <DigitalTwinGraph onExploreClick={onExploreDigitalTwin} />
          </div>

        </div>
      </section>

      {/* FEATURE B: EXTERNAL INTELLIGENCE FEED */}
      <section id="intelligence" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Interactive UI Mockup Left */}
          <div className="lg:col-span-7 order-2 lg:order-1">
            <IntelligenceFeed />
          </div>

          {/* Content Right */}
          <div className="lg:col-span-5 space-y-4 order-1 lg:order-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-[#FFFFFF] border border-[#DFD5C6] text-xs font-semibold text-[#1E5E3A]">
              <Database className="w-3.5 h-3.5" />
              <span>Feature 02 · External Awareness</span>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#110300] tracking-tight leading-tight">
              Know what is happening outside your business.
            </h2>

            <p className="text-base text-[#685C54] leading-relaxed">
              ClearView monitors relevant external developments and identifies information that may affect your business.
            </p>

            <div className="space-y-3 pt-2 text-xs text-[#685C54]">
              <div className="p-3 rounded-lg bg-[#ECE2D2] border border-[#DFD5C6]">
                <strong className="text-[#110300] block text-xs mb-1">Broad Broadcast Stream</strong>
                Collects petrochemical bulletins, IMD severe weather, and PIB government gazettes on a common, non-personalized feed.
              </div>
              <div className="p-3 rounded-lg bg-[#ECE2D2] border border-[#DFD5C6]">
                <strong className="text-[#110300] block text-xs mb-1">Rigorous Evidence States</strong>
                Every item is categorized as <span className="text-[#1E5E3A] font-medium">Verified</span>, <span className="text-[#A4580C] font-medium">Unverified</span>, or <span className="text-[#8F1D14] font-medium">Contradicted</span> to prevent panic buying on false rumors.
              </div>
            </div>

            <div className="pt-2">
              <Button variant="secondary" onClick={onLaunchDemo} className="text-xs">
                View Live Intelligence Stream
              </Button>
            </div>
          </div>

        </div>
      </section>

      {/* FEATURE C: IMPACT AND FORECASTING */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Content Left */}
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-[#FFFFFF] border border-[#DFD5C6] text-xs font-semibold text-[#611609]">
              <Calculator className="w-3.5 h-3.5" />
              <span>Feature 03 · Demand & Stock Forecasting</span>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#110300] tracking-tight leading-tight">
              Predict tomorrow's requirements before they become problems.
            </h2>

            <p className="text-base text-[#685C54] leading-relaxed">
              Use historical consumption, production schedules, available inventory, and supplier lead times to estimate future material requirements.
            </p>

            <ul className="space-y-2 pt-2 text-sm text-[#110300]">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#611609]" />
                <span>Deterministic days-of-cover projections prevent silent safety-buffer breaches.</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1E5E3A]" />
                <span>Accounts for confirmed inbound logistics and vendor replenishment lead-times.</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8F1D14]" />
                <span>Flags exact financial exposure for each exposed customer delivery contract.</span>
              </li>
            </ul>

            <div className="pt-2">
              <Button variant="secondary" onClick={onLaunchDemo} className="text-xs">
                Run What-If Forecast
              </Button>
            </div>
          </div>

          {/* Interactive UI Mockup Right */}
          <div className="lg:col-span-7">
            <ForecastingChart />
          </div>

        </div>
      </section>

      {/* FEATURE D: BILINGUAL VOICE ASSISTANT */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Interactive UI Mockup Left */}
          <div className="lg:col-span-7 order-2 lg:order-1">
            <VoiceAssistantDemo />
          </div>

          {/* Content Right */}
          <div className="lg:col-span-5 space-y-4 order-1 lg:order-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-[#611609]/15 border border-[#611609]/40 text-xs font-semibold text-[#611609]">
              <Mic className="w-3.5 h-3.5" />
              <span>Feature 04 · Bilingual Voice Assistant</span>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#110300] tracking-tight leading-tight">
              Your business intelligence assistant speaks your language.
            </h2>

            <p className="text-base text-[#685C54] leading-relaxed">
              Ask questions in English or Hindi, retrieve business information, and receive understandable recommendations through voice or text.
            </p>

            <div className="space-y-3 pt-2 text-xs text-[#685C54]">
              <div className="p-3 rounded-lg bg-[#ECE2D2] border border-[#DFD5C6]">
                <strong className="text-[#110300] block text-xs mb-1">Whisper STT & Piper TTS Pipeline</strong>
                Push-to-talk voice interface with transcript confirmation before executing consequential business queries.
              </div>
              <div className="p-3 rounded-lg bg-[#ECE2D2] border border-[#DFD5C6]">
                <strong className="text-[#611609] block text-xs mb-1">Strict Domain Grounding</strong>
                The conversational layer never hallucinates numbers; it queries validated domain services and translates answers into plain speech.
              </div>
            </div>

            <div className="pt-2">
              <Button variant="ai" icon="sparkles" onClick={onLaunchDemo} className="text-xs">
                Test Voice Queries Live
              </Button>
            </div>
          </div>

        </div>
      </section>

      {/* FEATURE E: AUDITABLE RECOMMENDATIONS */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Content Left */}
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-[#FFFFFF] border border-[#DFD5C6] text-xs font-semibold text-[#611609]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#1E5E3A]" />
              <span>Feature 05 · Transparent Decisions</span>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#110300] tracking-tight leading-tight">
              Every recommendation comes with a reason.
            </h2>

            <p className="text-base text-[#685C54] leading-relaxed">
              ClearView evaluates business data, external evidence, operational constraints, and financial implications before presenting recommendations.
            </p>

            <div className="grid grid-cols-2 gap-2.5 pt-2 text-xs text-[#110300]">
              <div className="p-2.5 bg-[#ECE2D2] border border-[#DFD5C6] rounded">
                <span className="text-[#611609] font-bold block">1. Evidence</span>
                Cites source documents and internal ledger records.
              </div>
              <div className="p-2.5 bg-[#ECE2D2] border border-[#DFD5C6] rounded">
                <span className="text-[#8F1D14] font-bold block">2. Impact</span>
                Quantified downtime, affected orders & cost delta.
              </div>
              <div className="p-2.5 bg-[#ECE2D2] border border-[#DFD5C6] rounded">
                <span className="text-[#1E5E3A] font-bold block">3. Options</span>
                Ranks multiple feasible vendor or schedule choices.
              </div>
              <div className="p-2.5 bg-[#ECE2D2] border border-[#DFD5C6] rounded">
                <span className="text-[#A4580C] font-bold block">4. Assumptions</span>
                Explicitly states lead-times and testing limits.
              </div>
            </div>

            <p className="text-xs text-[#685C54] pt-1">
              Actions supported: <strong className="text-[#110300]">Accept, Modify, Defer, Reject</strong> with automated preference memory.
            </p>
          </div>

          {/* Interactive UI Mockup Right */}
          <div className="lg:col-span-7">
            <AuditableRecommendation />
          </div>

        </div>
      </section>

    </div>
  );
};
