// ── Diary Entry Types ──

export interface DiaryEntry {
  id: string;
  user_id: string;
  pillar: "financial" | "health" | "knowledge";
  entry_type: string;
  asset_class: string | null;
  entry_date: string;
  amount_thb: number | null;
  notes: string | null;
  data: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface CreateDiaryEntry {
  pillar: "financial" | "health" | "knowledge";
  entry_type: string;
  asset_class?: string | null;
  entry_date: string;
  amount_thb?: number | null;
  notes?: string | null;
  data?: Record<string, unknown>;
}

// ── DCA Task Types ──

export interface DCATask {
  id: string;
  user_id: string;
  day: number;
  month: number; // 0-indexed (JS style)
  year: number;
  ticker: string;
  amount_thb: number;
  done: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateDCATask {
  day: number;
  month: number;
  year: number;
  ticker: string;
  amount_thb: number;
  done?: boolean;
}

// ── User Settings Types ──

export interface UserSettings {
  user_id: string;
  current_age: number;
  retire_age: number;
  passive_income: number;
  dca_budget: number;
  currency: "THB" | "USD";
  language: "th" | "en";
  display_name: string;
  created_at: string;
  updated_at: string;
}

export interface UpdateUserSettings {
  current_age?: number;
  retire_age?: number;
  passive_income?: number;
  dca_budget?: number;
  currency?: "THB" | "USD";
  language?: "th" | "en";
  display_name?: string;
}
