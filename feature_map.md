# NokorReach Coffee POS — Feature Map

Complete map of every user-facing feature, route, modal, hook, service, utility, and Supabase table/policy in NokorReach Coffee POS. *(See also the compact quick-reference in [docs/feature-map.md](./docs/feature-map.md) and agent rules in [AGENTS.md](./AGENTS.md).)*

---

## 1. Quick Route & Surface Matrix

| Feature / Surface | Route / Trigger | UI Components (`src/components/`) | Hooks, Services & Utils | Storage & Cache |
| --- | --- | --- | --- | --- |
| **Login & Auth Guard** | `/login` (auto-redirect via `ProtectedRoute`) | `Login.tsx`, `AuthProvider.tsx`, `ProtectedRoute.tsx` | `hooks/useAuth.ts`, `utils/authRole.ts` | Supabase Auth (`persistSession: true`, `autoRefreshToken: true`); clears `menu_v1`, `order_list`, `inventory_items_v1` on sign-out |
| **Demo Mode Bypass** | `VITE_DEMO_MODE=true` env flag | `AuthProvider.tsx`, `ProtectedRoute.tsx`, `Login.tsx`, `Sidebar.tsx` | `hooks/useAuth.ts` (`isDemoMode`) | Skips `/login`, hides Sign Out, grants demo owner access for portfolio deployments |
| **Order Screen & Menu Grid** | `/` | `MenuDashboard.tsx`, `Navbar.tsx`, `MenuItem.tsx`, `Layout.tsx` | `hooks/useMenuItems.ts`, `hooks/useCategory.ts` | `public.products` (`active = true`), `public.category`; `localStorage["menu_v1"]` |
| **Drink Customization Sheet** | Tap any `MenuItem` card on `/` | `SugarModal.tsx` | `utils/orderItemFormat.ts` | Coffee-only expandable Sweetener + Extra Shot (`+2,000៛/shot`, max 4); dynamic Sweetness `0–150%` |
| **Current Order Cart** | Fixed `360px` right sidebar on `/` | `Cart.tsx` | `hooks/useCart.ts`, `utils/cart.ts`, `utils/orderItemFormat.ts` | In-memory cart lines merged by `(id, sugar, extraShots, sweetener)` |
| **Payment Modal (QR & Cash)** | Tap **Confirm** in `Cart` (non-empty) | `PaymentModal.tsx` | `utils/payment.ts`, `hooks/useBrowser.ts` | Prepares `PaymentDetails` (`payment_method`, `qr_bank`, `cash_received`, `change_given`) in KHR (`៛`) |
| **Order Number Picker (`#01–20`)** | After confirming payment, or tapping `#` badge on an active order | `OrderNumberModal.tsx` | `hooks/useCart.ts` (`confirm` mode), `hooks/useOrderHistory.ts` (`edit` mode) | Inserts `public.orders` + `public.order_items`, or updates `orders.order_number` |
| **Active Orders Queue Drawer** | Tap clipboard count badge in `Cart` header | `ActiveOrdersDrawer.tsx`, `ActiveOrderCard.tsx` | `hooks/useOrderHistory.ts`, `hooks/useBrowser.ts` | `public.orders.is_completed`, `localStorage["order_completed_at_v1"]` |
| **Order History** | `/history` (via `Sidebar`) | `OrderHistory.tsx` | `hooks/useOrderHistory.ts`, `utils/orderItemFormat.ts` | `public.orders` joined with `public.order_items`; `localStorage["order_list"]` |
| **Inventory Tracker** | `/inventory` (via `Sidebar`) | `Inventory.tsx`, `UpdateStockModal.tsx` | `hooks/useInventory.ts`, `utils/inventory.ts` | `public.inventory_items`; `localStorage["inventory_items_v1"]` |
| **Owner Dashboard** | `/dashboard` (via `Sidebar`, `owner` role only) | `OwnerDashboard.tsx`, `OwnerRoute.tsx` | `hooks/useAuth.ts`, `hooks/useOwnerGuard.ts`, `utils/authRole.ts` | Verified via `app_metadata.role = 'owner'` and Postgres RPC `verify_owner_access()` |
| **Add Menu Item** | `Sidebar` → **Add Item** | `AddItemModal.tsx` | `services/products.ts` (`createMenuItem`), `hooks/useCategory.ts` | Client-side WebP resize (`<=360px`), uploads to `storage.menu-images` (data-URL fallback), inserts `public.products` |
| **Manage Menu Items** | `Sidebar` → **Manage Items** | `ManageItemsModal.tsx` | `hooks/useManageProducts.ts`, `services/products.ts` | Soft-delete (`products.active = false`) and restore (`active = true`) |

