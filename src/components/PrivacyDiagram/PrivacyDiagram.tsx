import React, { useState } from 'react';
import { Shield, ShieldCheck, Lock, Download, AlertTriangle, ArrowRight, CheckCircle2, XCircle, Info } from 'lucide-react';
import { Button } from '../common/Button';

interface PrivacyDiagramProps {
  onLearnMore?: () => void;
}

export const PrivacyDiagram: React.FC<PrivacyDiagramProps> = ({ onLearnMore }) => {
  const [showOutboundPreview, setShowOutboundPreview] = useState(true);

  const localItems = [
    { title: 'Supplier Identity', desc: 'Vendor names, contact details, contract rates' },
    { title: 'Exact Inventory', desc: 'On-hand, reserved, scrap percentages, bin balances' },
    { title: 'Customer Records', desc: 'Client names, dispatch schedules, commercial values' },
    { title: 'Production Records', desc: 'Machine yields, shift downtime, batch run-rates' },
    { title: 'Financial Information', desc: 'Cash reserves, margins, banking & payment terms' },
    { title: 'Business Digital Twin', desc: 'Proprietary graph structure linking all assets' },
    { title: 'Owner Decisions', desc: 'Accepted trade-offs, preference memory & notes' }
  ];

  const cloudItems = [
    { title: 'Public External Events', desc: 'Refinery maintenance circulars & turnaround bulletins' },
    { title: 'Market Intelligence', desc: 'Commodity price indices (ICIS, FCAInfoweb)' },
    { title: 'Industry Information', desc: 'Trade associations & general petrochemical news' },
    { title: 'Shared Intelligence Feed', desc: 'Standardized event broadcasts downloaded by all nodes' },
    { title: 'Weather & Policy Updates', desc: 'IMD regional meteorological warnings & PIB notifications' }
  ];

  return (
    <section id="privacy" className="py-16 md:py-24 border-t border-[#DFD5C6] bg-[#F6F0E9] relative scroll-mt-20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-pill bg-[#FFFFFF] border border-[#DFD5C6] text-xs font-semibold text-[#1E5E3A]">
            <ShieldCheck className="w-4 h-4 text-[#1E5E3A]" />
            <span>Local-First Broadcast-and-Match Architecture</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#110300] mt-3 tracking-tight">
            Your business data stays with you.
          </h2>
          <p className="text-sm sm:text-base text-[#685C54] mt-3 leading-relaxed">
            ClearView is designed around a privacy-conscious local-first architecture that keeps sensitive business information under the business owner's control.
          </p>
        </div>

        {/* Two-Zone Architecture Visualization */}
        <div className="bg-[#ECE2D2] rounded-card border border-[#DFD5C6] p-6 sm:p-8 shadow-2xl relative">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            
            {/* LEFT ZONE: LOCAL ENVIRONMENT (Protected Perimeter) */}
            <div className="lg:col-span-6 bg-[#F6F0E9] rounded-xl border-2 border-[#1E5E3A]/50 p-5 sm:p-6 flex flex-col justify-between relative">
              <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-pill bg-[#1E5E3A]/15 border border-[#1E5E3A]/30 text-xs font-semibold text-[#1E5E3A]">
                <Lock className="w-3.5 h-3.5" />
                <span>Protected Local Perimeter</span>
              </div>

              <div>
                <span className="text-[11px] uppercase font-mono tracking-wider text-[#1E5E3A] font-bold block mb-1">
                  Local Environment (Customer Premise)
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#110300]">
                  Confidential Business Context
                </h3>
                <p className="text-xs text-[#685C54] mt-1 mb-4">
                  Stored in local PostgreSQL instance. Never uploaded to cloud feed servers.
                </p>

                <div className="space-y-2">
                  {localItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-[#FFFFFF] border border-[#DFD5C6] flex items-start gap-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#1E5E3A] shrink-0 mt-0.5" />
                      <div>
                        <span className="text-xs font-semibold text-[#110300] block">{item.title}</span>
                        <span className="text-[11px] text-[#685C54]">{item.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-[#DFD5C6] text-xs text-[#1E5E3A] font-medium flex items-center justify-between">
                <span>Matching Engine runs locally</span>
                <span className="font-mono text-[10px]">127.0.0.1:8000</span>
              </div>
            </div>

            {/* CONNECTING FLOW / BOUNDARY (Center Data Direction) */}
            <div className="lg:col-span-12 my-2 py-4 px-5 bg-[#FFFFFF] rounded-xl border border-[#DFD5C6] flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-xs sm:text-sm text-[#110300]">
                <div className="w-8 h-8 rounded-full bg-[#611609]/20 border border-[#611609]/40 flex items-center justify-center text-[#611609]">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <strong className="text-[#611609] block">Inbound Broadcast Only:</strong>
                  <span>Shared intelligence feed is downloaded into the local environment.</span>
                </div>
              </div>

              <div className="bg-[#F6F0E9] border border-[#1E5E3A]/40 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#1E5E3A] text-center">
                No business-specific queries leave your environment by default.
              </div>
            </div>

            {/* RIGHT ZONE: CLOUD INTELLIGENCE (Public Knowledge) */}
            <div className="lg:col-span-6 bg-[#F6F0E9] rounded-xl border border-[#DFD5C6] p-5 sm:p-6 flex flex-col justify-between relative">
              <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-pill bg-[#611609]/15 border border-[#611609]/30 text-xs font-semibold text-[#611609]">
                <Download className="w-3.5 h-3.5" />
                <span>Public Broadcast Server</span>
              </div>

              <div>
                <span className="text-[11px] uppercase font-mono tracking-wider text-[#611609] font-bold block mb-1">
                  Cloud Intelligence Environment
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#110300]">
                  Public External Corpus
                </h3>
                <p className="text-xs text-[#685C54] mt-1 mb-4">
                  Aggregates verified and unverified external market events without tenant correlation.
                </p>

                <div className="space-y-2">
                  {cloudItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-[#FFFFFF] border border-[#DFD5C6] flex items-start gap-2.5"
                    >
                      <span className="w-2 h-2 rounded-full bg-[#611609] shrink-0 mt-1.5" />
                      <div>
                        <span className="text-xs font-semibold text-[#110300] block">{item.title}</span>
                        <span className="text-[11px] text-[#685C54]">{item.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-[#DFD5C6] text-xs text-[#685C54] flex items-center justify-between">
                <span>Common feed distributed equally to all instances</span>
                <span className="font-mono text-[10px]">feed.clearview.ai</span>
              </div>
            </div>

          </div>

          {/* Outbound Preview Mockup (When user explicitly queries or inspects privacy) */}
          <div className="mt-8 pt-6 border-t border-[#DFD5C6]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#611609]" />
                <h4 className="text-sm font-bold text-[#110300]">
                  Outbound Request Inspector & Privacy Guard
                </h4>
              </div>
              <span className="text-xs font-mono text-[#1E5E3A] bg-[#1E5E3A]/10 border border-[#1E5E3A]/30 px-2 py-0.5 rounded">
                Default State: 0 Outbound Queries Pending
              </span>
            </div>

            <div className="bg-[#F6F0E9] rounded-xl border border-[#DFD5C6] p-4 text-xs space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="p-2.5 bg-[#FFFFFF] rounded border border-[#DFD5C6]">
                  <span className="text-[#685C54] block text-[10px]">Data Requested to Leave:</span>
                  <span className="text-[#110300] font-semibold">None (Operating in Broadcast Mode)</span>
                </div>
                <div className="p-2.5 bg-[#FFFFFF] rounded border border-[#DFD5C6]">
                  <span className="text-[#685C54] block text-[10px]">Purpose:</span>
                  <span className="text-[#685C54]">Inbound feed synchronization</span>
                </div>
                <div className="p-2.5 bg-[#FFFFFF] rounded border border-[#DFD5C6]">
                  <span className="text-[#685C54] block text-[10px]">Cloud Destination:</span>
                  <span className="text-[#611609] font-mono">feed.clearview.ai/v1/snapshot</span>
                </div>
                <div className="p-2.5 bg-[#FFFFFF] rounded border border-[#DFD5C6]">
                  <span className="text-[#685C54] block text-[10px]">Approval Status:</span>
                  <span className="text-[#1E5E3A] font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Enforced by Policy Gateway
                  </span>
                </div>
              </div>

              {/* Excluded Fields Explicit Banner */}
              <div className="p-3 bg-[#FFFFFF] rounded-lg border border-[#1E5E3A]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <span className="text-[#685C54]">
                  <strong className="text-[#1E5E3A]">Excluded by Default:</strong> Supplier names, customer lists, exact inventory quantities, financial balances, and proprietary BOM structures.
                </span>
                <span className="text-[11px] font-mono text-[#685C54] shrink-0">
                  SHA-256 Verified Payload
                </span>
              </div>
            </div>
          </div>

          {/* Honesty Note */}
          <div className="mt-6 p-4 rounded-xl bg-[#FFFFFF]/60 border border-[#A4580C]/30 flex items-start gap-3 text-xs">
            <Info className="w-4 h-4 text-[#A4580C] shrink-0 mt-0.5" />
            <div className="text-[#685C54] space-y-1">
              <strong className="text-[#110300] block">Honesty Note & Architectural Disclosure:</strong>
              <p>
                This hackathon demonstration runs locally on your machine with segregated processes to prove the architectural boundary. Production hardening, customer-managed hardware gateways, and zero-knowledge verification are on our development roadmap. We never claim complete immunity or enterprise isolation from a single-machine prototype.
              </p>
            </div>
          </div>

          <div className="mt-5 text-right">
            <Button variant="tertiary" onClick={onLearnMore} className="text-xs">
              See how privacy works →
            </Button>
          </div>

        </div>

      </div>
    </section>
  );
};
