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
      <span className="text-[10px] font-mono uppercase tracking-wider text-[#7A8BA8]">
        {title}
      </span>
      <div className="flex flex-wrap gap-1.5">
        {questions.map((question) => (
          <button
            key={question}
            type="button"
            onClick={() => onSelect(question)}
            disabled={disabled}
            className="group inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#16223A] border border-[#24324D] text-[11px] text-[#9FB0C9] hover:text-[#E6EDF7] hover:border-[#60A5FA]/50 hover:bg-[#1B2A45] transition-colors focus-ring disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="text-left">{question}</span>
            <ArrowUpRight className="w-3 h-3 text-[#7A8BA8] group-hover:text-[#60A5FA] shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
};
