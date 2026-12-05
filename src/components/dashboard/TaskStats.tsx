import { TASK_LIMIT, type Task } from "@/types/task";
import { activeCount } from "@/services/taskApi";

export default function TaskStats({ tasks }: { tasks: Task[] }) {
  const by = (s: Task["status"]) => tasks.filter((t) => t.status === s).length;
  const slots = activeCount(tasks);
  const cards = [
    { label: "To do", value: by("todo") },
    { label: "Doing", value: by("doing") },
    { label: "Done", value: by("done") },
    { label: "Slots used", value: `${slots}/${TASK_LIMIT}`, warn: slots >= TASK_LIMIT },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {cards.map((c) => (
        <div key={c.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">{c.label}</p>
          <p className={`mt-1 text-2xl font-semibold ${c.warn ? "text-amber-600" : ""}`}>{c.value}</p>
        </div>
      ))}
    </div>
  );
}