---

## 2. Detailed Feature Breakdown

### Authentication, Roles & Demo Mode
- **Staff Login (`/login`)**: Email & password sign-in (`Login.tsx`) backed by Supabase Auth with session persistence (`persistSession: true`, `autoRefreshToken: true`, `detectSessionInUrl: true` in `src/supabaseClient.ts`). Public sign-up is intentionally omitted; staff accounts are managed in Supabase Dashboard.
- **Route Protection (`ProtectedRoute.tsx`, `src/main.tsx`)**: All POS routes (`/`, `/history`, `/inventory`, `/dashboard`) sit behind `<ProtectedRoute />` so `<Layout />` only fetches menu and order data once authenticated.
- **Role-Based Owner Guard (`OwnerRoute.tsx`, `OwnerDashboard.tsx`, `useOwnerGuard.ts`, `utils/authRole.ts`)**: Distinguishes `"owner"` vs `"staff"` from `user.app_metadata.role` and verifies server-side via Postgres RPC `public.verify_owner_access()`. The **Dashboard** link in `Sidebar.tsx` only renders for owners.
- **Sign Out (`Sidebar.tsx`, `useAuth.ts`)**: Displays the signed-in email and a **Sign Out** button at the bottom of the sidebar; signing out clears cached `menu_v1`, `order_list`, and `inventory_items_v1` from `localStorage`.
- **Portfolio Demo Mode (`VITE_DEMO_MODE=true`)**: Allows deploying a second portfolio/demo Vercel project from the same `main` branch against a separate demo Supabase project—skipping `/login`, hiding **Sign Out**, and enabling the owner dashboard preview automatically.

### Order Screen & Menu Grid (`/`)
- **Category Navigation & Refresh (`Navbar.tsx`, `useCategory.ts`, `useMenuItems.ts`)**: Displays categories from `public.category` and active products (`active = true`) from `public.products`, with instant startup from `localStorage["menu_v1"]` and manual refresh.
- **Full-Card Selection & GPU Press-Droop (`MenuItem.tsx`, `MenuDashboard.tsx`)**: Clicking anywhere on a menu card selects it and highlights it with a `#6B4A35` ring while its customization sheet is open. Uses a single GPU-composited `transform` press transition (`95ms` minimum press window), `React.memo`, `useCallback` handlers, and `decoding="async"` images to prevent re-render lag across the grid.

### Drink Customization Sheet (`SugarModal.tsx`)
- **Coffee-Only Expandable Section**: Hidden by default behind a minimal inline **`^ Expand`** toggle (showing active pills when collapsed if non-default options are chosen). Expanding reveals:
  - **Sweetener**: 4-option segmented bar (`Regular`, `Cream`, `Caramel`, `Vanilla`).
  - **Extra Shot**: Starts as `+ Extra Shot (+2k)` and morphs in-place into a multi-shot stepper (`+1` to `+4 Shots`), automatically adding `+2,000៛` per extra shot to the item's unit price.
- **Dynamic Sweetness (`0%–150%`)**: Available on all drink categories. One 6-pill segmented row (`0%`, `25%`, `50%`, `75%`, `100%`, `Custom`) where tapping **Custom** expands an inline `− / slider / +` bar (`step={5}`, up to `150%`).
- **Split-Price CTA**: Bottom button displays `Add to Order` on the left and the live `{finalUnitPrice}៛` price badge on the right.

