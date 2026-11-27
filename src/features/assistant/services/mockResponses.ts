import { AssistantReply, BusinessProfile } from '../types';

/**
 * Central mock-response service for ClearView Assistant.
 *
 * Every answer is generated locally from the onboarding profile.
 * Nothing here contacts a network, a supplier directory, a news feed or an
 * inventory system — the wording says so explicitly on every reply.
 *
 * A real implementation would replace `buildMockReply` behind
 * `requestAssistantReply()` in `assistantService.ts`; the UI does not change.
 */

export const SIMULATION_NOTICE =
  'DEMO DATA — simulated response built from your onboarding profile. ClearView Assistant has not checked real suppliers, live market conditions, news sources or your inventory.';

const lower = (value?: string) => (value ?? '').toLowerCase().trim();

const firstNameOf = (profile: BusinessProfile) =>
  profile.userName?.trim().split(/\s+/)[0] || 'there';

const companyOf = (profile: BusinessProfile) =>
  profile.companyName?.trim() || 'your business';

const productOf = (profile: BusinessProfile) =>
  profile.productFocus?.trim() || 'your product';

const materialsOf = (profile: BusinessProfile) =>
  profile.rawMaterials?.length ? profile.rawMaterials : [];

const materialList = (profile: BusinessProfile) => {
  const materials = materialsOf(profile);
  if (!materials.length) return 'your highest-spend raw materials';
  if (materials.length === 1) return materials[0];
  if (materials.length === 2) return `${materials[0]} and ${materials[1]}`;
  return `${materials.slice(0, -1).join(', ')} and ${materials[materials.length - 1]}`;
};

const supplierBase = (profile: BusinessProfile) =>
  profile.supplierCount ? `${profile.supplierCount}` : 'a small supplier base';

const sectorOf = (profile: BusinessProfile) =>
  profile.sector ? profile.sector.toLowerCase() : 'manufacturing';

const articleFor = (word: string) => (/^[aeiou]/i.test(word) ? 'an' : 'a');

const pluralVerb = (profile: BusinessProfile) =>
  materialsOf(profile).length > 1 ? 'are' : 'is';

const locationOf = (profile: BusinessProfile) =>
  profile.location?.trim() || 'your inbound logistics corridor';

type Intent =
  | 'supply-risk'
  | 'critical-materials'
  | 'supplier-failure'
  | 'inventory'
  | 'alternative-suppliers'
  | 'capabilities'
  | 'greeting'
  | 'thanks'
  | 'unknown';

const hasAny = (text: string, terms: string[]) => terms.some((term) => text.includes(term));

const detectIntent = (input: string): Intent => {
  const text = lower(input);

  if (hasAny(text, ['thank', 'thanks', 'cheers', 'appreciate'])) return 'thanks';
  if (hasAny(text, ['hello', 'hi ', 'hey', 'good morning', 'good evening']) || text === 'hi') {
    return 'greeting';
  }
  if (hasAny(text, ['what can you do', 'how can you help', 'who are you', 'help me understand'])) {
    return 'capabilities';
  }
  if (hasAny(text, ['inventory', 'stock', 'how much do i have', 'on hand', 'on-hand', 'days of cover', 'coverage'])) {
    return 'inventory';
  }
  if (
    hasAny(text, ['alternative supplier', 'alternate supplier', 'other supplier', 'second source', 'backup supplier', 'which suppliers should i'])
  ) {
    return 'alternative-suppliers';
  }
  if (
    hasAny(text, ['supplier stops', 'supplier fails', 'supplier shuts', 'stops delivering', 'stop delivering', 'supplier goes down', 'supplier disruption', 'main supplier'])
  ) {
    return 'supplier-failure';
  }
  if (hasAny(text, ['critical material', 'which material', 'raw material', 'materials are critical', 'bom', 'bill of material'])) {
    return 'critical-materials';
  }
  if (hasAny(text, ['risk', 'risks', 'exposure', 'vulnerab', 'weak point', 'weakness', 'supply chain'])) {
    return 'supply-risk';
  }
  return 'unknown';
};

const reply = (partial: AssistantReply): AssistantReply => partial;

