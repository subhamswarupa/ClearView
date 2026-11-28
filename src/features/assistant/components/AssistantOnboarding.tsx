import React from 'react';
import { Check, ChevronRight, SkipForward } from 'lucide-react';
import { OnboardingQuestion } from '../types';

interface AssistantOnboardingProps {
  question: OnboardingQuestion;
  questionNumber: number;
  totalQuestions: number;
  draftSelection: string[];
  onToggleDraft: (value: string) => void;
  onSubmitDraft: () => void;
  onSelectOption: (value: string) => void;
  onSkip: () => void;
}

export const AssistantOnboarding: React.FC<AssistantOnboardingProps> = ({
  question,
  questionNumber,
  totalQuestions,
  draftSelection,
  onToggleDraft,
  onSubmitDraft,
  onSelectOption,
  onSkip,
}) => {
  const progress = Math.round(((questionNumber - 1) / totalQuestions) * 100);

  return (
    <div className="space-y-2.5">
      {/* Progress indicator */}
      <div className="flex items-center gap-2.5">
        <span className="text-[10px] font-mono uppercase tracking-wider text-[#611609] shrink-0">
          Setup {questionNumber}/{totalQuestions}
        </span>
        <div className="flex-1 h-1 rounded-full bg-[#DFD5C6] overflow-hidden">
          <div
            className="h-full bg-[#611609] transition-all duration-300"
            style={{ width: `${progress}%` }}
            role="progressbar"
            aria-valuenow={questionNumber}
            aria-valuemin={1}
            aria-valuemax={totalQuestions}
          />
        </div>
        {question.optional && (
          <button
            type="button"
            onClick={onSkip}
            className="text-[10px] text-[#685C54] hover:text-[#110300] inline-flex items-center gap-1 shrink-0"
          >
            <SkipForward className="w-3 h-3" />
            Skip
          </button>
        )}
      </div>

      {question.type === 'single-select' && question.options?.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {question.options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onSelectOption(option.value)}
              className="text-left px-3 py-2 rounded-btn bg-[#FFFFFF] border border-[#DFD5C6] text-[11px] sm:text-xs text-[#685C54] hover:text-[#110300] hover:border-[#611609]/60 hover:bg-[#1B2A45] transition-colors focus-ring"
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : null}

      {question.type === 'multi-select' && question.options?.length ? (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {question.options.map((option) => {
              const isSelected = draftSelection.includes(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onToggleDraft(option.value)}
                  aria-pressed={isSelected}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-[11px] transition-colors focus-ring ${
                    isSelected
                      ? 'bg-[#611609]/25 border-[#611609] text-[#110300]'
                      : 'bg-[#FFFFFF] border-[#DFD5C6] text-[#685C54] hover:border-[#611609]/50'
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3 text-[#611609]" />}
                  {option.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onSubmitDraft}
            disabled={!draftSelection.length}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-btn bg-[#611609] hover:bg-[#7D1E0C] text-white text-[11px] font-semibold disabled:bg-[#DFD5C6] disabled:text-[#685C54] disabled:cursor-not-allowed transition-colors focus-ring"
          >
            Continue
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      ) : null}
    </div>
  );
};