### Current Order Cart & Modifier Persistence (`Cart.tsx`, `useCart.ts`, `utils/cart.ts`, `utils/orderItemFormat.ts`)
- **Line Merging & Editing**: Cart lines merge strictly when `(id, sugar, extraShots, sweetener)` match; distinct customizations stay separate. `+` / `−` buttons adjust quantity (auto-removing at `0`), Trash clears the cart, and live total renders in `៛`.
- **Modifier Serialization**: `formatOrderItemPersistedName` appends clean suffixes like `(+2 Shots, Caramel)` to `order_items.name` without altering existing parenthesized names (`Water (L)`, `Mii Cheat (M)`). `parseOrderItemDisplay` parses them back into clean drink titles, `+N Extra Shot(s)` badges, and `Sweetener %` / `Sugar %` labels across `Cart`, `ActiveOrderCard`, and `OrderHistory`.

### Payment Modal — QR & Dual-Currency Cash (`PaymentModal.tsx`, `utils/payment.ts`)
- **QR Flow**: Select **ABA** or **ACLEDA** bank; records `payment_method: "qr"`, `qr_bank`, and `null` cash fields.
- **Cash Flow**:
  - Toggle between **KHR (`៛`)** and **USD (`$`)** (`$1 = 4,000៛`, `USD_TO_KHR`).
  - Quick bill presets (`5,000–100,000៛` or `$1–$50`), touch keypad (`0–9`, `000` for KHR, `.` for USD, backspace, clear), and physical keyboard support (`useWindowKeyDown`).
  - Real-time sufficiency check (`cash_received >= total`), change calculation in `៛` plus USD breakdown hint (e.g. `($2 + 2,000៛)`), or exact shortfall display.
  - Preserves `PaymentDraft` if closed before finalizing.

### Order Stand Number Picker (`OrderNumberModal.tsx`)
- **1–20 Stand Grid**: Opened after confirming payment (`confirm` mode) to create the order in `public.orders` + `public.order_items`, or when tapping the `#` badge on an active order (`edit` mode) to reassign `orders.order_number`.
- **Conflict Prevention**: Disables stand numbers currently held by incomplete orders (`In use`), highlights the active number (`Current`), and allows `Skip Number` / `Remove Number` (`null`).

### Active Orders Queue Drawer (`ActiveOrdersDrawer.tsx`, `ActiveOrderCard.tsx`, `useOrderHistory.ts`)
- **Smooth GPU Slide-Over**: Decoupled fixed backdrop (`transition-opacity`) and drawer panel (`transform-gpu will-change-transform transition-transform`) with `React.memo(ActiveOrderCard)` and cached `Intl.DateTimeFormat` formatters.
- **Filter Tabs**: `All`, `Active`, and `Completed` tabs with live counts and a `Clear completed` action to hide served orders from the live queue without deleting them from history.
- **One-Click Complete + Toast**: Marking an active order complete requires no confirmation and pops up an auto-dismissing toast (`"Order #14 completed successfully!"`) managed via `useTimeout`.
- **Undo Complete Confirmation**: Clicking the completed checkmark on a served order opens an **Undo Completed Order?** confirmation dialog (`Cancel` / `Undo Complete`) before moving it back to active orders.
- **Latest-Completed-First Ordering**: Records completion timestamps in `localStorage["order_completed_at_v1"]` so the most recently completed order always sorts first in the `Completed` section.

### Order History (`/history`, `OrderHistory.tsx`)
- **Date Range & Refresh**: Filters orders by date in `Asia/Phnom_Penh` timezone (defaulting to Today, cached in `localStorage["order_list"]`) with manual refresh.
- **Grid & List Layouts**: Switch between detailed order cards (with per-item modifier lines and payment details) and a compact horizontal table list grouped by day.

