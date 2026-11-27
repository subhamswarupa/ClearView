import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AssistantConversation,
  BusinessProfile,
  ChatMessage,
  OnboardingFieldKey,
  OnboardingQuestion,
} from '../types';
import {
  ASSISTANT_INTRO,
  ASSISTANT_INTRO_NOTE,
  ONBOARDING_QUESTIONS,
  SUGGESTED_QUESTIONS,
  buildWelcomeMessage,
} from '../data/onboarding';
import { requestAssistantReply } from '../services/assistantService';

const STORAGE_KEY = 'n1_assistant_conversation_v1';

const createId = () => `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const makeMessage = (message: Omit<ChatMessage, 'id' | 'createdAt'>): ChatMessage => ({
  id: createId(),
  createdAt: new Date().toISOString(),
  ...message,
});

const questionMessage = (question: OnboardingQuestion): ChatMessage =>
  makeMessage({
    role: 'assistant',
    content: question.prompt,
    bullets: question.helper ? [question.helper] : undefined,
  });

const welcomeMessage = (profile: BusinessProfile): ChatMessage => {
  const welcome = buildWelcomeMessage(profile);
  return makeMessage({
    role: 'assistant',
    content: welcome.content,
    bullets: welcome.bullets,
    isDemoData: welcome.isDemoData,
    dataNotice: welcome.dataNotice,
    followUps: SUGGESTED_QUESTIONS,
  });
};

export const createInitialConversation = (): AssistantConversation => ({
  stage: 'onboarding',
  profile: {},
  questionIndex: 0,
  isTyping: false,
  messages: [
    makeMessage({ role: 'assistant', content: ASSISTANT_INTRO }),
    makeMessage({ role: 'assistant', content: ASSISTANT_INTRO_NOTE }),
    questionMessage(ONBOARDING_QUESTIONS[0]),
  ],
});

const isProfileEmpty = (profile: BusinessProfile) =>
  !profile.userName && !profile.companyName && !profile.productFocus;

const loadConversation = (): AssistantConversation => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialConversation();

    const parsed = JSON.parse(raw) as AssistantConversation;
    if (!Array.isArray(parsed.messages) || !parsed.messages.length) {
      return createInitialConversation();
    }

    return {
      stage: parsed.stage === 'ready' ? 'ready' : 'onboarding',
      profile: parsed.profile ?? {},
      questionIndex: Math.min(
        Math.max(parsed.questionIndex ?? 0, 0),
        ONBOARDING_QUESTIONS.length
      ),
      isTyping: false,
      messages: parsed.messages,
    };
  } catch {
    return createInitialConversation();
  }
};

const withField = (
  profile: BusinessProfile,
  key: OnboardingFieldKey,
  value: string
): BusinessProfile => {
  if (key === 'rawMaterials') return { ...profile, rawMaterials: [value] };
  return { ...profile, [key]: value } as BusinessProfile;
};

/** Move to the next onboarding question, or finish onboarding. */
const advanceOnboarding = (
  conversation: AssistantConversation,
  profile: BusinessProfile,
  messages: ChatMessage[]
): AssistantConversation => {
  const nextIndex = conversation.questionIndex + 1;

  if (nextIndex < ONBOARDING_QUESTIONS.length) {
    return {
      stage: 'onboarding',
      profile,
      questionIndex: nextIndex,
      isTyping: false,
      messages: [...messages, questionMessage(ONBOARDING_QUESTIONS[nextIndex])],
    };
  }

  return {
    stage: 'ready',
    profile,
    questionIndex: ONBOARDING_QUESTIONS.length,
    isTyping: false,
    messages: [...messages, welcomeMessage(profile)],
  };
};

export interface AssistantChatApi {
  stage: AssistantConversation['stage'];
  messages: ChatMessage[];
  profile: BusinessProfile;
  isTyping: boolean;
  activeQuestion: OnboardingQuestion | null;
  questionNumber: number;
  totalQuestions: number;
  suggestedQuestions: string[];
  draftSelection: string[];
  toggleDraft: (value: string) => void;
  submit: (text: string) => void;
  submitDraft: () => void;
  skipQuestion: () => void;
  clearConversation: () => void;
}

export const useAssistantChat = (): AssistantChatApi => {
  const [conversation, setConversation] = useState<AssistantConversation>(loadConversation);
  const [draftSelection, setDraftSelection] = useState<string[]>([]);
  const sessionRef = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...conversation, isTyping: false })
      );
    } catch {
      /* storage unavailable — conversation stays in memory */
    }
  }, [conversation]);

  const totalQuestions = ONBOARDING_QUESTIONS.length;
  const activeQuestion =
    conversation.stage === 'onboarding'
      ? ONBOARDING_QUESTIONS[conversation.questionIndex] ?? null
      : null;

  const submit = useCallback((rawText: string) => {
    const text = rawText.trim();
    if (!text || conversation.isTyping) return;

    const session = sessionRef.current;

    setConversation((current) => {
      if (current.isTyping) return current;

      const withUserMessage: ChatMessage[] = [
        ...current.messages,
        makeMessage({ role: 'user', content: text }),
      ];

      const question =
        current.stage === 'onboarding'
          ? ONBOARDING_QUESTIONS[current.questionIndex]
          : undefined;

      if (!question) {
        // Ready stage: answer asynchronously below.
        return { ...current, messages: withUserMessage, isTyping: true };
      }

      const profile = withField(current.profile, question.key, text);

      return advanceOnboarding(current, profile, withUserMessage);
    });

    if (conversation.stage !== 'ready') {
      setDraftSelection([]);
      return;
    }

    void requestAssistantReply({ input: text, profile: conversation.profile }).then((reply) => {
      if (session !== sessionRef.current) return;
      setConversation((current) => ({
        ...current,
        isTyping: false,
        messages: [
          ...current.messages,
          makeMessage({
            role: 'assistant',
            content: reply.content,
            bullets: reply.bullets,
            isDemoData: reply.isDemoData,
            dataNotice: reply.dataNotice,
            followUps: reply.followUps,
          }),
        ],
      }));
    });
  }, [conversation.profile, conversation.stage, conversation.isTyping]);

  const toggleDraft = useCallback((value: string) => {
    setDraftSelection((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
    );
  }, []);

  const submitDraft = useCallback(() => {
    if (!draftSelection.length) return;

    setConversation((current) => {
      if (current.isTyping || current.stage !== 'onboarding') return current;
      const question = ONBOARDING_QUESTIONS[current.questionIndex];
      if (!question || question.type !== 'multi-select') return current;

      const profile: BusinessProfile = { ...current.profile, rawMaterials: [...draftSelection] };
      const withAnswer: ChatMessage[] = [
        ...current.messages,
        makeMessage({ role: 'user', content: draftSelection.join(', ') }),
      ];

      return advanceOnboarding(current, profile, withAnswer);
    });

    setDraftSelection([]);
  }, [draftSelection]);

  const skipQuestion = useCallback(() => {
    setConversation((current) => {
      if (current.stage !== 'onboarding') return current;
      const question = ONBOARDING_QUESTIONS[current.questionIndex];
      if (!question?.optional) return current;

      const withNote: ChatMessage[] = [
        ...current.messages,
        makeMessage({ role: 'user', content: 'Skip this for now' }),
      ];

      return advanceOnboarding(current, current.profile, withNote);
    });
    setDraftSelection([]);
  }, []);

  const clearConversation = useCallback(() => {
    sessionRef.current += 1;
    setDraftSelection([]);
    setConversation((current) => {
      if (isProfileEmpty(current.profile)) return createInitialConversation();

      return {
        stage: 'ready',
        profile: current.profile,
        questionIndex: ONBOARDING_QUESTIONS.length,
        isTyping: false,
        messages: [welcomeMessage(current.profile)],
      };
    });
  }, []);

  return useMemo(
    () => ({
      stage: conversation.stage,
      messages: conversation.messages,
      profile: conversation.profile,
      isTyping: conversation.isTyping,
      activeQuestion,
      questionNumber: Math.min(conversation.questionIndex + 1, totalQuestions),
      totalQuestions,
      suggestedQuestions: SUGGESTED_QUESTIONS,
      draftSelection,
      toggleDraft,
      submit,
      submitDraft,
      skipQuestion,
      clearConversation,
    }),
    [
      conversation,
      activeQuestion,
      totalQuestions,
      draftSelection,
      toggleDraft,
      submit,
      submitDraft,
      skipQuestion,
      clearConversation,
    ]
  );
};