const supplyRiskReply = (profile: BusinessProfile): AssistantReply =>
  reply({
    content: `Here is how I would frame supply-chain risk for ${companyOf(profile)}. This is a simulated risk read — not a live scan of your suppliers or the market.`,
    bullets: [
      `Single-source exposure: ${materialList(profile)} ${pluralVerb(profile)} likely concentrated across ${supplierBase(profile)}. With no qualified second source, one failure has nowhere to go.`,
      `Lead-time buffer: ${productOf(profile)} production usually carries 3–6 weeks of inbound lead time. When a shipment slips a week, cover drops faster than most planning sheets show.`,
      `Geographic clustering: inbound material for ${articleFor(sectorOf(profile))} ${sectorOf(profile)} operation in ${locationOf(profile)} often shares one corridor or port, so a single logistics event removes several suppliers at once.`,
      `Changeover rigidity: substituting a material on a line dedicated to ${productOf(profile)} requires re-qualification, so a short-term fix can cost weeks of production.`,
      `Working capital: emergency spot buying protects the schedule but compresses cash — usually the first hard constraint an owner hits.`,
      profile.biggestChallenge
        ? `Your stated priority (${profile.biggestChallenge.toLowerCase()}) is the right place to start; it is also where the compounding risk sits.`
        : `Rank these by days-of-cover impact before spending on mitigation — the cheapest risk to remove is usually the one closest to a stockout.`,
    ],
    isDemoData: true,
    dataNotice: SIMULATION_NOTICE,
    followUps: [
      'What happens if my main supplier stops delivering?',
      'Which alternative suppliers should I evaluate?',
      'Which raw materials are critical to my production?',
    ],
  });

const criticalMaterialsReply = (profile: BusinessProfile): AssistantReply => {
  const materials = materialsOf(profile);
  const bullets = materials.length
    ? materials.slice(0, 4).map(
        (material, index) =>
          `${index + 1}. ${material.charAt(0).toUpperCase()}${material.slice(1)} — treat as ${index === 0 ? 'critical (line-stopping)' : index === 1 ? 'high impact' : 'watch list'} until a bill of materials confirms which finished goods depend on it.`
      )
    : [
        'No materials are on file yet, so I can only describe the method: rank each material by the number of finished goods that cannot ship without it.',
        'The materials that appear in more than one product family, with a single approved supplier, are almost always the critical ones.',
      ];

  if (materials.length) {
    bullets.push(
      'Criticality test ClearView Assistant applies: single-source + no qualified substitute + long lead time + high line dependency = critical.'
    );
    bullets.push(
      'Certification-heavy materials (medical, automotive, food-contact) are effectively single-source even when a second quote exists, because re-qualification takes months.'
    );
  }

  return reply({
    content: `Criticality for ${companyOf(profile)} depends on the bill of materials, not on spend alone — a cheap fastener can stop ${productOf(profile)} just as effectively as an expensive alloy.`,
    bullets,
    isDemoData: true,
    dataNotice: `${SIMULATION_NOTICE} Exact criticality needs your BOM and supplier-material mapping.`,
    followUps: [
      'What are my biggest supply-chain risks?',
      'What happens if my main supplier stops delivering?',
      'Which alternative suppliers should I evaluate?',
    ],
  });
};

const supplierFailureReply = (profile: BusinessProfile): AssistantReply =>
  reply({
    content: `If your primary supplier of ${materialList(profile)} stopped delivering today, this is the sequence I would expect for ${companyOf(profile)}. It is a simulated scenario, not a prediction about a named supplier.`,
    bullets: [
      'Days 1–7 — Existing stock and in-transit shipments absorb the shock. Production looks normal, which is exactly why the exposure is easy to miss.',
      'Days 8–14 — Safety stock for the affected material is consumed. Scheduling starts rationing the line and prioritising high-margin orders.',
      'Days 15–25 — Line stoppage or partial shifts for anything depending on that material. Idle labour and unplanned changeover costs begin.',
      `Days 25+ — Customer commitments for ${productOf(profile)} slip. Penalties, expedited freight and spot-price premiums compound at the same time.`,
      'Cheapest interventions, in order: confirm in-transit volume and free stock, place a trial order with a qualified alternative, then re-sequence production to protect the highest-value orders.',
      'If no alternative is qualified, the honest options are pay the spot premium, accept a partial stoppage, or borrow stock from a partner — each has a different cash cost.',
    ],
    isDemoData: true,
    dataNotice: `${SIMULATION_NOTICE} No named supplier, shipment or market event has been checked.`,
    followUps: [
      'Which alternative suppliers should I evaluate?',
      'How much inventory do I currently have?',
      'Which raw materials are critical to my production?',
    ],
  });

const inventoryReply = (profile: BusinessProfile): AssistantReply =>
  reply({
    content: `I don’t have your inventory, so I can’t tell you what you currently hold — and I won’t guess a number that looks real. What I can do is show exactly how ClearView Assistant would answer once your stock data is connected.`,
    bullets: [
      'Days of cover = usable on-hand stock ÷ average daily consumption for that material.',
      'Illustrative example (DEMO DATA, not your stock): 42 t on hand ÷ 4.6 t per day ≈ 9.1 days of cover against a 14-day safety target — a 4.9-day gap.',
      'To answer for real, ClearView Assistant needs: material code, usable and blocked quantity, safety stock, average daily consumption, open purchase orders with promised dates, and any stock reserved for existing customer orders.',
      'The fastest path in the product is Data Management → upload your inventory and purchase-order exports; the model maps columns and reports gaps before anything is used.',
    ],
    isDemoData: true,
    dataNotice:
      'DEMO DATA — the illustrative quantities above are placeholders. ClearView Assistant has not read your inventory, warehouse or purchase-order records.',
    followUps: [
      'What are my biggest supply-chain risks?',
      'Which raw materials are critical to my production?',
      'Which alternative suppliers should I evaluate?',
    ],
  });

