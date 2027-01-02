# NokorReach Coffee POS — Feature Map

User-POV map of every screen, drawer, and modal, giving humans and coding agents a shared vocabulary plus the core invariants that must always hold.

## Routes & Screens

| User Name / Common Aliases | Route / Trigger | UI Components (`src/components/`) | Hooks, Services & Utils | Supabase & Cache |
| --- | --- | --- | --- | --- |
| **Login** *(Sign in)* | `/login` (or unauthenticated redirect via `ProtectedRoute`) | `Login.tsx`, `ProtectedRoute.tsx`, `AuthProvider.tsx` | `hooks/useAuth.ts` (`isDemoMode` bypasses auth when `VITE_DEMO_MODE=true`) | Supabase Auth (Email + Password; `app_metadata.role` = `"owner"` or `"staff"`); clears `menu_v1`, `order_list`, `inventory_items_v1` on sign-out |
| **Order Screen / Menu** *(POS home, drink grid, category tabs)* | `/` | `MenuDashboard.tsx`, `Navbar.tsx`, `MenuItem.tsx`, `Layout.tsx` | `hooks/useMenuItems.ts`, `hooks/useCategory.ts` | `public.products` (`active = true`), `public.category`; `localStorage["menu_v1"]` |
| **Drink Customization Sheet** *(sugar popup, sweetness bottom sheet, extra shot picker)* | Tap any `MenuItem` on `/` | `SugarModal.tsx` | `utils/orderItemFormat.ts` | Coffee category unlocks Sweetener (`Regular`, `Cream`, `Caramel`, `Vanilla`) + Extra Shots (`+2,000៛` each, max 4); all drinks have Sweetness `0–150%` |
| **Current Order Sidebar** *(cart, right sidebar)* | Fixed `360px` right column on `/` | `Cart.tsx` | `hooks/useCart.ts`, `utils/cart.ts`, `utils/orderItemFormat.ts` | In-memory cart lines merged by `(id, sugar, extraShots, sweetener)` |
| **Payment Modal** *(split receipt checkout, direct ABA / ACLEDA / Cash / Mixed / Pending / Staff)* | Tap **Confirm** in `Cart` (when cart non-empty) | `PaymentModal.tsx` | `utils/payment.ts`, `hooks/useBrowser.ts` | Left tilted thermal receipt + right direct actions (`ABA`, `ACLEDA`, exact `Cash`, `Mixed` cash+QR split, `Pending Order` → Order `#`; `Staff` saves immediately at `0៛` with no Order `#`) |
| **Order Number Modal** *(stand number picker `#01–20`)* | After confirming payment, or tapping `#` badge on an active order | `OrderNumberModal.tsx` | `hooks/useCart.ts` (`confirm` mode), `hooks/useOrderHistory.ts` (`edit` mode) | Inserts into `public.orders` + `public.order_items` (or updates `orders.order_number`) |
| **Active Orders Drawer** *(live queue, unpaid pending tabs, customer notes, settle payment)* | Tap clipboard badge next to `Current Order` in `Cart` | `ActiveOrdersDrawer.tsx`, `ActiveOrderCard.tsx`, `PaymentModal.tsx` (`settle` mode) | `hooks/useOrderHistory.ts`, `utils/orders.ts`, `hooks/useBrowser.ts` | `public.orders` (`is_completed`, `payment_method = 'pending'`, `customer_note`); unpaid tabs persist across days & are protected from `Clear completed` |
| **Order History** *(past orders, grid/list toggle, date picker)* | `/history` (via `Sidebar`) | `OrderHistory.tsx` | `hooks/useOrderHistory.ts`, `utils/orderItemFormat.ts` | `public.orders` joined with `public.order_items`; `localStorage["order_list"]` (today's cache) |
| **Inventory** *(stock tracker, low/out filters, stock modal)* | `/inventory` (via `Sidebar`) | `Inventory.tsx`, `UpdateStockModal.tsx` | `hooks/useInventory.ts`, `utils/inventory.ts` | `public.inventory_items`; `localStorage["inventory_items_v1"]` |
| **Owner Dashboard** *(owner analytics, date range picker, cash reconciliation)* | `/dashboard` (via `Sidebar`, visible to `owner` only) | `OwnerDashboard.tsx`, `OwnerRoute.tsx`, `dashboard/*` | `hooks/useAuth.ts`, `hooks/useOwnerGuard.ts`, `hooks/useOwnerAnalytics.ts`, `utils/authRole.ts`, `utils/analytics.ts` | Enforced via `app_metadata.role = 'owner'` and Postgres `public.is_owner()` / `public.verify_owner_access()`; reads `orders`, `order_items`, `products`, `category`, `inventory_items` |
| **Add Menu Item** *(new drink modal, picture uploader)* | `Sidebar` → **Add Item** | `AddItemModal.tsx` | `services/products.ts` (`createMenuItem`), `hooks/useCategory.ts` | Resizes image to `<=360px` WebP (`storage.menu-images`), inserts `public.products` (`active = true`) |
| **Manage Items** *(delete/hide & restore menu items)* | `Sidebar` → **Manage Items** | `ManageItemsModal.tsx` | `hooks/useManageProducts.ts`, `services/products.ts` | Soft-deletes via `public.products.active = false`; restores via `active = true` |

## Core System Invariants

1. **Single Monetary Unit in Storage (KHR `៛`)**: Every persisted money column (`products.price`, `orders.total`, `orders.cash_received`, `orders.change_given`, `order_items.price`) is stored in **Cambodian Riel (`៛`)**. USD cash input converts at **`$1 = 4,000៛`** (`USD_TO_KHR` in `src/utils/payment.ts`) before persistence.
2. **Cash Accounting Conservation**: Whenever a cash payment is confirmed (`isSufficient === true`), `cash_received >= total` and `cash_received - change_given === total`.
3. **Historical Order Immutability & Soft Delete**: `order_items` persists its own formatted `name` and `price` snapshot. Hiding a menu item (`products.active = false`) removes it from `useMenuItems` without breaking historical orders in `OrderHistory` or `ActiveOrdersDrawer`.
4. **Phnom Penh Timezone**: All user-facing dates, day groupings, and timestamps format in `Asia/Phnom_Penh`.
5. **Active Order Stand Uniqueness**: Stand numbers `1..20` currently assigned to incomplete orders (`!is_completed`) cannot be double-assigned in `OrderNumberModal`.
