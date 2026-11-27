import React from 'react';
import { Sparkles, User } from 'lucide-react';
import { ChatMessage } from '../types';
import { DemoDataBadge } from './DemoDataBadge';

interface MessageBubbleProps {
  message: ChatMessage;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex gap-2.5 justify-end">
        <div className="max-w-[85%] sm:max-w-[75%]">
          <div className="bg-[#2563EB] text-white rounded-2xl rounded-tr-md px-4 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line shadow-sm">
            {message.content}
          </div>
        </div>
        <div className="w-8 h-8 rounded-lg bg-[#213A42] border border-[#67C6C9]/40 flex items-center justify-center shrink-0">
          <User className="w-4 h-4 text-[#9FB0C9]" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2.5 justify-start">
      <div className="w-8 h-8 rounded-lg bg-[#8B5CF6]/15 border border-[#8B5CF6]/40 flex items-center justify-center shrink-0">
        <Sparkles className="w-4 h-4 text-[#A78BFA]" />
      </div>
      <div className="max-w-[88%] sm:max-w-[78%] min-w-0">
        <div className="bg-[#16223A] border border-[#24324D] rounded-2xl rounded-tl-md px-4 py-3">
          {message.isDemoData && <DemoDataBadge className="mb-2" />}

          <p className="text-xs sm:text-sm text-[#E6EDF7] leading-relaxed whitespace-pre-line">
            {message.content}
          </p>

          {message.bullets?.length ? (
            <ul className="mt-2.5 space-y-1.5 border-t border-[#24324D]/70 pt-2.5">
              {message.bullets.map((bullet, index) => (
                <li key={index} className="flex gap-2 text-[11px] sm:text-xs text-[#9FB0C9] leading-relaxed">
                  <span className="mt-1.5 w-1 h-1 rounded-full bg-[#60A5FA] shrink-0" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          ) : null}

          {message.dataNotice && (
            <p className="mt-2.5 pt-2 border-t border-dashed border-[#24324D] text-[10px] leading-relaxed text-[#7A8BA8]">
              {message.dataNotice}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
