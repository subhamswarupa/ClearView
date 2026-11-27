import { AssistantReply, BusinessProfile, ChatMessage } from '../types';
import { buildMockReply } from './mockResponses';

/**
 * Assistant transport seam.
 *
 * Today this resolves to the local mock-response service with a short delay so
 * the UI can show a realistic typing indicator. To connect a backend later,
 * replace the body with a POST to your API that returns `AssistantReply` —
 * nothing in the UI layer needs to change.
 */

const TYPING_DELAY_MS = 700;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export interface AssistantRequest {
  input: string;
  profile: BusinessProfile;
  /** Prior turns, available for a future LLM call. Unused by the mock. */
  history?: ChatMessage[];
}

export const requestAssistantReply = async ({
  input,
  profile,
}: AssistantRequest): Promise<AssistantReply> => {
  await wait(TYPING_DELAY_MS);
  return buildMockReply(input, profile);
};
