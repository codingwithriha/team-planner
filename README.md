# Team Planner

Next.js (App Router) + React + TypeScript + Tailwind + Lucide. Tasks persist in LocalStorage.

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck && npm run lint && npm run build
```

## Deploy to Vercel
1. Push this folder to a GitHub repo.
2. In Vercel: **Add New → Project**, import the repo (framework auto-detected as Next.js; no env vars).
3. Click **Deploy**. Or with the CLI: `npm i -g vercel && vercel --prod`.

## Design decisions
- **Slot rule:** the 5-task limit counts unfinished tasks (To do / Doing). Completing or deleting a task frees a slot; reopening a Done task when full opens the Upgrade modal.
- **Permissions** live in `src/lib/permissions.ts` and are asserted again inside `src/services/taskApi.ts`, so they hold even if the UI is bypassed. Personal Space always acts as Owner.
- **Fake API:** 1s delay, 20% random failure on every call (list, create, update, delete). Failed actions show a Retry that replays the same operation; a busy-lock blocks duplicate submissions.
- **Hydration:** LocalStorage is only read inside effects (via the fake API), never during render.
