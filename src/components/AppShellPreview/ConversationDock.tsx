import React, { useState } from 'react';
import { Paperclip, Mic, MicOff, Send, Sparkles, CheckCircle2 } from 'lucide-react';

interface ConversationDockProps {
  onSendMessage?: (msg: string) => void;
  contextModule?: string;
}

export const ConversationDock: React.FC<ConversationDockProps> = ({
  onSendMessage,
  contextModule = 'Line 2 Extrusion · Raw Material A (Grade HD-500)'
}) => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [lastAgentReply, setLastAgentReply] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    if (onSendMessage) {
      onSendMessage(input);
    }

    setLastAgentReply(`ClearView AI: Evaluated "${input}". Local twin confirms 9 days of cover. Deterministic engine recommends Supplier Z alternative quote.`);
    setInput('');
  };

  const toggleMic = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }
    setIsListening(true);
    setTimeout(() => {
      setInput('What is the current material shortfall on Line 2?');
      setIsListening(false);
    }, 1500);
  };

  return (
    <div className="bg-[#111A2E] border-t border-[#24324D] p-3 sm:px-6 sm:py-3.5 select-none relative shadow-lg">
      
      {/* Context Module Indicator & Agent Response Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#24324D]/60 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#8B5CF6] animate-pulse" />
          <span className="text-[#7A8BA8]">Active Business Context:</span>
          <span className="text-[#E6EDF7] font-semibold bg-[#16223A] px-2 py-0.5 rounded border border-[#24324D]">
            {contextModule}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-[#A78BFA]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Bilingual Whisper/Piper Ready</span>
        </div>
      </div>

      {lastAgentReply && (
        <div className="mb-2 p-2.5 rounded-lg bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-xs text-[#E6EDF7] flex items-center justify-between animate-fadeIn">
          <span>{lastAgentReply}</span>
          <button
            onClick={() => setLastAgentReply(null)}
            className="text-[10px] text-[#7A8BA8] hover:text-white ml-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Persistent AI Input Form */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <button
          type="button"
          className="p-2.5 rounded-btn bg-[#16223A] hover:bg-[#24324D] border border-[#24324D] text-[#7A8BA8] hover:text-[#E6EDF7] transition-colors focus-ring"
          title="Attach CSV / Excel business file"
          onClick={() => alert('File Ingestion: Attach CSV/XLSX for mapping & validation into Business Twin.')}
        >
          <Paperclip className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={toggleMic}
          className={`p-2.5 rounded-btn border transition-all focus-ring ${
            isListening
              ? 'bg-[#EF4444] text-white border-[#EF4444] animate-pulse'
              : 'bg-[#8B5CF6]/15 hover:bg-[#8B5CF6]/25 border-[#8B5CF6]/40 text-[#A78BFA]'
          }`}
          title="Push to talk (Speech to text)"
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <div className="relative flex-1">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask ClearView about your suppliers, stock or orders..."
            className="w-full bg-[#16223A] border border-[#24324D] rounded-btn px-4 py-2.5 text-xs sm:text-sm text-[#E6EDF7] placeholder-[#7A8BA8] focus-ring focus:border-[#8B5CF6]"
          />
        </div>

        <button
          type="submit"
          className="h-10 px-4 rounded-btn bg-[#2563EB] hover:bg-[#1D4ED8] text-white flex items-center gap-1.5 text-xs font-semibold shrink-0 focus-ring"
        >
          <span>Ask</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
