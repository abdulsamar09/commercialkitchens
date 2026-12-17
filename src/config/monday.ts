export type LeadSubmissionType = 'quote' | 'financing' | 'contact';

export interface MondayBoardConfig {
  boardId: string;
  groupId?: string;
  columns: {
    fullName: string;
    businessName: string;
    email: string;
    phone: string;
    inquiryType: string;
    equipmentSummary: string;
    modelOrItem: string;
    budget: string;
    message: string;
    sourcePage: string;
    submittedAt: string;
  };
}

export function getMondayConfig(): {
  apiToken: string | undefined;
  apiUrl: string;
  isConfigured: boolean;
  boards: Record<LeadSubmissionType, MondayBoardConfig>;
} {
  const apiToken = process.env.MONDAY_API_TOKEN?.trim() || undefined;
  const apiUrl = process.env.MONDAY_API_URL?.trim() || 'https://api.monday.com/v2';

  let overrides: Partial<Record<LeadSubmissionType, Partial<MondayBoardConfig['columns']>>> = {};
  if (process.env.MONDAY_COLUMN_MAPPINGS_JSON) {
    try {
      overrides = JSON.parse(process.env.MONDAY_COLUMN_MAPPINGS_JSON);
    } catch {
      // Ignore malformed JSON override and keep default placeholders
    }
  }

  const defaultColumns: MondayBoardConfig['columns'] = {
    fullName: 'text_full_name',
    businessName: 'text_business_name',
    email: 'email_contact',
    phone: 'phone_contact',
    inquiryType: 'status_inquiry_type',
    equipmentSummary: 'long_text_equipment',
    modelOrItem: 'text_model_item',
    budget: 'text_budget',
    message: 'long_text_message',
    sourcePage: 'text_source_page',
    submittedAt: 'date_submitted',
  };

  const boards: Record<LeadSubmissionType, MondayBoardConfig> = {
    quote: {
      boardId: process.env.MONDAY_QUOTES_BOARD_ID?.trim() || '',
      columns: { ...defaultColumns, ...(overrides.quote || {}) },
    },
    financing: {
      boardId: process.env.MONDAY_FINANCING_BOARD_ID?.trim() || '',
      columns: { ...defaultColumns, ...(overrides.financing || {}) },
    },
    contact: {
      boardId: process.env.MONDAY_CONTACT_BOARD_ID?.trim() || '',
      columns: { ...defaultColumns, ...(overrides.contact || {}) },
    },
  };

  return {
    apiToken,
    apiUrl,
    isConfigured: Boolean(apiToken),
    boards,
  };
}
