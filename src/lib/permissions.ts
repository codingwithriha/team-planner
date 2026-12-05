import type { Role, Space } from "@/types/task";

export type Action = "create" | "edit" | "changeStatus" | "delete";

const MATRIX: Record<Role, Record<Action, boolean>> = {
  owner: { create: true, edit: true, changeStatus: true, delete: true },
  member: { create: true, edit: true, changeStatus: true, delete: false },
  guest: { create: false, edit: false, changeStatus: false, delete: false },
};

export class PermissionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PermissionError";
  }
}

/** Personal Space ignores team roles: the user is always the owner there. */
export const effectiveRole = (space: Space, role: Role): Role => (space === "personal" ? "owner" : role);

export const can = (role: Role, action: Action): boolean => MATRIX[role][action];

export const denyMessage = (role: Role, action: Action): string =>
  role === "guest"
    ? "Guests have view-only access."
    : `${role === "member" ? "Members" : "Your role"} can't ${action === "delete" ? "delete tasks" : "do this"}. Ask an owner.`;

/** Enforced inside the API layer, so permissions hold even if the UI is bypassed. */
export function assertCan(role: Role, action: Action): void {
  if (!can(role, action)) throw new PermissionError(denyMessage(role, action));
}
