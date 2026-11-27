import { BusinessProfile, OnboardingQuestion } from '../types';

export const ASSISTANT_INTRO =
  'Hi — I’m ClearView Assistant, your manufacturing operations assistant. I help you read supplier exposure, material criticality, inventory cover and production risk, then think through the decision in front of you.';

export const ASSISTANT_INTRO_NOTE =
  'Before I answer, I need a short picture of your business. Eight quick questions — you can skip anything except your name and company.';

export const ONBOARDING_QUESTIONS: OnboardingQuestion[] = [
  {
    key: 'userName',
    prompt: 'First, what should I call you?',
    helper: 'Used to personalise your answers.',
    type: 'text',
    placeholder: 'e.g. Rahul',
    optional: false,
  },
  {
    key: 'companyName',
    prompt: 'And what is your business called?',
    type: 'text',
    placeholder: 'e.g. Precision Auto Components Pvt Ltd',
    optional: false,
  },
  {
    key: 'productFocus',
    prompt: 'What does your business manufacture?',
    helper: 'A product family or your main line is enough.',
    type: 'text',
    placeholder: 'e.g. Machined aluminium brackets for automotive OEMs',
    optional: true,
  },
  {
    key: 'sector',
    prompt: 'Which manufacturing sector do you operate in?',
    type: 'single-select',
    optional: true,
    allowCustomText: true,
    options: [
      { label: 'Automotive components', value: 'Automotive components' },
      { label: 'Industrial equipment', value: 'Industrial equipment' },
      { label: 'Electronics assembly', value: 'Electronics assembly' },
      { label: 'Chemicals & plastics', value: 'Chemicals & plastics' },
      { label: 'Food & beverage', value: 'Food & beverage' },
      { label: 'Pharmaceuticals', value: 'Pharmaceuticals' },
      { label: 'Textiles & apparel', value: 'Textiles & apparel' },
    ],
  },
  {
    key: 'location',
    prompt: 'Where is your manufacturing base located?',
    helper: 'City and state is enough — it shapes inbound logistics risk.',
    type: 'text',
    placeholder: 'e.g. Pune, Maharashtra',
    optional: true,
  },
  {
    key: 'rawMaterials',
    prompt: 'Which raw materials or bought-in components matter most to you?',
    helper: 'Pick as many as apply, or type your own.',
    type: 'multi-select',
    optional: true,
    allowCustomText: true,
    options: [
      { label: 'Steel', value: 'steel' },
      { label: 'Aluminium', value: 'aluminium' },
      { label: 'Copper', value: 'copper' },
      { label: 'Polymers & plastics', value: 'polymers' },
      { label: 'Rubber', value: 'rubber' },
      { label: 'Electronic components', value: 'electronic components' },
      { label: 'Packaging', value: 'packaging' },
      { label: 'Textiles', value: 'textiles' },
      { label: 'Chemicals', value: 'chemicals' },
    ],
  },
  {
    key: 'supplierCount',
    prompt: 'Roughly how many suppliers do you buy from?',
    helper: 'A range is fine — this drives concentration risk.',
    type: 'single-select',
    optional: true,
    options: [
      { label: '1 – 5', value: '1 – 5 suppliers' },
      { label: '6 – 15', value: '6 – 15 suppliers' },
      { label: '16 – 40', value: '16 – 40 suppliers' },
      { label: 'More than 40', value: 'more than 40 suppliers' },
    ],
  },
  {
    key: 'biggestChallenge',
    prompt: 'What is the biggest operational challenge you are facing right now?',
    type: 'single-select',
    optional: true,
    allowCustomText: true,
    options: [
      { label: 'Supplier reliability', value: 'Supplier reliability' },
      { label: 'Inventory visibility', value: 'Inventory visibility' },
      { label: 'Production downtime', value: 'Production downtime' },
      { label: 'Cost volatility', value: 'Cost volatility' },
      { label: 'Demand forecasting', value: 'Demand forecasting' },
      { label: 'Logistics delays', value: 'Logistics delays' },
    ],
  },
];

export const SUGGESTED_QUESTIONS: string[] = [
  'What are my biggest supply-chain risks?',
  'Which raw materials are critical to my production?',
  'What happens if my main supplier stops delivering?',
  'How much inventory do I currently have?',
  'Which alternative suppliers should I evaluate?',
];

export interface WelcomeContent {
  content: string;
  bullets?: string[];
  isDemoData: boolean;
  dataNotice?: string;
}

export const buildWelcomeMessage = (profile: BusinessProfile): WelcomeContent => {
  const firstName = profile.userName?.trim().split(/\s+/)[0];
  const company = profile.companyName?.trim();
  const greeting = firstName ? `Thanks, ${firstName}.` : 'Thanks — that’s enough to start.';

  const businessBits: string[] = [];
  if (profile.productFocus) businessBits.push(`manufacturing ${profile.productFocus}`);
  if (profile.sector) businessBits.push(`in ${profile.sector.toLowerCase()}`);
  if (profile.location) businessBits.push(`based in ${profile.location}`);

  const businessLine = businessBits.length
    ? `${company ?? 'your business'} is set up here as ${businessBits.join(', ')}.`
    : `${company ?? 'your business'} is set up here with the details you shared.`;

  const bullets: string[] = [];
  if (profile.rawMaterials?.length) {
    bullets.push(`Key materials on file: ${profile.rawMaterials.join(', ')}.`);
  }
  if (profile.supplierCount) {
    bullets.push(`Supplier base: ${profile.supplierCount} — concentration is the first thing I check.`);
  }
  if (profile.biggestChallenge) {
    bullets.push(`Current focus: ${profile.biggestChallenge.toLowerCase()}. I’ll lead with that.`);
  }

  return {
    content: `${greeting} ${businessLine} Ask me about supply risk, material criticality, inventory cover, supplier failure scenarios or alternatives — or use one of the suggestions below.`,
    bullets: bullets.length ? bullets : undefined,
    isDemoData: true,
    dataNotice:
      'DEMO DATA — these answers are simulated from what you just told me. No supplier, market, news or inventory source is connected yet.',
  };
};
