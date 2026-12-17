export interface GuideArticle {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  imageUrl: string;
  summary: string;
  sections: {
    heading: string;
    body: string[];
  }[];
}

export const GUIDES: GuideArticle[] = [
  {
    slug: 'commercial-oven-buying-guide',
    title: 'How to Select the Right Commercial Oven for Your Kitchen',
    category: 'Equipment Buying Guides',
    readTime: '5 min read',
    imageUrl: '/images/How to Select the Right Commercial Oven for Your Kitchen.avif',
    summary:
      'Compare combi ovens, speed ovens, deck and hearth pizza ovens by utility requirements (electrical vs. gas BTU), footprint, and pan capacity.',
    sections: [
      {
        heading: '1. Match Oven Type to Your Menu & Volume',
        body: [
          'Combi ovens combine dry convection heat and steam injection for roasting, baking, steaming, and regenerating in a single footprint.',
          'Wood-fired and gas pizza ovens (such as Valoriani and Alfa units in our catalog) are engineered for high-heat hearth baking and rapid recovery.',
          'Speed ovens pair impingement or microwave-assisted airflow with convection for rapid cafe and QSR throughput.',
        ],
      },
      {
        heading: '2. Verify Electrical Power & Gas BTU Requirements Early',
        body: [
          'Before requesting a final quote, confirm your kitchen panel voltage, phase (1-phase vs. 3-phase), breaker amperage, and gas line sizing (NG vs. LP).',
          'Every product detail page in our catalog lists available manufacturer electrical and BTU specifications directly from our Master catalog.',
        ],
      },
      {
        heading: '3. Plan Footprint, Clearances & Ventilation',
        body: [
          'Measure door widths, hallway turns, and final counter or floor clearances using the listed W x D x H dimensions before scheduling delivery.',
        ],
      },
    ],
  },
  {
    slug: 'commercial-kitchen-planning-utilities',
    title: 'Commercial Kitchen Planning: Footprint, Utilities & Workflow Zones',
    category: 'Commercial Kitchen Planning',
    readTime: '6 min read',
    imageUrl: '/images/Commercial Kitchen Planning.avif',
    summary:
      'A practical checklist for organizing receiving, cold storage, food preparation, cooking line, warewashing, and stainless steel work areas.',
    sections: [
      {
        heading: '1. Separate Clean and Soiled Zones',
        body: [
          'Keep dishwashing and warewashing workflows distinct from raw preparation and plating zones to maintain food safety and smooth staff traffic.',
        ],
      },
      {
        heading: '2. Standardize Work Tables, Sinks & Storage',
        body: [
          'Pairing stainless steel work tables, commercial sinks, and NSF-style shelving around your prep stations minimizes steps between cold storage and cooking lines.',
        ],
      },
      {
        heading: '3. Consolidate Equipment Quotes by Phase',
        body: [
          'Use our Quote List cart to group cooking, refrigeration, prep, and warewashing items into a single itemized request for our commercial sales team.',
        ],
      },
    ],
  },
  {
    slug: 'beverage-and-coffee-station-selection',
    title: 'Sizing Commercial Coffee Brewers, Grinders & Beverage Equipment',
    category: 'Equipment Selection',
    readTime: '4 min read',
    imageUrl: '/images/guide-beverage-coffee.avif',
    summary:
      'Key factors when specifying commercial coffee brewers, espresso systems, juice extractors, and frozen drink dispensers.',
    sections: [
      {
        heading: '1. Daily Throughput & Recovery Rate',
        body: [
          'Evaluate peak-hour cup demand alongside water line plumbing, filtration needs, and electrical circuit requirements (120V vs. 208/240V dual-voltage units).',
        ],
      },
      {
        heading: '2. Counter Depth & Service Access',
        body: [
          'Allow clearance above brewers and juice extractors for hoppers, airpots, and routine daily cleaning access.',
        ],
      },
    ],
  },
  {
    slug: 'commercial-equipment-preventive-maintenance',
    title: 'Preventive Maintenance Essentials for Commercial Kitchen Equipment',
    category: 'Maintenance Guides',
    readTime: '5 min read',
    imageUrl: '/images/Preventive Maintenance Essentials for Commercial Kitchen Equipment.webp',
    summary:
      'Protect uptime and equipment longevity with daily sanitation habits, filter checks, and optional CPS extended warranty coverage.',
    sections: [
      {
        heading: '1. Daily & Weekly Operator Care',
        body: [
          'Clean grease traps, condenser coils, gaskets, slicer blades, and dishmachine spray arms per each manufacturer’s manual.',
          'Use manufacturer-approved descalers and commercial cleaning products to prevent scale buildup on boilers, brewers, and combi ovens.',
        ],
      },
      {
        heading: '2. Extended Protection Planning',
        body: [
          'Ask our sales team about Up to 5-Year Extended Warranty coverage on qualifying products, Powered by CPS, when requesting your equipment quote.',
        ],
      },
    ],
  },
];
