import { Menu, User, Users } from "lucide-react";
import { ROLE_LABEL, type Role, type Space } from "@/types/task";

interface Props { space: Space; onSpace: (s: Space) => void; role: Role; onRole: (r: Role) => void; onMenu: () => void }

export default function Header({ space, onSpace, role, onRole, onMenu }: Props) {
  const tab = (active: boolean) =>
    `inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition sm:flex-none ${active ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`;
  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-8">
      <button onClick={onMenu} className="grid h-11 w-11 place-items-center rounded-lg border border-slate-200 lg:hidden" aria-label="Open menu"><Menu className="h-5 w-5" /></button>
      <div role="tablist" aria-label="Workspace" className="flex min-w-0 flex-1 gap-1 rounded-xl bg-slate-100 p-1 sm:flex-none">
        <button role="tab" aria-selected={space === "personal"} onClick={() => onSpace("personal")} className={tab(space === "personal")}><User className="h-4 w-4" aria-hidden /> Personal</button>
        <button role="tab" aria-selected={space === "team"} onClick={() => onSpace("team")} className={tab(space === "team")}><Users className="h-4 w-4" aria-hidden /> Team</button>
      </div>
      {space === "team" && (
        <label className="ml-auto flex items-center gap-2 text-sm text-slate-600">
          Test role
          <select value={role} onChange={(e) => onRole(e.target.value as Role)} className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800">
            {(Object.keys(ROLE_LABEL) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
          </select>
        </label>
      )}
    </header>
  );
}
