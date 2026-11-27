import React, { useState } from 'react';
import { Send } from 'lucide-react';

interface ChatComposerProps {
  onSubmit: (text: string) => void;
  placeholder?: string;
  disabled?: boolean;
  hint?: string;
}

export const ChatComposer: React.FC<ChatComposerProps> = ({
  onSubmit,
  placeholder = 'Ask about suppliers, materials, inventory or production risk…',
  disabled = false,
  hint,
}) => {
  const [value, setValue] = useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const text = value.trim();
    if (!text || disabled) return;
    onSubmit(text);
    setValue('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-1.5">
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          aria-label="Message ClearView Assistant"
          className="flex-1 min-w-0 bg-[#16223A] border border-[#24324D] rounded-btn px-3.5 py-2.5 text-xs sm:text-sm text-[#E6EDF7] placeholder-[#7A8BA8] focus-ring focus:border-[#60A5FA] disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={disabled || !value.trim()}
          className="h-10 px-3.5 rounded-btn bg-[#2563EB] hover:bg-[#1D4ED8] text-white flex items-center gap-1.5 text-xs font-semibold shrink-0 transition-colors focus-ring disabled:bg-[#24324D] disabled:text-[#7A8BA8] disabled:cursor-not-allowed"
          aria-label="Send message"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </div>
      <p className="text-[10px] text-[#526870]">
        {hint ?? 'Press Enter to send · ClearView Assistant prototype answers are simulated demo data'}
      </p>
    </form>
  );
};
