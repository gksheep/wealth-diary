import type { DiaryEntry, CreateDiaryEntry, DCATask, CreateDCATask, UserSettings, UpdateUserSettings } from "./types/diary";

// ── Diary Entries ──

export async function fetchDiaryEntries(filters?: {
  pillar?: string;
  entry_type?: string;
  limit?: number;
}): Promise<DiaryEntry[]> {
  const params = new URLSearchParams();
  if (filters?.pillar) params.set("pillar", filters.pillar);
  if (filters?.entry_type) params.set("entry_type", filters.entry_type);
  if (filters?.limit) params.set("limit", String(filters.limit));
  const res = await fetch(`/api/diary?${params}`);
  if (!res.ok) throw new Error("Failed to fetch diary entries");
  return res.json();
}

export async function createDiaryEntry(entry: CreateDiaryEntry): Promise<DiaryEntry> {
  const res = await fetch("/api/diary", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(entry),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to create diary entry");
  }
  return res.json();
}

export async function deleteDiaryEntry(id: string): Promise<void> {
  const res = await fetch(`/api/diary/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete diary entry");
}

// ── DCA Tasks ──

export async function fetchDCATasks(year: number, month: number): Promise<DCATask[]> {
  const res = await fetch(`/api/dca?year=${year}&month=${month}`);
  if (!res.ok) throw new Error("Failed to fetch DCA tasks");
  return res.json();
}

export async function createDCATask(task: CreateDCATask): Promise<DCATask> {
  const res = await fetch("/api/dca", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task),
  });
  if (!res.ok) throw new Error("Failed to create DCA task");
  return res.json();
}

export async function toggleDCATask(id: string, done: boolean): Promise<DCATask> {
  const res = await fetch(`/api/dca/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ done }),
  });
  if (!res.ok) throw new Error("Failed to update DCA task");
  return res.json();
}

export async function deleteDCATask(id: string): Promise<void> {
  const res = await fetch(`/api/dca/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete DCA task");
}

// ── User Settings ──

export async function fetchSettings(): Promise<UserSettings> {
  const res = await fetch("/api/settings");
  if (!res.ok) throw new Error("Failed to fetch settings");
  return res.json();
}

export async function updateSettings(settings: UpdateUserSettings): Promise<UserSettings> {
  const res = await fetch("/api/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(settings),
  });
  if (!res.ok) throw new Error("Failed to update settings");
  return res.json();
}
