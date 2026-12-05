import { CalendarCheck, LayoutDashboard, User, Users, X, Settings } from "lucide-react";
import type { Space } from "@/types/task";

interface Props { space: Space; onSpace: (s: Space) => void; open: boolean; onClose: () => void }

export default function Sidebar({ space, onSpace, open, onClose }: Props) {
  const item = (active: boolean) =>
    `flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition ${
      active ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100"
    }`;
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" onClick={onClose} aria-hidden />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white p-4 transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Sidebar"
      >
        <div className="flex items-center justify-between px-1 py-2">
          <div className="flex items-center gap-2 text-lg font-semibold">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-white"><CalendarCheck className="h-4 w-4" aria-hidden /></span>
            Team Planner
          </div>
          <button onClick={onClose} className="grid h-11 w-11 place-items-center rounded-lg lg:hidden" aria-label="Close menu"><X className="h-5 w-5" /></button>
        </div>
        <nav className="mt-6 space-y-1">
          <div className={item(false)} aria-hidden><LayoutDashboard className="h-4 w-4" /> Dashboard</div>
          <p className="px-3 pb-1 pt-4 text-xs font-medium text-slate-400">Workspaces</p>
          <button className={item(space === "personal")} aria-current={space === "personal"} onClick={() => { onSpace("personal"); onClose(); }}>
            <User className="h-4 w-4" aria-hidden /> Personal Space
          </button>
          <button className={item(space === "team")} aria-current={space === "team"} onClick={() => { onSpace("team"); onClose(); }}>
            <Users className="h-4 w-4" aria-hidden /> Team Space
          </button>
        </nav>
        <div className="mt-auto flex items-center gap-3 rounded-lg border border-slate-200 p-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-sm font-semibold">TP</span>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">Test profile</p><p className="text-xs text-slate-500">Free plan</p></div>
          <Settings className="h-4 w-4 text-slate-400" aria-hidden />
        </div>
      </aside>
    </>
  );
}
