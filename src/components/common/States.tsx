import { AlertTriangle, ClipboardList, Loader2, Plus, RotateCw } from "lucide-react";

export function LoadingState() {
  return (
    <div role="status" aria-live="polite" className="space-y-3">
      <p className="flex items-center gap-2 text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading tasks…
      </p>
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-[76px] animate-pulse rounded-xl border border-slate-200 bg-white" />
      ))}
    </div>
  );
}

interface ErrorProps {
  title: string;
  message: string;
  onRetry: () => void;
  retrying?: boolean;
  compact?: boolean;
}
export function ErrorState({ title, message, onRetry, retrying, compact }: ErrorProps) {
  return (
    <div
      role="alert"
      className={`flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center ${compact ? "" : "sm:p-5"}`}
    >
      <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-red-900">{title}</p>
        <p className="text-sm text-red-800">{message}</p>
      </div>
      <button
        onClick={onRetry}
        disabled={retrying}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-white px-4 text-sm font-medium text-red-800 ring-1 ring-red-300 transition hover:bg-red-100 disabled:opacity-60"
      >
        <RotateCw className={`h-4 w-4 ${retrying ? "animate-spin" : ""}`} aria-hidden /> Retry
      </button>
    </div>
  );
}

export function EmptyState({ canCreate, label, onCreate }: { canCreate: boolean; label: string; onCreate: () => void }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <ClipboardList className="mx-auto h-8 w-8 text-slate-400" aria-hidden />
      <h3 className="mt-3 text-base font-semibold">No tasks in {label} yet</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
        {canCreate ? "Add your first task to start planning this workspace." : "Nothing here yet. Guests can view tasks but not add them."}
      </p>
      {canCreate && (
        <button onClick={onCreate} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700">
          <Plus className="h-4 w-4" aria-hidden /> Add task
        </button>
      )}
    </div>
  );
}
