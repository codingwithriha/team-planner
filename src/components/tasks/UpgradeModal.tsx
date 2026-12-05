import { Sparkles, X } from "lucide-react";
import { TASK_LIMIT } from "@/types/task";

export default function UpgradeModal({ label, onClose }: { label: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 sm:items-center sm:p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="upgrade-title" className="w-full rounded-t-2xl bg-white p-6 shadow-xl sm:max-w-md sm:rounded-2xl">
        <div className="flex items-start justify-between">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><Sparkles className="h-5 w-5" aria-hidden /></span>
          <button onClick={onClose} className="grid h-11 w-11 place-items-center rounded-lg hover:bg-slate-100" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <h2 id="upgrade-title" className="mt-2 text-lg font-semibold">{label} is at its task limit</h2>
        <p className="mt-2 text-sm text-slate-600">
          Your Free plan supports {TASK_LIMIT} tasks per workspace. Complete or delete a task to free a slot, or upgrade for unlimited tasks.
        </p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button onClick={onClose} className="min-h-11 rounded-lg border border-slate-300 px-4 text-sm font-medium hover:bg-slate-50">Maybe later</button>
          <button onClick={onClose} className="min-h-11 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700">View plans</button>
        </div>
      </div>
    </div>
  );
}
