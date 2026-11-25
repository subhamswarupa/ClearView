import { RecommendationOption } from '../types';

export const mockRecommendation = {
  id: 'rec_hdpe_2026_01',
  title: 'Procure 4.2 tonnes of Raw Material A from Qualified Alternative Supplier',
  decisionQuestion: 'Should ClearView prepare a purchase order with Supplier Z (Apex Polymers) for 4.2 tonnes at ₹142/kg to avert Line 2 stoppage in 9 days?',
  priority: 'High Priority · Action required within 48 hours',
  urgencyDays: 2,
  
  whyItMatters: 'Supplier Y turnaround in 9 days will exhaust current usable stock (4.3 tonnes) plus confirmed inbound (0.8 tonnes). Without intervention, Line 2 stops on Day 9, jeopardizing 3 customer commitments worth ₹28.5 Lakhs.',

  evidence: {
    external: [
      {
        source: 'PetroChem India Market Bulletin #014',
        date: '2026-11-08',
        detail: 'Planned maintenance announced; allocation quotas to commence within 10 days.'
      },
      {
        source: 'FCAInfoweb Commodity Index',
        date: '2026-11-09',
        detail: 'Virgin polymer index trending upward (+₹3.20/kg expected by end of month).'
      }
    ],
    internal: [
      'Physical stock audit: 5,000 kg on-hand (500 kg reserved for PO#4380, 200 kg blocked/lab testing).',
      'Net usable inventory = 4,300 kg.',
      'Confirmed inbound shipment PO#8892: 800 kg scheduled delivery in 3 days.',
      'Extrusion Line 2 planned consumption: 470 kg/day.',
      'Total 30-day demand requirement: 14,100 kg.'
    ]
  },

  calculationTrace: [
    { step: '1. Usable Stock', formula: '5,000 kg - 500 kg (reserved) - 200 kg (blocked)', result: '4,300 kg' },
    { step: '2. Effective Inbound', formula: 'Confirmed shipment PO#8892 arriving in 3 days', result: '+800 kg' },
    { step: '3. Total Available', formula: '4,300 kg + 800 kg', result: '5,100 kg' },
    { step: '4. Daily Burn Rate', formula: 'Line 2 planned production schedule', result: '470 kg/day' },
    { step: '5. Days of Coverage', formula: '5,100 kg / 470 kg/day', result: '10.8 days (Breaches 1.0t Safety Stock on Day 9)' },
    { step: '6. Net Material Shortfall', formula: '30-day schedule requirement (14,100 kg) - total available (5,100 kg) - existing Supplier Y quota (4,800 kg)', result: '4,200 kg (4.2 tonnes)' }
  ],

  impact: {
    stockoutDate: 'Day 9 from today',
    ordersAtRisk: [
      { orderId: 'PO#4401', customer: 'Tata Consumer Packaging', value: '₹14,20,000', dueDate: '14 days' },
      { orderId: 'PO#4409', customer: 'Marico Agro-Industrial', value: '₹8,90,000', dueDate: '18 days' },
      { orderId: 'PO#4412', customer: 'Haldiram Snacks Logistics', value: '₹5,40,000', dueDate: '22 days' }
    ],
    totalRevenueExposed: '₹28,50,000',
    idleLaborCostPerDay: '₹38,000/day on Line 2'
  },

  options: [
    {
      id: 'opt_1',
      title: 'Option 1: Purchase 4.2t from Supplier Z (Apex Polymers)',
      cost: '₹5,96,400 (Landed: ₹142/kg)',
      deliveryTime: '4 days (arrives Day 4)',
      operationalImpact: 'Zero production downtime. Protects all 3 customer orders and preserves 1.0t safety stock.',
      riskLevel: 'Low',
      isRecommended: true,
      pros: 'Fastest delivery (4 days), certified Grade HD-500, existing credit terms (Net 30).',
      cons: '₹6/kg price premium over Supplier Y (+₹25,200 total cost variance).'
    },
    {
      id: 'opt_2',
      title: 'Option 2: Expedite advance replenishment order with existing Supplier Y',
      cost: '₹5,71,200 (Landed: ₹136/kg)',
      deliveryTime: '8 days (arrives Day 8)',
      operationalImpact: 'Extremely tight buffer (0.8 days remaining). High risk if highway transport suffers storm delays.',
      riskLevel: 'Medium',
      isRecommended: false,
      pros: 'Lower unit cost, standard supplier profile.',
      cons: 'High vulnerability to port congestion and NH-16 weather alert. Cut-off margin is razor thin.'
    },
    {
      id: 'opt_3',
      title: 'Option 3: Reschedule Line 2 to alternative SKU (Polypropylene Liner)',
      cost: '₹1,20,000 tooling & changeover cost',
      deliveryTime: 'Immediate changeover (2 days)',
      operationalImpact: 'Avoids chemical stockout, but delays Tata Consumer delivery by 12 days, incurring SLA penalties.',
      riskLevel: 'High',
      isRecommended: false,
      pros: 'Consumes existing abundant Raw Material B inventory.',
      cons: 'Violates customer delivery contract; potential commercial relationship strain.'
    }
  ] as RecommendationOption[],

  assumptions: [
    'Supplier Z lead time is verified as 4 days based on historical quote on 2026-10-25.',
    'Inventory snapshot reflects physical count verified 2026-11-07 18:00 IST.',
    'Line 2 operational schedule remains 2 shifts/day at 470 kg daily throughput.',
    'Weather depression does not shut down inland express freight route from Cuttack depot.'
  ],

  businessConstraints: [
    'Minimum Cash Reserve: Must maintain >= ₹15.0 Lakhs (Working capital post-PO: ₹18.2 Lakhs - PASS)',
    'Lead Time Threshold: Sourcing must arrive in <= 7 days to protect safety buffer (Supplier Z = 4 days - PASS)',
    'Quality Compliance: Grade HD-500 polymer required by Tata Consumer specification (Supplier Z is ISO 9001 certified - PASS)'
  ]
};
