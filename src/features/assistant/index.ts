/**
 * ClearView Assistant — public module boundary.
 *
 * The rest of ClearView should import the assistant only from this file.
 * Everything inside `src/features/assistant/` is private to the module, so the
 * conversation model, mock responses and UI can be developed or replaced
 * (including with a real backend) without touching the surrounding app.
 *
 * Current consumers: `src/components/AppShellPreview/AppShellModal.tsx`
 * (floating launcher + right-hand drawer).
 */

/* UI — the two surfaces mounted by the application shell */
export { AssistantDrawer } from './components/AssistantDrawer';
export { AssistantFab } from './components/AssistantFab';

/* Conversation state */
export { useAssistantChat, createInitialConversation } from './hooks/useAssistantChat';
export type { AssistantChatApi } from './hooks/useAssistantChat';

/* Response layer — the seam a future backend/LLM would replace */
export { requestAssistantReply } from './services/assistantService';
export type { AssistantRequest } from './services/assistantService';

/* Shared contracts */
export type {
  AssistantConversation,
  AssistantReply,
  AssistantStage,
  BusinessProfile,
  ChatMessage,
  ChatRole,
  OnboardingFieldKey,
  OnboardingOption,
  OnboardingQuestion,
} from './types';
