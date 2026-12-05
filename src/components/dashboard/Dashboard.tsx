"use client";
import { useEffect, useState } from "react";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import Overview from "./Overview";
import Settings from "./Settings";
import Workspace from "./Workspace";
import { DEFAULT_PROFILE, loadProfile, saveProfile } from "@/lib/storage";
import type { Profile, Role, View } from "@/types/task";

export default function Dashboard() {
  const [view, setView] = useState<View>("overview");
  const [role, setRole] = useState<Role>("owner");
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [navOpen, setNavOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => { setProfile(loadProfile()); }, []); // client-only: avoids hydration mismatch
  useEffect(() => {
    if (!saved) return;
    const id = setTimeout(() => setSaved(false), 2500);
    return () => clearTimeout(id);
  }, [saved]);

  const save = (p: Profile) => {
    setProfile(p);
    try { saveProfile(p); setSaved(true); } catch { /* storage unavailable: change applies for this session only */ }
  };

  return (
    <div className="min-h-screen">
      <Sidebar view={view} onView={setView} profile={profile} open={navOpen} onClose={() => setNavOpen(false)} />
      <div className="lg:pl-64">
        <Header view={view} onView={setView} role={role} onRole={setRole} onMenu={() => setNavOpen(true)} />
        <main className="mx-auto max-w-4xl px-4 py-6 sm:px-8">
          {view === "overview" && <Overview name={profile.name} onOpen={setView} />}
          {(view === "personal" || view === "team") && <Workspace key={view} space={view} role={role} name={profile.name} layout={profile.layout} />}
          {view === "settings" && <Settings key={profile.name + profile.email + profile.layout} profile={profile} onSave={save} />}
        </main>
      </div>
      {saved && <div role="status" className="fixed bottom-4 left-1/2 z-[60] -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white shadow-lg">Settings saved</div>}
    </div>
  );
}
