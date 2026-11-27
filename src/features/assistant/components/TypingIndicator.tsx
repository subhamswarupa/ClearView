import React from 'react';
import { Sparkles } from 'lucide-react';

export const TypingIndicator: React.FC = () => (
  <div className="flex gap-2.5 justify-start" aria-live="polite" aria-label="ClearView Assistant is typing">
    <div className="w-8 h-8 rounded-lg bg-[#8B5CF6]/15 border border-[#8B5CF6]/40 flex items-center justify-center shrink-0">
      <Sparkles className="w-4 h-4 text-[#A78BFA]" />
    </div>
    <div className="bg-[#16223A] border border-[#24324D] rounded-2xl rounded-tl-md px-4 py-3">
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            className="w-1.5 h-1.5 rounded-full bg-[#8B8FA8] animate-bounce"
            style={{ animationDelay: `${index * 120}ms` }}
          />
        ))}
        <span className="ml-1 text-[10px] text-[#7A8BA8] font-mono">ClearView Assistant is thinking…</span>
      </div>
    </div>
  </div>
);
