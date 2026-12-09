# Shopzy — Full-Stack Next.js E-Commerce Capstone

A production-ready Next.js App Router e-commerce storefront and admin operations console backed by MongoDB and Mongoose, Auth.js (Credentials + Google), Zustand persistent cart/wishlist state with server-side DB cart synchronization, Zod + React Hook Form validation, and a strict Cash on Delivery (COD) order-status state machine and revenue ledger.

---

## Features

### Customer Storefront & Account
- **Home & Merchandising**: Hero showcase, category cards, featured picks, and new arrivals with Incremental Static Regeneration (ISR).
- **Catalog Filtering & Search**: Server-side MongoDB filtering across `search`, `category`, `subCategory`, `brand`, `minPrice`, `maxPrice`, `sort` (`newest`, `price_asc`, `price_desc`, `rating`), and `page`.
- **Category Routes**: Dynamic `/categories/[...slug]` routes supporting category and subcategory paths from live DB inventory.
- **Product Detail**: Image gallery, variant selector, stock-clamped quantity selector, wishlist toggle, `<Suspense>`-streamed verified-purchase reviews, and related products.
- **Persistent Cart & DB Sync**: Guest cart persisted in `localStorage` via Zustand; seamlessly merged with MongoDB `Cart` on login and synced on every mutation while authenticated.
- **Wishlist**: Client-side persistent wishlist (`/wishlist`) with toggle on product cards and detail pages.
- **Cash on Delivery Checkout**: RHF + Zod shipping address form; server-side price/stock re-verification directly from DB cart, atomic stock decrement, and order confirmation page.
- **Order Tracking & Self-Service**: Status filter tabs (`/orders`), full `statusHistory` timeline (`/orders/[id]`), reason-required Cancel (`PENDING`/`CONFIRMED`) and Return Request (`DELIVERED` within 7 days).
- **Verified Buyer Reviews**: Restricted to users with a `DELIVERED` order containing the product; one review per user per product; edit/delete own review with automatic `Product.rating` and `Product.numReviews` recalculation.

### Admin Operations Console (`/admin`)
- **Distinct Dark Admin Theme**: Role-gated at both layout/page level and every Server Action / Route Handler (`requireAdmin()`). Non-admins see an Access Denied page; guests redirect to `/login`.
- **Dashboard (`/admin`)**: MongoDB aggregation-powered order status pipeline counts, net Revenue Ledger cards (Today, Yesterday, This Week from Monday 00:00, Last Full Week, This Month, All-Time), low-stock alerts (`stock <= 5`), and recent orders.
- **Order Management (`/admin/orders`)**: Defaults to `PENDING` tab, full status tabs, search by order number or customer email, pagination, and transition controls strictly driven by `src/lib/order-status.ts`.
- **Product Management (`/admin/products`)**: Search, category filter, pagination, Add Product (RHF + Zod + Server Action), Edit Product (`.bind(null, id)`), and smart delete (soft-archives `isActive: false` when product has order history).

---

## Tech Stack
- **Framework**: Next.js 15 (App Router, Server Components, Server Actions, Route Handlers)
- **Language**: TypeScript (`strict: true`)
- **Styling**: Tailwind CSS v4
- **Database & ODM**: MongoDB + Mongoose
- **Authentication**: Auth.js (`next-auth@5`) — Credentials (bcrypt) + Google OAuth
- **Client State**: Zustand (`persist` with `localStorage`)
- **Forms & Validation**: React Hook Form + `@hookform/resolvers` + Zod (shared client/server schemas)

---

## Setup & Environment Variables

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example` (never commit `.env.local`, and never put secrets in `NEXT_PUBLIC_*`):
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/ecom_nextjs
   AUTH_SECRET=your-long-random-auth-secret
   NEXTAUTH_URL=http://localhost:3000
   AUTH_GOOGLE_ID=your-google-oauth-client-id
   AUTH_GOOGLE_SECRET=your-google-oauth-client-secret
   STORE_TIMEZONE=Asia/Kolkata
   ```

3. Seed MongoDB from `product.json` and create the test accounts:
   ```bash
   npm run seed
   ```

4. Run development or production server:
   ```bash
   npm run dev
   # or
   npm run build && npm run start
   ```

---

## Test Credentials (Seeded via `scripts/seed.ts`)

For **Shopzy** branding, the store logo lives at `public/images/logo.svg`.

- **Admin Account**:
  - Email: `admin@ecomstore.test`
  - Password: `Admin@12345`
- **Customer Account**:
  - Email: `customer@ecomstore.test`
  - Password: `User@12345`

