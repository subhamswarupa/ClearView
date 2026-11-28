import React from 'react';
import { Sparkles } from 'lucide-react';

interface AssistantFabProps {
  isOpen: boolean;
  onOpen: () => void;
}

/**
 * Compact floating entry point for the ClearView Assistant.
 * Sits in the bottom-right corner of the workspace and hides while the
 * drawer is open, so only one assistant surface is visible at a time.
 */
export const AssistantFab: React.FC<AssistantFabProps> = ({ isOpen, onOpen }) => {
  return (
    <div
      className={`fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-[60] transition-all duration-200 ${
        isOpen ? 'opacity-0 translate-y-2 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label="Open ClearView Assistant"
        aria-expanded={isOpen}
        title="Open ClearView Assistant"
        className="group relative w-11 h-11 rounded-full flex items-center justify-center bg-[#FFFFFF] border border-[#DFD5C6] text-[#611609] shadow-lg shadow-black/40 hover:border-[#611609]/60 hover:bg-[#ECE2D2] hover:text-[#611609] transition-colors focus-ring"
      >
        <Sparkles className="w-5 h-5" />
        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#1E5E3A] border-2 border-[#FFFFFF]" />

        {/* Tooltip */}
        <span
          role="tooltip"
          className="pointer-events-none absolute right-full mr-2.5 whitespace-nowrap rounded-btn bg-[#ECE2D2] border border-[#DFD5C6] px-2.5 py-1 text-[11px] font-medium text-[#110300] opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150"
        >
          Open ClearView Assistant
        </span>
      </button>
    </div>
  );
};
