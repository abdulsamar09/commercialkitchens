export interface FaqItem {
  id: string;
  category: 'Ordering & Quotes' | 'Financing' | 'Extended Warranty' | 'Shipping & Returns';
  question: string;
  answer: string;
  isEditablePlaceholder?: boolean;
}

export const FAQS: FaqItem[] = [
  {
    id: 'quote-pricing',
    category: 'Ordering & Quotes',
    question: 'Why do products display "Request a Quote" instead of online checkout prices?',
    answer:
      'Commercial kitchen equipment configurations, utility options, freight requirements, and multi-unit packages vary by project. Submit a Request a Quote for any single item or build a Quote List across multiple categories to receive tailored commercial pricing from our sales team.',
  },
  {
    id: 'authorized-brands',
    category: 'Ordering & Quotes',
    question: 'Which equipment manufacturers do you carry?',
    answer:
      'Our catalog features 22 authorized manufacturers across 5,800+ commercial products, including Unox, Bunn, CMA Dishmachines, Omcan, Trento, Nilfisk, Alfa, Broaster, Southern Pride, Meadow Creek, Valoriani, Pacojet, Stagionello, Santos, Turbovac, Ugolini, Zumoval, Omas, Manconi, Kromo, Musso, and Potis.',
  },
  {
    id: 'financing-terms',
    category: 'Financing',
    question: 'What commercial equipment financing options are available?',
    answer:
      'Financing options of up to 5 years are available on qualifying equipment, subject to financing provider approval and terms. Use our Financing Request form to submit your equipment details and estimated budget for review.',
  },
  {
    id: 'financing-approval',
    category: 'Financing',
    question: 'How does financing approval work?',
    answer:
      '[Client-Editable Policy] Once you submit a financing inquiry, our team connects your request with our authorized financing partners for review. Approval decisions, rates, and repayment terms are determined directly by the financing provider based on credit and business qualifications.',
    isEditablePlaceholder: true,
  },
  {
    id: 'warranty-cps',
    category: 'Extended Warranty',
    question: 'Do you offer extended warranty protection on commercial equipment?',
    answer:
      'Yes — Up to 5-Year Extended Warranty on Qualifying Products, Powered by CPS. Eligibility, coverage scope, and terms vary by product category and manufacturer. Ask your sales representative to include CPS extended warranty details in your quote.',
  },
  {
    id: 'shipping-policy',
    category: 'Shipping & Returns',
    question: 'How are freight delivery, liftgate service, and lead times handled?',
    answer:
      '[Client-Editable Policy] Delivery timelines, freight carrier scheduling, liftgate requirements, and shipping rates depend on item size, weight, manufacturer lead time, and delivery location. Specific freight terms are provided on your formal quote before order confirmation.',
    isEditablePlaceholder: true,
  },
  {
    id: 'returns-policy',
    category: 'Shipping & Returns',
    question: 'What is your return and restocking policy?',
    answer:
      '[Client-Editable Policy] Return eligibility, inspection windows, and any applicable manufacturer restocking fees vary by product and condition. Please confirm applicable return terms on your formal quotation prior to purchase.',
    isEditablePlaceholder: true,
  },
];
