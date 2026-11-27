/**
 * ClearView Assistant — shared contracts.
 *
 * These types are the boundary between the UI and the response layer.
 * A real backend/LLM can be dropped in behind `AssistantReply` without
 * any component changes.
 */

export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  /** Short structured lines rendered under the message body. */
  bullets?: string[];
  /** When true the body contains simulated figures and gets a DEMO DATA label. */
  isDemoData?: boolean;
  /** Footnote explaining what is simulated / what ClearView Assistant would need. */
  dataNotice?: string;
  /** Suggested follow-up questions attached to this message. */
  followUps?: string[];
  createdAt: string;
}

/** Single assistant answer, independent of how it was produced. */
export interface AssistantReply {
  content: string;
  bullets?: string[];
  isDemoData: boolean;
  dataNotice?: string;
  followUps?: string[];
}

export type OnboardingFieldKey =
  | 'userName'
  | 'companyName'
  | 'productFocus'
  | 'sector'
  | 'location'
  | 'rawMaterials'
  | 'supplierCount'
  | 'biggestChallenge';

export interface BusinessProfile {
  userName?: string;
  companyName?: string;
  productFocus?: string;
  sector?: string;
  location?: string;
  rawMaterials?: string[];
  supplierCount?: string;
  biggestChallenge?: string;
}

export interface OnboardingOption {
  label: string;
  value: string;
}

export interface OnboardingQuestion {
  key: OnboardingFieldKey;
  prompt: string;
  helper?: string;
  type: 'text' | 'single-select' | 'multi-select';
  options?: OnboardingOption[];
  placeholder?: string;
  /** Optional questions can be skipped. */
  optional?: boolean;
  /** Free-text answers are accepted in addition to the provided options. */
  allowCustomText?: boolean;
}

export type AssistantStage = 'onboarding' | 'ready';

export interface AssistantConversation {
  stage: AssistantStage;
  messages: ChatMessage[];
  profile: BusinessProfile;
  /** Index of the onboarding question currently being asked. */
  questionIndex: number;
  isTyping: boolean;
}
