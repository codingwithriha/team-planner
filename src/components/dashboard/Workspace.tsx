"use client";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Eye, LayoutGrid, List, Plus, Search } from "lucide-react";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/States";
import TaskModal from "@/components/tasks/TaskModal";
import UpgradeModal from "@/components/tasks/UpgradeModal";
import TaskList from "./TaskList";
import TaskStats from "./TaskStats";
import { useTasks } from "@/hooks/useTasks";
import { can, denyMessage } from "@/lib/permissions";
import { activeCount } from "@/services/taskApi";
import { STATUSES, STATUS_LABEL, TASK_LIMIT, type Layout, type Role, type Space, type Status, type Task, type TaskInput } from "@/types/task";

interface Props { space: Space; role: Role; name: string; layout: Layout }

export default function Workspace({ space, role, name, layout: initialLayout }: Props) {
  const t = useTasks(space, role);
  const [modal, setModal] = useState<{ task: Task | null } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [layout, setLayout] = useState<Layout>(initialLayout);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Status | "all">("all");
  const label = space === "personal" ? "Personal Space" : "Team Space";
  const canCreate = can(t.effective, "create");
  const ready = t.loadState === "ready";

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(id);
  }, [toast]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return t.tasks
      .filter((x) => (!q || x.title.toLowerCase().includes(q)) && (layout === "board" || filter === "all" || x.status === filter))
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [t.tasks, query, filter, layout]);

  const done = (msg: string, close = false) => () => { if (close) setModal(null); setToast(msg); };
  const openCreate = () => {
    if (!canCreate || t.pending) return;
    if (activeCount(t.tasks) >= TASK_LIMIT) t.setUpgradeOpen(true); else setModal({ task: null });
  };
  const submit = (input: TaskInput) =>
    modal?.task ? t.update(modal.task.id, input, done("Task updated", true)) : t.create(input, done("Task created", true));
  const listProps = {
    role: t.effective, disabled: t.pending,
    onStatus: (id: string, status: Status) => t.update(id, { status }, done("Status updated")),
    onEdit: (task: Task) => setModal({ task }),
    onDelete: (id: string) => t.remove(id, done("Task deleted")),
  };
  const seg = (on: boolean) => `min-h-11 rounded-lg px-3 text-sm font-medium transition ${on ? "bg-slate-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{label}</h1>
          <p className="mt-1 text-sm text-slate-500">{name}{space === "team" && <>, acting as <span className="font-medium text-slate-800">{role}</span></>}</p>
        </div>
        <button onClick={openCreate} disabled={!canCreate || t.pending || !ready} title={canCreate ? "Add task" : denyMessage(t.effective, "create")}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
          <Plus className="h-4 w-4" aria-hidden /> Add task
        </button>
      </div>

      {space === "team" && t.effective === "guest" && (
        <div role="note" className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <Eye className="h-5 w-5 shrink-0" aria-hidden /> View-only access: guests can&apos;t create, edit, change or delete tasks. Switch the test role to try other permissions.
        </div>
      )}
      {space === "team" && t.effective === "member" && (
        <div role="note" className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">Members can create, edit and update tasks. Deleting is limited to owners.</div>
      )}

      {ready && <TaskStats tasks={t.tasks} />}
      {t.actionError && !modal && <ErrorState title="That action failed" message={t.actionError.message} onRetry={t.actionError.retry} retrying={t.pending} />}

      {ready && t.tasks.length > 0 && (
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search tasks</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tasks" className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm" />
          </label>
          <div className="flex flex-wrap gap-2">
            {layout === "list" && (["all", ...STATUSES] as const).map((s) => (
              <button key={s} onClick={() => setFilter(s)} aria-pressed={filter === s} className={seg(filter === s)}>{s === "all" ? "All" : STATUS_LABEL[s]}</button>
            ))}
            <div className="ml-auto flex gap-1 rounded-lg bg-slate-100 p-1">
              <button onClick={() => setLayout("list")} aria-label="List view" aria-pressed={layout === "list"} className={`grid h-9 w-11 place-items-center rounded-md ${layout === "list" ? "bg-white shadow-sm" : "text-slate-500"}`}><List className="h-4 w-4" /></button>
              <button onClick={() => setLayout("board")} aria-label="Board view" aria-pressed={layout === "board"} className={`grid h-9 w-11 place-items-center rounded-md ${layout === "board" ? "bg-white shadow-sm" : "text-slate-500"}`}><LayoutGrid className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
      )}

      {t.loadState === "loading" && <LoadingState />}
      {t.loadState === "error" && <ErrorState title="Couldn't load tasks" message={t.loadError} onRetry={t.reload} />}
      {ready && t.tasks.length === 0 && <EmptyState canCreate={canCreate} label={label} onCreate={openCreate} />}
      {ready && t.tasks.length > 0 && visible.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No tasks match your search or filter.</p>}
      {ready && visible.length > 0 && layout === "list" && <TaskList tasks={visible} {...listProps} />}
      {ready && t.tasks.length > 0 && layout === "board" && (
        <div className="grid gap-4 md:grid-cols-3">
          {STATUSES.map((s) => {
            const col = visible.filter((x) => x.status === s);
            return (
              <section key={s} className="rounded-2xl bg-slate-100/70 p-3">
                <h2 className="mb-3 flex items-center justify-between px-1 text-sm font-semibold">{STATUS_LABEL[s]}<span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-500">{col.length}</span></h2>
                {col.length ? <TaskList tasks={col} {...listProps} /> : <p className="px-1 py-6 text-center text-sm text-slate-400">Nothing here</p>}
              </section>
            );
          })}
        </div>
      )}

      {modal && <TaskModal key={modal.task?.id ?? "new"} task={modal.task} pending={t.pending} error={t.actionError} onSubmit={submit} onClose={() => { t.dismissError(); setModal(null); }} />}
      {t.upgradeOpen && <UpgradeModal label={label} onClose={() => t.setUpgradeOpen(false)} />}
      {toast && (
        <div role="status" className="fixed bottom-4 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden /> {toast}
        </div>
      )}
    </div>
  );
}
