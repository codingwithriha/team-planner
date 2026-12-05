import { Calendar, Check, Lock, Pencil, Trash2 } from "lucide-react";
import { dueInfo } from "@/lib/dates";
import { can, denyMessage } from "@/lib/permissions";
import { STATUSES, STATUS_LABEL, type Role, type Status, type Task } from "@/types/task";

const BADGE: Record<Status, string> = {
  todo: "bg-slate-100 text-slate-700 ring-slate-200",
  doing: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  done: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

export const formatDate = (iso: string): string => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
};

interface Props {
  task: Task; role: Role; disabled: boolean;
  onStatus: (id: string, status: Status) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export default function TaskCard({ task, role, disabled, onStatus, onEdit, onDelete }: Props) {
  const done = task.status === "done";
  const due = dueInfo(task.dueDate, done);
  const canStatus = can(role, "changeStatus"), canEdit = can(role, "edit"), canDelete = can(role, "delete");
  const btn = "grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <li className={`flex flex-col gap-3 rounded-xl border border-slate-200 p-4 shadow-sm sm:flex-row sm:items-center ${done ? "bg-slate-50" : "bg-white"}`}>
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <button
          onClick={() => onStatus(task.id, done ? "todo" : "done")}
          disabled={disabled || !canStatus}
          title={canStatus ? (done ? "Reopen task" : "Mark as done") : denyMessage(role, "changeStatus")}
          aria-label={done ? "Reopen task" : "Mark as done"}
          className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 transition disabled:cursor-not-allowed disabled:opacity-40 ${done ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 hover:border-indigo-500"}`}
        >
          {done && <Check className="h-4 w-4" aria-hidden />}
        </button>
        <div className="min-w-0">
          <p className={`break-words font-medium ${done ? "text-slate-400 line-through" : ""}`}>{task.title}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
            <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" aria-hidden /> {formatDate(task.dueDate)}</span>
            {due && <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${due.tone === "late" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>{due.label}</span>}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 pl-11 sm:pl-0">
        <select
          value={task.status}
          onChange={(e) => onStatus(task.id, e.target.value as Status)}
          disabled={disabled || !canStatus}
          title={canStatus ? "Change status" : denyMessage(role, "changeStatus")}
          aria-label="Change status"
          className={`h-11 rounded-lg px-3 text-sm font-medium ring-1 disabled:cursor-not-allowed disabled:opacity-70 ${BADGE[task.status]}`}
        >
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
        <div className="ml-auto flex gap-2">
          <button onClick={() => onEdit(task)} disabled={disabled || !canEdit} className={btn} aria-label="Edit task" title={canEdit ? "Edit task" : denyMessage(role, "edit")}>
            {canEdit ? <Pencil className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
          </button>
          <button onClick={() => onDelete(task.id)} disabled={disabled || !canDelete} className={`${btn} ${canDelete ? "hover:border-red-200 hover:bg-red-50 hover:text-red-600" : ""}`} aria-label="Delete task" title={canDelete ? "Delete task" : denyMessage(role, "delete")}>
            {canDelete ? <Trash2 className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </li>
  );
}
