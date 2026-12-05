import { CalendarCheck, LayoutDashboard, Settings, User, Users, X } from "lucide-react";
import type { Profile, View } from "@/types/task";

interface Props { view: View; onView: (v: View) => void; profile: Profile; open: boolean; onClose: () => void }
const initials = (name: string) => name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";

export default function Sidebar({ view, onView, profile, open, onClose }: Props) {
  const items: { id: View; label: string; icon: typeof User }[] = [
    { id: "overview", label: "Dashboard", icon: LayoutDashboard },
    { id: "personal", label: "Personal Space", icon: User },
    { id: "team", label: "Team Space", icon: Users },
  ];
  const cls = (active: boolean) =>
    `relative flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition ${active ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100"}`;
  const go = (v: View) => { onView(v); onClose(); };
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" onClick={onClose} aria-hidden />}
      <aside aria-label="Sidebar" className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white p-4 transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-1 py-2">
          <div className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white shadow-sm"><CalendarCheck className="h-5 w-5" aria-hidden /></span>
            Team Planner
          </div>
          <button onClick={onClose} className="grid h-11 w-11 place-items-center rounded-lg lg:hidden" aria-label="Close menu"><X className="h-5 w-5" /></button>
        </div>
        <nav className="mt-6 space-y-1" aria-label="Main">
          {items.map(({ id, label, icon: Icon }, i) => (
            <div key={id}>
              {i === 1 && <p className="px-3 pb-1 pt-5 text-xs font-medium text-slate-400">Workspaces</p>}
              <button className={cls(view === id)} aria-current={view === id ? "page" : undefined} onClick={() => go(id)}>
                {view === id && <span className="absolute left-0 h-5 w-1 rounded-r bg-indigo-600" aria-hidden />}
                <Icon className="h-4 w-4" aria-hidden /> {label}
              </button>
            </div>
          ))}
        </nav>
        <div className="mt-auto space-y-1">
          <button className={cls(view === "settings")} aria-current={view === "settings" ? "page" : undefined} onClick={() => go("settings")}>
            <Settings className="h-4 w-4" aria-hidden /> Settings
          </button>
          <button onClick={() => go("settings")} className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left transition hover:bg-slate-50">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">{initials(profile.name)}</span>
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{profile.name}</span><span className="block truncate text-xs text-slate-500">{profile.email || "Free plan"}</span></span>
          </button>
        </div>
      </aside>
    </>
  );
}