const alternativeSupplierReply = (profile: BusinessProfile): AssistantReply =>
  reply({
    content: `I can’t recommend named suppliers — ClearView Assistant has no supplier directory or market data connected in this demo, and inventing names would be worse than saying so. What I can give you is the evaluation frame for ${materialList(profile)} at ${companyOf(profile)}.`,
    bullets: [
      'Qualification first: does the candidate hold the certifications your customers require? Without them, price and lead time are irrelevant.',
      'Lead time versus cover: a supplier quoting longer than your days of cover is not a contingency, it is a second problem.',
      'Minimum order quantity: a low-MOQ trial order is often worth a higher unit price because it validates quality without locking cash.',
      'Landed cost, not unit price: freight, duty, packaging changes and quality rejects usually decide the real number.',
      'Capacity headroom: ask what share of their output you would represent. A small supplier with a large order is a new single point of failure.',
      'Exit terms: payment terms, tooling ownership and notice period determine how quickly you can walk away.',
    ],
    isDemoData: true,
    dataNotice: `${SIMULATION_NOTICE} No supplier database, quotation or market listing was queried.`,
    followUps: [
      'What happens if my main supplier stops delivering?',
      'Which raw materials are critical to my production?',
      'What are my biggest supply-chain risks?',
    ],
  });

const capabilitiesReply = (profile: BusinessProfile): AssistantReply =>
  reply({
    content: `I’m ClearView Assistant for ${companyOf(profile)}. In this prototype every answer is simulated, but the questions I’m built to reason about are real ones.`,
    bullets: [
      'Supply-chain and supplier concentration risk.',
      'Which materials are critical to production, and why.',
      'What a supplier failure would do to your schedule and commitments.',
      'Inventory cover, and which data ClearView Assistant needs to compute it.',
      'How to evaluate alternative suppliers without creating a new single point of failure.',
    ],
    isDemoData: true,
    dataNotice: SIMULATION_NOTICE,
    followUps: [
      'What are my biggest supply-chain risks?',
      'How much inventory do I currently have?',
      'Which alternative suppliers should I evaluate?',
    ],
  });

const greetingReply = (profile: BusinessProfile): AssistantReply =>
  reply({
    content: `Hi ${firstNameOf(profile)}. What would you like to look at for ${companyOf(profile)} — supplier exposure, material criticality, inventory cover or a disruption scenario?`,
    isDemoData: true,
    dataNotice: SIMULATION_NOTICE,
    followUps: [
      'What are my biggest supply-chain risks?',
      'Which raw materials are critical to my production?',
    ],
  });

const thanksReply = (profile: BusinessProfile): AssistantReply =>
  reply({
    content: `Any time, ${firstNameOf(profile)}. If you want to pressure-test a decision for ${companyOf(profile)}, ask me what would happen if a supplier slipped, or what data ClearView Assistant still needs.`,
    isDemoData: false,
    followUps: ['What happens if my main supplier stops delivering?'],
  });

const unknownReply = (profile: BusinessProfile): AssistantReply =>
  reply({
    content: `I don’t have a simulated answer for that one, and I’d rather say so than invent one. In this prototype I cover supply risk, material criticality, supplier failure scenarios, inventory cover and supplier evaluation for ${companyOf(profile)}.`,
    bullets: [
      'Try rephrasing around one of those themes, or pick a suggestion below.',
      'If the question needs live data — commodity prices, port status, a specific supplier’s health — tell me and I’ll list exactly what ClearView Assistant would have to connect.',
    ],
    isDemoData: true,
    dataNotice: SIMULATION_NOTICE,
    followUps: [
      'What are my biggest supply-chain risks?',
      'How much inventory do I currently have?',
    ],
  });

/** Pure mock-response generator: the single place mock intelligence lives. */
export const buildMockReply = (input: string, profile: BusinessProfile): AssistantReply => {
  switch (detectIntent(input)) {
    case 'supply-risk':
      return supplyRiskReply(profile);
    case 'critical-materials':
      return criticalMaterialsReply(profile);
    case 'supplier-failure':
      return supplierFailureReply(profile);
    case 'inventory':
      return inventoryReply(profile);
    case 'alternative-suppliers':
      return alternativeSupplierReply(profile);
    case 'capabilities':
      return capabilitiesReply(profile);
    case 'greeting':
      return greetingReply(profile);
    case 'thanks':
      return thanksReply(profile);
    default:
      return unknownReply(profile);
  }
};
