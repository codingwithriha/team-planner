"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, Eye, Plus } from "lucide-react";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/States";
import TaskModal from "@/components/tasks/TaskModal";
import UpgradeModal from "@/components/tasks/UpgradeModal";
import TaskList from "./TaskList";
import TaskStats from "./TaskStats";
import { useTasks } from "@/hooks/useTasks";
import { can, denyMessage } from "@/lib/permissions";
import { activeCount } from "@/services/taskApi";
import { TASK_LIMIT, type Role, type Space, type Status, type Task, type TaskInput } from "@/types/task";

type ModalState = { task: Task | null } | null;

export default function Dashboard() {
  const [space, setSpace] = useState<Space>("personal");
  const [role, setRole] = useState<Role>("owner");
  const [navOpen, setNavOpen] = useState(false);
  const [modal, setModal] = useState<ModalState>(null);
  const [toast, setToast] = useState<string | null>(null);
  const t = useTasks(space, role);
  const label = space === "personal" ? "Personal Space" : "Team Space";

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(id);
  }, [toast]);
  useEffect(() => { setModal(null); }, [space]);

  const done = (msg: string, closeModal = false) => () => { if (closeModal) setModal(null); setToast(msg); };
  const canCreate = can(t.effective, "create");

  const openCreate = () => {
    if (!canCreate || t.pending) return;
    if (activeCount(t.tasks) >= TASK_LIMIT) t.setUpgradeOpen(true);
    else setModal({ task: null });
  };
  const submit = (input: TaskInput) =>
    modal?.task ? t.update(modal.task.id, input, done("Task updated", true)) : t.create(input, done("Task created", true));
  const changeStatus = (id: string, status: Status) => t.update(id, { status }, done("Status updated"));

  const ready = t.loadState === "ready";
  return (
    <div className="min-h-screen">
      <Sidebar space={space} onSpace={setSpace} open={navOpen} onClose={() => setNavOpen(false)} />
      <div className="lg:pl-64">
        <Header space={space} onSpace={setSpace} role={role} onRole={setRole} onMenu={() => setNavOpen(true)} />
        <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold">Welcome back</h1>
              <p className="mt-1 text-sm text-slate-500">You&apos;re in <span className="font-medium text-slate-800">{label}</span>{space === "team" && <> as <span className="font-medium text-slate-800">{role}</span></>}.</p>
            </div>
            <button
              onClick={openCreate}
              disabled={!canCreate || t.pending || !ready}
              title={canCreate ? "Add task" : denyMessage(t.effective, "create")}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <Plus className="h-4 w-4" aria-hidden /> Add task
            </button>
          </div>

          {space === "team" && t.effective === "guest" && (
            <div role="note" className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <Eye className="h-5 w-5 shrink-0" aria-hidden /> View-only access: guests can&apos;t create, edit, change or delete tasks. Switch the test role to try other permissions.
            </div>
          )}
          {space === "team" && t.effective === "member" && (
            <div role="note" className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
              Members can create, edit and update tasks. Deleting is limited to owners.
            </div>
          )}

          {ready && <TaskStats tasks={t.tasks} />}

          {t.actionError && !modal && (
            <ErrorState title="That action failed" message={t.actionError.message} onRetry={t.actionError.retry} retrying={t.pending} />
          )}

          {t.loadState === "loading" && <LoadingState />}
          {t.loadState === "error" && <ErrorState title="Couldn't load tasks" message={t.loadError} onRetry={t.reload} />}
          {ready && t.tasks.length === 0 && <EmptyState canCreate={canCreate} label={label} onCreate={openCreate} />}
          {ready && t.tasks.length > 0 && (
            <TaskList
              tasks={t.tasks}
              role={t.effective}
              disabled={t.pending}
              onStatus={changeStatus}
              onEdit={(task) => setModal({ task })}
              onDelete={(id) => t.remove(id, done("Task deleted"))}
            />
          )}
        </main>
      </div>

      {modal && (
        <TaskModal
          key={modal.task?.id ?? "new"}
          task={modal.task}
          pending={t.pending}
          error={t.actionError}
          onSubmit={submit}
          onClose={() => { t.dismissError(); setModal(null); }}
        />
      )}
      {t.upgradeOpen && <UpgradeModal label={label} onClose={() => t.setUpgradeOpen(false)} />}
      {toast && (
        <div role="status" className="fixed bottom-4 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden /> {toast}
        </div>
      )}
    </div>
  );
}
