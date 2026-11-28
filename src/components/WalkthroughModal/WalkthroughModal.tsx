import React, { useState } from 'react';
import { X, PlayCircle, Sparkles } from 'lucide-react';
import { Button } from '../common/Button';

interface WalkthroughModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunchDemo: () => void;
}

export const WalkthroughModal: React.FC<WalkthroughModalProps> = ({
  isOpen,
  onClose,
  onLaunchDemo
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  if (!isOpen) return null;

  const slides = [
    {
      title: '1. The Operational Reality',
      subtitle: 'Why existing software leaves manufacturing leaders blind',
      text: 'Small and medium manufacturing enterprises manage inventory in spreadsheets, track supplier updates over messages, and discover stockouts only after production lines halt. ClearView unifies these scattered records into one living decision model.',
      highlight: 'Unified intelligence across inventory, suppliers, production, and finance.'
    },
    {
      title: '2. Living Business Digital Twin',
      subtitle: 'Connecting Suppliers → Materials → Lines → Orders',
      text: 'ClearView parses standard spreadsheets into a deterministic relational dependency graph. It calculates net usable stock (on-hand minus reserved and blocked inventory) and links every material batch to customer delivery commitments.',
      highlight: 'Every fact maintains strict provenance, timestamp, and audit trail.'
    },
    {
      title: '3. Local-First Privacy Architecture',
      subtitle: 'Broadcast-and-Match external intelligence',
      text: 'ClearView downloads a broad external feed of market, weather, and policy developments. All matching against your private supplier names, exact inventory, and customer orders happens locally.',
      highlight: 'Broad external awareness with local data sovereignty.'
    },
    {
      title: '4. Deterministic Impact & Auditable Recommendations',
      subtitle: 'AI interprets; deterministic code calculates',
      text: 'When a disruption is detected, ClearView computes days of cover, stockout dates, and orders at risk. It compares feasible options against cash reserves, lead times, and quality standards with full evidence disclosure.',
      highlight: 'Human operators retain 100% approval authority before any action.'
    }
  ];

  const slide = slides[currentSlide];

  return (
    <div className="fixed inset-0 z-50 bg-[#F6F0E9]/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#110300] border border-[#ECE2D2] rounded-card max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-btn text-[#8C7F76] hover:text-[#110300] hover:bg-[#ECE2D2]/50 transition-colors focus-ring"
          aria-label="Close walkthrough"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <PlayCircle className="w-4 h-4 text-[#611609]" />
          <span className="text-xs uppercase font-mono tracking-wider text-[#611609]">
            ClearView Walkthrough · 0{currentSlide + 1} / 0{slides.length}
          </span>
        </div>

        <h3 className="text-xl sm:text-2xl font-bold text-[#110300] mt-1">
          {slide.title}
        </h3>
        <p className="text-xs text-[#8C7F76] mt-0.5 font-medium">
          {slide.subtitle}
        </p>

        <div className="my-6 p-5 rounded-lg bg-[#F6F0E9] border border-[#ECE2D2] space-y-3">
          <p className="text-sm text-[#8C7F76] leading-relaxed">
            {slide.text}
          </p>
          <div className="p-3 rounded-btn bg-[#ECE2D2]/40 border border-[#611609]/30 flex items-center gap-2 text-xs text-[#611609] font-medium">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{slide.highlight}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-[#ECE2D2]">
          <div className="flex gap-1.5">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentSlide(i)}
                className={`h-1.5 rounded-full transition-all ${
                  currentSlide === i ? 'w-6 bg-[#611609]' : 'w-2 bg-[#ECE2D2] hover:bg-[#611609]'
                }`}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {currentSlide < slides.length - 1 ? (
              <Button
                variant="secondary"
                onClick={() => setCurrentSlide(prev => prev + 1)}
                className="text-xs py-2 min-h-[38px]"
              >
                Next →
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={() => {
                  onClose();
                  onLaunchDemo();
                }}
                className="text-xs py-2 min-h-[38px]"
              >
                Start Demo Now
              </Button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
