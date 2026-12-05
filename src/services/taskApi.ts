import { assertCan, type Action } from "@/lib/permissions";
import { loadTasks, saveTasks } from "@/lib/storage";
import { TASK_LIMIT, type Role, type Space, type Task, type TaskInput } from "@/types/task";

export const API_DELAY_MS = 1000;
export const API_FAILURE_RATE = 0.2;

export class ApiError extends Error {
  constructor(message = "The server didn't respond. Check your connection and try again.") {
    super(message);
    this.name = "ApiError";
  }
}
export class LimitError extends Error {
  constructor() {
    super(`This workspace has reached its limit of ${TASK_LIMIT} tasks.`);
    this.name = "LimitError";
  }
}

/** Every request waits 1s and fails 20% of the time. */
async function simulateRequest(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, API_DELAY_MS));
  if (Math.random() < API_FAILURE_RATE) throw new ApiError();
}

/** Completed tasks free their slot, so only unfinished tasks count toward the limit. */
export const activeCount = (tasks: Task[]): number => tasks.filter((t) => t.status !== "done").length;

const newId = (): string =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const taskApi = {
  async list(space: Space): Promise<Task[]> {
    await simulateRequest();
    return loadTasks(space);
  },

  async create(space: Space, role: Role, input: TaskInput): Promise<Task[]> {
    await simulateRequest();
    assertCan(role, "create");
    const tasks = loadTasks(space);
    if (input.status !== "done" && activeCount(tasks) >= TASK_LIMIT) throw new LimitError();
    const next = [...tasks, { id: newId(), ...input }];
    saveTasks(space, next);
    return next;
  },

  async update(space: Space, role: Role, id: string, patch: Partial<TaskInput>): Promise<Task[]> {
    await simulateRequest();
    const action: Action = patch.title !== undefined || patch.dueDate !== undefined ? "edit" : "changeStatus";
    assertCan(role, action);
    const tasks = loadTasks(space);
    const current = tasks.find((t) => t.id === id);
    if (!current) throw new Error("This task no longer exists.");
    const reopening = current.status === "done" && patch.status !== undefined && patch.status !== "done";
    if (reopening && activeCount(tasks) >= TASK_LIMIT) throw new LimitError();
    const next = tasks.map((t) => (t.id === id ? { ...t, ...patch } : t));
    saveTasks(space, next);
    return next;
  },

  async remove(space: Space, role: Role, id: string): Promise<Task[]> {
    await simulateRequest();
    assertCan(role, "delete");
    const next = loadTasks(space).filter((t) => t.id !== id);
    saveTasks(space, next);
    return next;
  },
};
