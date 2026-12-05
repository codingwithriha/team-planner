"use client";
import { useState } from "react";
import { Check, LayoutGrid, List, Trash2 } from "lucide-react";
import { clearAllData } from "@/lib/storage";
import { TASK_LIMIT, type Layout, type Profile } from "@/types/task";

export default function Settings({ profile, onSave }: { profile: Profile; onSave: (p: Profile) => void }) {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [layout, setLayout] = useState<Layout>(profile.layout);
  const [error, setError] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const field = "mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm";
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Enter your name.");
    if (email && !/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    setError("");
    onSave({ name: name.trim(), email: email.trim(), layout });
  };
  const layoutBtn = (id: Layout, label: string, Icon: typeof List) => (
    <button type="button" onClick={() => setLayout(id)} aria-pressed={layout === id} className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border text-sm font-medium ${layout === id ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-slate-300 text-slate-600"}`}><Icon className="h-4 w-4" aria-hidden /> {label}</button>
  );
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
      <form onSubmit={save} noValidate className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Profile</h2>
        <label className="block text-sm font-medium">Name<input value={name} onChange={(e) => setName(e.target.value)} className={field} /></label>
        <label className="block text-sm font-medium">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} /></label>
        <div><p className="text-sm font-medium">Default task layout</p><div className="mt-1 flex gap-2">{layoutBtn("list", "List", List)}{layoutBtn("board", "Board", LayoutGrid)}</div></div>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"><Check className="h-4 w-4" aria-hidden /> Save settings</button>
      </form>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Plan</h2>
        <p className="mt-1 text-sm text-slate-600">Free plan: {TASK_LIMIT} unfinished tasks per workspace.</p>
      </section>
      <section className="rounded-2xl border border-red-200 bg-white p-5">
        <h2 className="font-semibold text-red-700">Reset data</h2>
        <p className="mt-1 text-sm text-slate-600">Deletes all Personal and Team tasks stored in this browser.</p>
        {confirmReset ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => { clearAllData(); window.location.reload(); }} className="min-h-11 rounded-lg bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700">Yes, delete everything</button>
            <button onClick={() => setConfirmReset(false)} className="min-h-11 rounded-lg border border-slate-300 px-4 text-sm font-medium">Cancel</button>
          </div>
        ) : (
          <button onClick={() => setConfirmReset(true)} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg border border-red-300 px-4 text-sm font-medium text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" aria-hidden /> Reset all tasks</button>
        )}
      </section>
    </div>
  );
}
