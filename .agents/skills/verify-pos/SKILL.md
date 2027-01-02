---
name: verify-pos
description: Run deterministic static checks and runtime verification for NokorReach Coffee POS. Use before finishing any feature, bugfix, refactor, or Supabase schema change in this repository.
---

# Verify NokorReach Coffee POS

Follow these verification layers in order whenever changing code or database schema.

## 1. Deterministic Gate (Always Required)

Run the unified verification command from the workspace root:

```bash
npm run check
```

`npm run check` runs all four deterministic checks and must exit `0`:
1. `npm run typecheck` (`tsc --noEmit` with strict flags + generated `src/types/database.ts`)
2. `npm run lint` (`eslint .` enforcing architecture boundaries, banned component `useEffect`/timers/Supabase imports, and shared types)
3. `npm run test` (`vitest run` covering payment, cart, modifier parsing, and inventory invariants)
4. `npm run build` (`vite build` + PWA service worker bundle generation)

If you added or changed business logic (pricing, modifiers, cash/change math, cart merging, stock thresholds, date formatting), add or update unit/invariant tests in `src/utils/__tests__/` before finishing.

## 2. Runtime UI Verification (When UI or User Flows Change)

1. Consult `docs/feature-map.md` to identify every affected screen, modal, and invariant.
2. Start a local server (set `VITE_DEMO_MODE=true` when verifying UI flows without modifying live auth sessions):
   ```bash
   VITE_DEMO_MODE=true npx vite --port 4173
   ```
3. Exercise the changed flow in the browser / Chrome DevTools at tablet landscape dimensions (e.g. `1180x820`):
   - Confirm zero uncaught console or network errors.
   - Confirm prices, quantities, and change amounts render with `tabular-nums` and `៛` formatting.
   - Stop the temporary dev server when done.

## 3. Database & Schema Verification (When Supabase Changes)

1. Apply DDL migrations cleanly and verify columns/constraints via read-only SQL.
2. Regenerate `src/types/database.ts` via Supabase `generate_typescript_types` (`project_id: "rszwaedxzyuydhiuwjee"`, `schemas: ["public"]`) so TypeScript checks match the live database.
3. Run Supabase `get_advisors` (`security` and `performance`) to confirm zero new RLS or schema regressions.