### Inventory Tracker (`/inventory`, `Inventory.tsx`, `UpdateStockModal.tsx`, `useInventory.ts`, `utils/inventory.ts`)
- **Stock Overview & Filters**: Summary stat cards (`Items tracked`, clickable `Low stock` and `Out of stock` filters, `Last updated`), category pills (`All`, `Coffee`, `Dairy`, `Syrups & Sugar`, `Matcha & Tea`, `Packaging`), and live text search.
- **Stock Update Modal (3 Modes)**:
  - **Add stock**: Adds a delta to current stock with a live `current + added = new total` preview.
  - **Set stock**: Directly sets stock count and `low_threshold` alert level.
  - **+ New item**: Creates a new tracked item in `public.inventory_items` with category, unit (`kg`, `g`, `L`, `mL`, `pcs`, `bags`, `boxes`), starting stock, and low threshold.

### Menu Administration (`Sidebar.tsx`, `AddItemModal.tsx`, `ManageItemsModal.tsx`, `services/products.ts`)
- **Add Menu Item (`AddItemModal.tsx`)**: Creates a new product (`name`, `price`, `category_id`, `active: true`, `image_url`) and refreshes `menuState`. Includes a picture picker that resizes/compresses selected files to `<=360px` WebP on `<canvas>`, uploads to Supabase Storage `menu-images` (falling back to the compressed WebP data URL if storage upload fails), or accepts a pasted image URL.
- **Manage Items (`ManageItemsModal.tsx`, `useManageProducts.ts`)**: Searchable admin list across all categories plus a **Hidden** tab. Soft-deletes items (`active = false`) with inline confirmation so past orders stay intact, and supports 1-click **Restore** (`active = true`).

---

## 3. Supabase Schema, Storage & Security

- **Database Tables (`public`, typed in `src/types/database.ts`)**:
  - `products` (`id`, `name`, `price`, `category_id`, `active`, `image_url`, `created_at`)
  - `category` (`id`, `name`, `order`, `created_at`)
  - `orders` (`order_id`, `created_at`, `total`, `order_number`, `is_completed`, `payment_method`, `qr_bank`, `cash_received`, `change_given`)
  - `order_items` (`id`, `order_id`, `product_id`, `name`, `price`, `quantity`, `sugar`, `created_at`)
  - `inventory_items` (`id`, `name`, `category`, `quantity`, `unit`, `low_threshold`, `updated_at`)
- **RPC Functions**: `public.is_owner()`, `public.is_staff_or_owner()`, `public.verify_owner_access()`.
- **Storage**: Public `menu-images` bucket with `SELECT`, `INSERT`, and `UPDATE` policies for `authenticated` users.
- **Row Level Security**: Enabled on all 5 `public` tables (`TO authenticated` policies; unauthenticated `anon` reads return 0 rows).

---

## 4. Architecture Boundaries & Invariants

- **`src/components/`**: Pure declarative UI (`useEffect`, imperative timers, and direct Supabase imports are banned by ESLint).
- **`src/hooks/` & `src/services/`**: State, side effects, browser lifecycle (`useTimeout`, `useWindowKeyDown`), and typed Supabase access.
- **`src/utils/` & `src/utils/__tests__/`**: Pure domain logic covered by Vitest (`authRole.test.ts`, `cart.test.ts`, `inventory.test.ts`, `orderItemFormat.test.ts`, `payment.test.ts`).
- **Core Invariants**:
  1. All stored monetary amounts are in Cambodian Riel (`៛`, KHR); USD converts at `$1 = 4,000៛`.
  2. Cash payment conservation: `cash_received >= total` and `cash_received - change_given === total`.
  3. Historical orders are immutable; hiding menu items uses soft delete (`products.active = false`).
  4. All dates and timestamps format in `Asia/Phnom_Penh` with `tabular-nums`.
  5. Incomplete orders never share a stand number (`1–20`).
- **Verification Gate**: `npm run check` (`tsc --noEmit` + `eslint .` + `vitest run` + `vite build`).
