export const STAGES = ["New", "Qualified", "Proposal", "Negotiation", "Won", "Lost"] as const;
export const OPEN_STAGES = ["New", "Qualified", "Proposal", "Negotiation"] as const;
export const STATUSES = ["Lead", "Qualified", "Customer"] as const;

export type Stage = (typeof STAGES)[number];
export type Status = (typeof STATUSES)[number];

export interface Organization {
  id: number;
  name: string;
  industry: string | null;
  website: string | null;
  created_at: string;
}

export interface Contact {
  id: number;
  name: string;
  email: string;
  organization_id: number | null;
  organization_name: string | null;
  status: Status;
  created_at: string;
}

export interface Deal {
  id: number;
  name: string;
  organization_id: number;
  organization_name: string;
  stage: Stage;
  value: number;
  close_date: string;
  created_at: string;
}

export interface Dashboard {
  open_deal_count: number;
  open_pipeline_value: number;
  won_this_month: number;
  won_this_month_count: number;
  pipeline_by_stage: { stage: Stage; value: number; count: number }[];
  won_by_month: { month: string; value: number }[];
}

/** Field name -> message, from a 422 response. */
export type FieldErrors = Record<string, string>;

export class ValidationError extends Error {
  constructor(public fields: FieldErrors) {
    super("Some fields need attention");
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (response.status === 422) {
    const body = await response.json();
    const fields: FieldErrors = {};
    for (const error of body.detail ?? []) {
      const field = String(error.loc?.[error.loc.length - 1] ?? "form");
      fields[field] ??= cleanMessage(error.msg);
    }
    throw new ValidationError(fields);
  }
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.json();
}

function cleanMessage(message: string): string {
  // Pydantic messages like "value is not a valid email address: An email address must have an @-sign."
  const text = message.replace(/^Value error, /, "").replace(/^value is not a valid email address: /, "");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const post = <T>(path: string, body: unknown) =>
  request<T>(path, { method: "POST", body: JSON.stringify(body) });

export const api = {
  organizations: () => request<Organization[]>("/api/organizations"),
  contacts: () => request<Contact[]>("/api/contacts"),
  deals: () => request<Deal[]>("/api/deals"),
  dashboard: () => request<Dashboard>("/api/dashboard"),
  addOrganization: (body: unknown) => post<Organization>("/api/organizations", body),
  addContact: (body: unknown) => post<Contact>("/api/contacts", body),
  addDeal: (body: unknown) => post<Deal>("/api/deals", body),
};
