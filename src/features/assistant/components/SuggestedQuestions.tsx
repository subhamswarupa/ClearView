import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface SuggestedQuestionsProps {
  questions: string[];
  onSelect: (question: string) => void;
  title?: string;
  disabled?: boolean;
}

export const SuggestedQuestions: React.FC<SuggestedQuestionsProps> = ({
  questions,
  onSelect,
  title = 'Suggested questions',
  disabled = false,
}) => {
  if (!questions.length) return null;

  return (
    <div className="space-y-1.5">
      <span className="text-[10px] font-mono uppercase tracking-wider text-[#685C54]">
        {title}
      </span>
      <div className="flex flex-wrap gap-1.5">
        {questions.map((question) => (
          <button
            key={question}
            type="button"
            onClick={() => onSelect(question)}
            disabled={disabled}
            className="group inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#FFFFFF] border border-[#DFD5C6] text-[11px] text-[#685C54] hover:text-[#110300] hover:border-[#611609]/50 hover:bg-[#1B2A45] transition-colors focus-ring disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="text-left">{question}</span>
            <ArrowUpRight className="w-3 h-3 text-[#685C54] group-hover:text-[#611609] shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
};
