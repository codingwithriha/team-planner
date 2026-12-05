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
