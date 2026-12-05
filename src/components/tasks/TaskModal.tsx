"use client";
import { useEffect, useRef, useState } from "react";
import { Loader2, X } from "lucide-react";
import { ErrorState } from "@/components/common/States";
import type { ActionError } from "@/hooks/useTasks";
import { STATUSES, STATUS_LABEL, type Status, type Task, type TaskInput } from "@/types/task";

interface Props {
  task: Task | null; pending: boolean; error: ActionError | null;
  onSubmit: (input: TaskInput) => void; onClose: () => void;
}

export default function TaskModal({ task, pending, error, onSubmit, onClose }: Props) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [dueDate, setDueDate] = useState(task?.dueDate ?? "");
  const [status, setStatus] = useState<Status>(task?.status ?? "todo");
  const [errors, setErrors] = useState<{ title?: string; dueDate?: string }>({});
  const first = useRef<HTMLInputElement>(null);

  useEffect(() => {
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !pending) onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, pending]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    const next: typeof errors = {};
    if (!title.trim()) next.title = "Enter a task title.";
    if (!dueDate) next.dueDate = "Choose a due date.";
    setErrors(next);
    if (Object.keys(next).length === 0) onSubmit({ title: title.trim(), dueDate, status });
  };
  const field = "mt-1 h-11 w-full rounded-lg border bg-white px-3 text-sm";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 sm:items-center sm:p-4" onMouseDown={(e) => { if (e.target === e.currentTarget && !pending) onClose(); }}>
      <form onSubmit={submit} noValidate role="dialog" aria-modal="true" aria-labelledby="task-modal-title" className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:max-w-md sm:rounded-2xl">
        <div className="flex items-center justify-between">
          <h2 id="task-modal-title" className="text-lg font-semibold">{task ? "Edit task" : "New task"}</h2>
          <button type="button" onClick={onClose} disabled={pending} className="grid h-11 w-11 place-items-center rounded-lg hover:bg-slate-100" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-4 space-y-4">
          <label className="block text-sm font-medium">Title
            <input ref={first} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="e.g. Prepare sprint review" aria-invalid={!!errors.title} className={`${field} ${errors.title ? "border-red-400" : "border-slate-300"}`} />
            {errors.title && <span className="mt-1 block text-xs text-red-600">{errors.title}</span>}
          </label>
          <label className="block text-sm font-medium">Due date
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} aria-invalid={!!errors.dueDate} className={`${field} ${errors.dueDate ? "border-red-400" : "border-slate-300"}`} />
            {errors.dueDate && <span className="mt-1 block text-xs text-red-600">{errors.dueDate}</span>}
          </label>
          <label className="block text-sm font-medium">Status
            <select value={status} onChange={(e) => setStatus(e.target.value as Status)} className={`${field} border-slate-300`}>
              {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select>
          </label>
          {error && <ErrorState compact title="Couldn't save the task" message={error.message} onRetry={error.retry} retrying={pending} />}
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} disabled={pending} className="min-h-11 rounded-lg border border-slate-300 px-4 text-sm font-medium hover:bg-slate-50 disabled:opacity-60">Cancel</button>
          <button type="submit" disabled={pending} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-70">
            {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            {pending ? "Saving…" : task ? "Save changes" : "Create task"}
          </button>
        </div>
      </form>
    </div>
  );
}
