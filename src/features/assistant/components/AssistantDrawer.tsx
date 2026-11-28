import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Building2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useAssistantChat } from '../hooks/useAssistantChat';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { SuggestedQuestions } from './SuggestedQuestions';
import { ChatComposer } from './ChatComposer';
import { AssistantOnboarding } from './AssistantOnboarding';
import { BusinessProfilePanel } from './BusinessProfilePanel';
import { DemoDataBadge } from './DemoDataBadge';

interface AssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Collapsible right-side assistant. Stays mounted while closed so the
 * conversation, scroll position and pending reply survive open/close.
 */
export const AssistantDrawer: React.FC<AssistantDrawerProps> = ({ isOpen, onClose }) => {
  const chat = useAssistantChat();
  const endRef = useRef<HTMLDivElement | null>(null);
  const [isContextOpen, setIsContextOpen] = useState(false);

  const lastFollowUps = useMemo(() => {
    for (let index = chat.messages.length - 1; index >= 0; index -= 1) {
      const message = chat.messages[index];
      if (message.role === 'assistant' && message.followUps?.length) {
        return message.followUps;
      }
    }
    return chat.suggestedQuestions;
  }, [chat.messages, chat.suggestedQuestions]);

  useEffect(() => {
    if (!isOpen) return;
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chat.messages.length, chat.isTyping, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const isOnboarding = chat.stage === 'onboarding';
  const composerPlaceholder = isOnboarding
    ? chat.activeQuestion?.placeholder ?? 'Type your answer…'
    : 'Ask about suppliers, materials, inventory or production risk…';

  return (
    <aside
        role="complementary"
        aria-label="ClearView Assistant"
        aria-hidden={!isOpen}
        className={`fixed inset-y-0 right-0 z-[70] w-full sm:max-w-[420px] flex flex-col bg-[#F6F0E9] border-l border-[#DFD5C6] shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        {/* Header */}
        <div className="shrink-0 bg-[#ECE2D2] border-b border-[#DFD5C6]">
          <div className="flex items-start justify-between gap-2 px-4 pt-3.5 pb-2">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#611609]/15 border border-[#611609]/40 flex items-center justify-center shrink-0">
                <Sparkles className="w-4.5 h-4.5 text-[#611609]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h2 className="text-sm font-bold text-[#110300] truncate">ClearView Assistant</h2>
                  <DemoDataBadge />
                </div>
                <p className="text-[10px] text-[#685C54] mt-0.5 leading-snug">
                  Manufacturing operations, supplier risk &amp; inventory decisions
                </p>
                <span className="inline-flex items-center gap-1 mt-1 text-[9px] text-[#685C54]">
                  <ShieldCheck className="w-3 h-3 text-[#1E5E3A]" />
                  Local simulation · no live data
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={chat.clearConversation}
                className="p-1.5 rounded-md text-[#685C54] hover:text-[#110300] hover:bg-[#FFFFFF] transition-colors focus-ring"
                title="Clear conversation"
                aria-label="Clear conversation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-md text-[#685C54] hover:text-[#110300] hover:bg-[#FFFFFF] transition-colors focus-ring"
                title="Minimise assistant"
                aria-label="Close assistant"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Transcript */}
        <div className="flex-1 min-h-0 overflow-y-auto px-3 py-3.5 space-y-4">
          {chat.messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
          {chat.isTyping && <TypingIndicator />}
          <div ref={endRef} />
        </div>

        {/* Business context (below the conversation, collapsible) */}
        <div className="shrink-0 border-t border-[#DFD5C6] bg-[#ECE2D2]">
          <button
            type="button"
            onClick={() => setIsContextOpen((open) => !open)}
            aria-expanded={isContextOpen}
            className="w-full flex items-center justify-between px-4 py-2.5 text-[11px] font-semibold text-[#685C54] hover:text-[#110300] transition-colors focus-ring"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Building2 className="w-3.5 h-3.5 text-[#611609] shrink-0" />
              <span className="shrink-0">Business context</span>
              <span className="text-[10px] font-normal text-[#685C54] truncate">
                {chat.profile.companyName || 'Not provided yet'}
              </span>
            </span>
            {isContextOpen ? (
              <ChevronDown className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5 shrink-0" />
            )}
          </button>

          {isContextOpen && (
            <div className="max-h-[38vh] overflow-y-auto px-3 pb-3">
              <BusinessProfilePanel profile={chat.profile} />
            </div>
          )}
        </div>

        {/* Composer / onboarding answers */}
        <div className="shrink-0 border-t border-[#DFD5C6] bg-[#F6F0E9] px-3 py-3 space-y-2.5">
          {isOnboarding && chat.activeQuestion ? (
            <>
              <AssistantOnboarding
                question={chat.activeQuestion}
                questionNumber={chat.questionNumber}
                totalQuestions={chat.totalQuestions}
                draftSelection={chat.draftSelection}
                onToggleDraft={chat.toggleDraft}
                onSubmitDraft={chat.submitDraft}
                onSelectOption={chat.submit}
                onSkip={chat.skipQuestion}
              />
              <ChatComposer
                onSubmit={chat.submit}
                placeholder={composerPlaceholder}
                hint="Pick an option or type your answer · Enter to send"
              />
            </>
          ) : (
            <>
              <SuggestedQuestions
                questions={lastFollowUps}
                onSelect={chat.submit}
                disabled={chat.isTyping}
                title="Suggested follow-ups"
              />
              <ChatComposer
                onSubmit={chat.submit}
                placeholder={composerPlaceholder}
                disabled={chat.isTyping}
              />
            </>
          )}
        </div>
    </aside>
  );
};
