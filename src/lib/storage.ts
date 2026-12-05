import type { Space, Status, Task } from "@/types/task";

const keyFor = (space: Space) => `team-planner:tasks:${space}`;
const STATUS_SET: ReadonlySet<string> = new Set<Status>(["todo", "doing", "done"]);

function isTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.title === "string" &&
    typeof v.dueDate === "string" &&
    typeof v.status === "string" &&
    STATUS_SET.has(v.status)
  );
}

/** Safe on the server (returns []) and with missing/corrupt data. */
export function loadTasks(space: Space): Task[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(keyFor(space));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isTask) : [];
  } catch {
    return [];
  }
}

export function saveTasks(space: Space, tasks: Task[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(keyFor(space), JSON.stringify(tasks));
  } catch {
    throw new Error("Couldn't save to browser storage. Check that storage is enabled.");
  }
}

import type { Profile } from "@/types/task";
const PROFILE_KEY = "team-planner:profile";
export const DEFAULT_PROFILE: Profile = { name: "Alex Morgan", email: "alex@example.com", layout: "list" };

export function loadProfile(): Profile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  try {
    const p: unknown = JSON.parse(window.localStorage.getItem(PROFILE_KEY) ?? "null");
    if (typeof p === "object" && p !== null) {
      const v = p as Record<string, unknown>;
      return {
        name: typeof v.name === "string" && v.name.trim() ? v.name : DEFAULT_PROFILE.name,
        email: typeof v.email === "string" ? v.email : DEFAULT_PROFILE.email,
        layout: v.layout === "board" ? "board" : "list",
      };
    }
  } catch { /* fall through to defaults */ }
  return DEFAULT_PROFILE;
}
export function saveProfile(profile: Profile): void {
  try { window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch { throw new Error("Couldn't save settings."); }
}
export function clearAllData(): void {
  (["personal", "team"] as const).forEach((s) => window.localStorage.removeItem(keyFor(s)));
}
