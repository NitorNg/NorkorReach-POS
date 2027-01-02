# NokorReach Coffee POS — Agent Guidelines

Read [docs/feature-map.md](./docs/feature-map.md) for the user-POV map of screens, modals, hooks, Supabase tables, and domain invariants.

## Mandatory Verification Gate

Before finishing any code change, run:

```bash
npm run check
```

This executes `typecheck`, `lint`, `vitest`, and `vite build`. Do not bypass errors with `@ts-ignore`, `any`, or `eslint-disable`; fix the root cause. For UI flow or database changes, follow `.agents/skills/verify-pos/SKILL.md`.

## Architecture Boundaries (Enforced by ESLint & TypeScript)

- **`src/components/` — Pure Declarative UI**:
  - `useEffect`, imperative timers (`setTimeout`, `setInterval`, `requestAnimationFrame`), and direct Supabase imports are **banned by ESLint** in `src/components/`.
  - Derive computed values during render, run side effects in event handlers, and reset modal state by conditionally mounting (`{isOpen && <Modal />}`).
- **`src/hooks/` & `src/services/` — State, Side Effects & Data Access**:
  - Put Supabase queries/mutations in `src/hooks/` or `src/services/` against the generated `Database` schema (`src/types/database.ts`).
  - Use `useTimeout` and `useWindowKeyDown` from `src/hooks/useBrowser.ts` for timer and keyboard lifecycle management.
- **`src/utils/` & `src/utils/__tests__/` — Pure Domain Logic**:
  - Keep math, parsing, and formatting pure and covered by Vitest unit/invariant tests.
  - When fixing a bug or correcting agent behavior, encode the lesson as a type, ESLint rule, or Vitest test rather than a prose warning.
- **`src/types/` — Shared Domain Models**:
  - Import shared types (`Order`, `OrderItem`, `CartItem`, `MenuItems`, `Category`, `InventoryItem`, `PaymentDetails`, `PaymentDraft`, `ProductAdminRow`) from `src/types`. Redeclaring them locally is banned by ESLint.

## Product & Visual Conventions

- **Currency & Locale**: All stored money values are Cambodian Riel (`៛`, KHR). USD cash input converts at `$1 = 4,000៛` (`USD_TO_KHR`). Format dates and times in `Asia/Phnom_Penh` and use `tabular-nums` on prices, counts, and timestamps.
- **Palette**: Warm espresso and cream — `#2B2119` primary text, `#6B4A35` primary espresso CTA, `#B4532A` terracotta accent, `#8B7B6E` secondary text, `#FAF7F3` / `#F2ECE5` warm surfaces, `#E8E0D7` / `#DFD5CA` borders.
- **Comments**: Do not write narrating comments explaining *what* code does or apologetic comments justifying workarounds. Only comment non-obvious *why*.