---

## Order Status State Machine (`src/lib/order-status.ts`)

Defined once in `src/lib/order-status.ts` and shared by server validation and UI action rendering:

| Current Status | Allowed Next Status | Permitted Role | Reason Required | Side Effects |
|---|---|---|---|---|
| `PENDING` | `CONFIRMED` | `ADMIN` | No | Appends `statusHistory` |
| `PENDING` | `REJECTED` | `ADMIN` | Yes | Restores stock, appends `statusHistory` |
| `PENDING` | `CANCELLED` | `USER`, `ADMIN` | Yes | Restores stock, appends `statusHistory` |
| `CONFIRMED` | `SHIPPED` | `ADMIN` | No | Appends `statusHistory` |
| `CONFIRMED` | `REJECTED` | `ADMIN` | Yes | Restores stock, appends `statusHistory` |
| `CONFIRMED` | `CANCELLED` | `USER`, `ADMIN` | Yes | Restores stock, appends `statusHistory` |
| `SHIPPED` | `DELIVERED` | `ADMIN` | No | Sets `deliveredAt`, creates `RevenueEntry (SALE)` |
| `DELIVERED` | `RETURN_REQUESTED` | `USER` (within 7 days of `deliveredAt`) | Yes | Appends `statusHistory` |
| `RETURN_REQUESTED` | `RETURNED` | `ADMIN` | No | Restores stock, creates `RevenueEntry (REFUND)` |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | `ADMIN` | Yes | Appends `statusHistory` |
| `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED` | *(Terminal)* | — | — | No further transitions permitted |

All transitions use an atomic conditional update (`findOneAndUpdate({ _id, status: currentStatus }, ...)`) and reject invalid, unauthorized, or out-of-window transitions with `403`/`409`/`400`.

---

## Revenue Ledger Rules (`src/models/RevenueEntry.ts`, `src/lib/date-ranges.ts`)

- `DELIVERED` → inserts `RevenueEntry { type: "SALE", amount: +order.total }`.
- `RETURNED` → inserts `RevenueEntry { type: "REFUND", amount: -order.total }`.
- `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, `REJECTED`, `RETURN_REQUESTED`, and `RETURN_REJECTED` **never** generate revenue entries.
- Dashboard metrics are computed via MongoDB `$facet` / `$group` aggregations over `RevenueEntry.createdAt` using consistent timezone boundaries (`STORE_TIMEZONE`, weeks starting Monday `00:00`).

---

## State Management Architecture

- **Why Zustand for Cart & Wishlist**: Cart and wishlist items need instant, synchronous client updates across isolated interactive islands (navbar badge, quick-add buttons, product detail controls, cart drawer/page) with built-in `localStorage` persistence (`zustand/middleware` `persist`) and a hydration flag (`_hasHydrated`) to prevent SSR/CSR mismatches.
- **Why Local UI State Stays Local**: Ephemeral component state (selected variant tab before adding to cart, form input state, confirmation modal toggles, review edit mode) is scoped to local React state (`useState` / React Hook Form) rather than global stores, keeping global state minimal and avoiding unnecessary re-renders.
- **Why No Redux/Context Provider Is Needed for Store State**: Zustand stores are module-level hooks that subscribe directly to selected slices without wrapping the component tree in custom React Context providers (the only root provider is Auth.js `<SessionProvider>` + `<AuthCartSync />` for session awareness).
- **Why Backend Product Data Isn't the Store's Source of Truth**: Catalog products, prices, active flags, and stock change on the server. Server Components and MongoDB queries are the sole source of truth for product catalog data; the cart store only caches display fields locally and checkout always ignores client prices/totals in favor of live MongoDB product prices and stock.
- **Cart Synchronization Lifecycle**:
  1. **Guest browsing**: Cart mutations update Zustand + `localStorage` locally.
  2. **On login** (whether mid-browse, before shopping, or via `/checkout` redirect): `LoginForm` / `AuthCartSync` sends the local items to `PUT /api/cart` (`mode: "merge"`). The server merges them with any existing MongoDB `Cart` (summing quantities for identical `productId + variant`, capping at current `Product.stock`, and dropping deleted/inactive products) and replaces the Zustand store with the merged result.
  3. **While logged in**: Every cart mutation (`useCartActions`) writes to MongoDB via `PUT /api/cart` (`mode: "replace"`), keeping the database authoritative; page refreshes fetch `GET /api/cart` without double-merging.
  4. **On logout**: Only the local Zustand store is cleared (`clearCart()`), leaving the user's MongoDB cart intact for their next sign-in.
