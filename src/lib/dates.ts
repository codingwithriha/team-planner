export const todayISO = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export interface Due { label: string; tone: "late" | "soon" }
export function dueInfo(iso: string, done: boolean): Due | null {
  if (done) return null;
  const today = todayISO();
  if (iso < today) return { label: "Overdue", tone: "late" };
  if (iso === today) return { label: "Due today", tone: "soon" };
  const diff = Math.round((new Date(iso).getTime() - new Date(today).getTime()) / 864e5);
  return diff <= 3 ? { label: `Due in ${diff}d`, tone: "soon" } : null;
}
