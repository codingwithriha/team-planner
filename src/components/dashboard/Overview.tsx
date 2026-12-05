"use client";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, User, Users } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/common/States";
import { dueInfo, todayISO } from "@/lib/dates";
import { activeCount, taskApi } from "@/services/taskApi";
import { formatDate } from "./TaskCard";
import { TASK_LIMIT, type Space, type Task, type View } from "@/types/task";

type Data = Record<Space, Task[]>;
const NAMES: Record<Space, string> = { personal: "Personal Space", team: "Team Space" };

export default function Overview({ name, onOpen }: { name: string; onOpen: (v: View) => void }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setData(null); setError("");
    try {
      const [personal, team] = await Promise.all([taskApi.list("personal"), taskApi.list("team")]);
      setData({ personal, team });
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong."); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const first = name.split(" ")[0] ?? name;
  const today = todayISO();
  const all = data ? (["personal", "team"] as Space[]).flatMap((s) => data[s].map((t) => ({ ...t, space: s }))) : [];
  const open = all.filter((t) => t.status !== "done").sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const overdue = open.filter((t) => t.dueDate < today).length;
  const dueToday = open.filter((t) => t.dueDate === today).length;
  const chip = (tone: "late" | "soon") => `rounded-full px-2 py-0.5 text-xs font-medium ${tone === "late" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back, {first}</h1>
        <p className="mt-1 text-sm text-slate-500">{data ? `${open.length} open tasks, ${overdue} overdue, ${dueToday} due today` : "Here's where your work stands."}</p>
      </div>
      {!data && !error && <LoadingState />}
      {error && <ErrorState title="Couldn't load your dashboard" message={error} onRetry={load} />}
      {data && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {(["personal", "team"] as Space[]).map((s) => {
              const list = data[s], done = list.filter((t) => t.status === "done").length;
              const pct = list.length ? Math.round((done / list.length) * 100) : 0;
              const Icon = s === "personal" ? User : Users;
              return (
                <section key={s} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="flex items-center gap-2 font-semibold"><Icon className="h-4 w-4 text-indigo-600" aria-hidden /> {NAMES[s]}</h2>
                    <button onClick={() => onOpen(s)} className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-800">Open <ArrowRight className="h-4 w-4" aria-hidden /></button>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between text-sm text-slate-500"><span>{done} of {list.length} done</span><span>{activeCount(list)}/{TASK_LIMIT} slots used</span></div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${pct}%` }} /></div>
                </section>
              );
            })}
          </div>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold">Needs attention</h2>
            {open.length === 0 ? <p className="mt-2 text-sm text-slate-500">You&apos;re all caught up. Nothing is open in either workspace.</p> : (
              <ul className="mt-3 divide-y divide-slate-100">
                {open.slice(0, 6).map((t) => {
                  const due = dueInfo(t.dueDate, false);
                  return (
                    <li key={t.id}>
                      <button onClick={() => onOpen(t.space)} className="flex min-h-11 w-full items-center gap-3 py-3 text-left hover:opacity-80">
                        <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{t.title}</span><span className="text-xs text-slate-500">{NAMES[t.space]}, {formatDate(t.dueDate)}</span></span>
                        {due && <span className={chip(due.tone)}>{due.label}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
