export type Space = "personal" | "team";
export type Status = "todo" | "doing" | "done";
export type Role = "owner" | "member" | "guest";

export interface Task {
  id: string;
  title: string;
  dueDate: string; // YYYY-MM-DD
  status: Status;
}
export type TaskInput = Pick<Task, "title" | "dueDate" | "status">;

export const TASK_LIMIT = 5;
export const STATUSES: Status[] = ["todo", "doing", "done"];
export const STATUS_LABEL: Record<Status, string> = { todo: "To do", doing: "Doing", done: "Done" };
export const ROLE_LABEL: Record<Role, string> = { owner: "Owner", member: "Member", guest: "Guest" };

export type View = "overview" | "personal" | "team" | "settings";
export type Layout = "list" | "board";
export interface Profile { name: string; email: string; layout: Layout }
