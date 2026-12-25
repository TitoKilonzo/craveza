# Craveza

A full-stack restaurant online ordering and operations web application. The customer experience uses the Craveza identity, warm cream surfaces, deep charcoal, vivid orange accents and a responsive food menu. Tagline: “A little bold in every bite.”

## What's included

### Customer storefront
- Responsive homepage, brand story, food categories, searchable menu, offers and footer.
- Food cards with photography, prices, preparation estimates, ratings and quick add-to-cart.
- Persistent cart, quantity controls and checkout.
- Delivery or pickup, address/instructions, optional email, M-Pesa or cash on delivery.
- `CRAVEZA10` promotional code: 10% off eligible baskets of KSh 1,000 or more, capped at KSh 500.
- Order receipt with a unique order number and customer order tracking by order number + phone.
- Customer registration/login and a customer account portal.

### Restaurant operations
- Separate `/admin` staff portal with role-gated access.
- Overview metrics, recent orders and popular menu items.
- Order board with status updates: pending, confirmed, preparing, ready, out for delivery, completed or cancelled.
- Menu management: create, edit, hide/show and remove dishes.
- Staff roles (`admin`, `staff`) and customer role (`customer`).

### Backend and production foundations
- Express API with input validation, Helmet, CORS allow-list and rate limits.
- Prisma ORM 7 + Prisma Client using the PostgreSQL driver adapter.
- Single `DATABASE_URL` connection for runtime, migrations and Prisma Studio.
- Prisma schema and migrations for users, categories, products, coupons, orders, order items, payments and audit logs.
- Transactional checkout with server-side price calculation and row locks for stock and coupon usage.
- Password hashing with bcrypt, signed short-lived JWTs and role checks.
- Payment records and Safaricom Daraja STK Push/callback integration hooks.
- Structured health endpoint and graceful Prisma Client shutdown.
- PWA manifest, SVG favicon and an offline app-shell service worker.

## Technology

- Frontend: React 19, TypeScript, Vite, React Router and Lucide icons.
- API: Node.js 20.19+, Express 5, TypeScript, Prisma ORM 7, PostgreSQL, Zod, bcryptjs and jsonwebtoken.
- Database hosting: Prisma Postgres.
- Deployment: Vercel for `apps/web`; Render or another Node host for `apps/api`.

## 1. Get one Prisma Postgres connection string

This project intentionally uses **one environment variable: `DATABASE_URL`** for the API, Prisma Migrate, Prisma Studio and database checks.

1. Open the [Prisma Console](https://console.prisma.io/).
2. Open your Craveza database and select **Connect**.
3. Copy the **direct** connection string from Quick connect (host `db.prisma.io`).
4. Do not use the pooled host `pooled.db.prisma.io` for this single-variable setup: Prisma Migrate and Prisma Studio require a direct connection.

Keep `?sslmode=require` in the URL. Preserve percent-encoding for special characters in the password. Never commit `.env` to Git.

**Trade-off:** Prisma recommends the pooled URL for high-concurrency application traffic and the direct URL for migrations and admin tooling. Because Craveza uses only one variable, the direct URL is used for both. This is simpler and suitable for development and a small/low-traffic deployment, but API traffic bypasses Prisma Postgres pooling. Keep `DB_POOL_MAX` modest; if traffic or connection usage grows, split runtime and migration URLs later.

## 2. Configure your local environment

From the project root, create `.env`:

```powershell
Copy-Item .env.example .env
notepad .env
```

Set the direct connection string copied from Prisma Console:

```env
DATABASE_URL="postgres://USER:PASSWORD@db.prisma.io:5432/postgres?sslmode=require"
DB_POOL_MAX=5
NODE_ENV=development
PORT=4000
WEB_ORIGIN=http://localhost:5173
JWT_SECRET=replace-with-a-long-random-secret-at-least-32-characters
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=replace-with-a-unique-password-at-least-16-characters
VITE_API_URL=http://localhost:4000/api
```

Replace every example value. Do not commit `.env` to Git. Do not put `DATABASE_URL` in a `VITE_` variable or frontend hosting settings; database credentials belong only on the API/server.

## 3. Install dependencies and generate Prisma Client

Use Node.js 20.19+ (Node 22 LTS is recommended). With `DATABASE_URL` saved in the root `.env`, run:

```bash
npm install
npm run db:generate
```

`db:generate` generates Prisma Client from `apps/api/prisma/schema.prisma`. It does not create or change database tables.

## 4. Apply and verify the database migration

Run from the repository root:

```bash
npm run db:migrate:status
npm run db:migrate:deploy
```

Prisma Migrate, Prisma Studio, the API and database checks all use the same `DATABASE_URL` direct connection. The initial migration creates the Craveza tables and indexes. It is written with `IF NOT EXISTS` so it can also be applied to a Prisma Postgres database that was previously initialized using the earlier Craveza SQL schema; existing rows are preserved. If this is a populated database, first confirm the tables match `database/schema.sql` and take a backup before applying migrations.

For future schema changes during development, edit `apps/api/prisma/schema.prisma`, then create a named migration:

```bash
npm run db:migrate:dev -w @craveza/api -- --name add_your_change
```

Commit the generated migration directory with the code change. In production, use `db:migrate:deploy`; do not run `migrate dev` against production.

## 5. Seed menu data and the administrator

Set a unique administrator password of at least 16 characters in `.env`, then run:

```bash
npm run db:seed
```

The seed is repeatable: it upserts categories, menu items, `CRAVEZA10` and the administrator account. Re-running it resets the administrator password to the current `ADMIN_PASSWORD`, so do not run it as a routine deployment command. Run it once for initial setup or deliberately when reseeding is required.

## 6. Verify the database connection and start Craveza

Run the connection check after the migration and seed are complete:

```bash
npm run db:check
npm run dev
```

`db:check` connects through `DATABASE_URL` and prints row counts for the core tables. The API health route independently checks Prisma Client during runtime.

- Storefront: `http://localhost:5173`
- Admin portal: `http://localhost:5173/admin`
- API health: `http://localhost:4000/api/health`

A successful Prisma Postgres connection returns a health response with `"database":"connected"`. If `DATABASE_URL` is blank in local development, the API uses disposable in-memory demo mode; demo registrations and orders are lost when the API restarts. Production mode refuses to start without `DATABASE_URL`.

Open Prisma Studio to inspect the database:

```bash
npm run db:studio
```

## M-Pesa Daraja configuration

The checkout offers M-Pesa and cash on delivery. The M-Pesa route is configured for Safaricom Daraja STK Push, but it will only send a real sandbox/live prompt after valid Daraja credentials and a publicly reachable HTTPS callback URL are supplied.

Configure in the API environment:

```env
MPESA_ENV=sandbox
MPESA_CONSUMER_KEY=your-consumer-key
MPESA_CONSUMER_SECRET=your-consumer-secret
MPESA_SHORTCODE=174379
MPESA_PASSKEY=your-passkey
MPESA_CALLBACK_URL=https://your-api-domain.com/api/payments/mpesa/callback
MPESA_TRANSACTION_TYPE=CustomerPayBillOnline
```

Use the official Safaricom Daraja portal to create sandbox credentials. Test with sandbox values first. For live payments, change `MPESA_ENV=production` only after the business shortcode, credentials, callback URL, and Daraja production access are approved. The callback endpoint is `POST /api/payments/mpesa/callback`; PostgreSQL stores the payment callback and related order status.

## Deployment

### API on Render

- Create a Node web service with the repository root as its root directory.
- Build command: `npm install && npm run build -w @craveza/api`.
- Start command: `npm run start -w @craveza/api`.
- Add `DATABASE_URL` (direct Prisma Postgres URL, host `db.prisma.io`) as a private Render environment variable. No `DIRECT_URL` is required.
- Add `NODE_ENV=production`, `JWT_SECRET` (at least 32 random characters), `WEB_ORIGIN` (the exact Vercel origin), `ADMIN_EMAIL`, `ADMIN_PASSWORD` and the M-Pesa variables when ready.
- Configure the Render pre-deploy command as `npm run db:migrate:deploy -w @craveza/api` if your plan supports pre-deploy commands. Alternatively, run that command once from a secure deployment shell after each schema migration and before the API uses the new schema.
- Run `npm run db:seed -w @craveza/api` once for initial data setup. Avoid adding the seed command to every deploy because it intentionally resets the admin password to `ADMIN_PASSWORD`.

### Frontend on Vercel

- Root directory: `apps/web`.
- Framework preset: Vite.
- Build command: `npm run build`.
- Output directory: `dist`.
- Environment variable: `VITE_API_URL=https://your-api-domain.com/api`.
- Do not add `DATABASE_URL` or `ADMIN_PASSWORD` to Vercel frontend environment variables.
- Add the Vercel origin to the API's `WEB_ORIGIN` allow-list.

For a monorepo deployment, keep the root package and workspace installation at the repository root so npm workspaces resolve correctly.

## Useful scripts

```bash
npm run dev                 # Start the web app and API
npm run build               # Generate Prisma Client and build API + web
npm run typecheck           # Generate Prisma Client and type-check both workspaces
npm run db:generate         # Generate Prisma Client
npm run db:migrate:dev      # Create/apply a development migration
npm run db:migrate:deploy   # Apply committed migrations in production
npm run db:migrate:status   # Check DATABASE_URL migration connectivity
npm run db:check            # Test DATABASE_URL connection and print record counts
npm run db:seed             # Seed menu, coupon and administrator
npm run db:studio           # Open Prisma Studio
```

## Data model and integrity

The Prisma schema is the source of truth for the Craveza application data model. Relations use UUID foreign keys and referential actions. The initial SQL migration retains database CHECK constraints for payment/order/role values and an expression-based GIN search index on product name and description; those PostgreSQL-specific checks/index are intentionally maintained in migration SQL because they are not fully expressible in the Prisma model DSL.

Checkout calculates prices on the server and wraps product locking, coupon usage, order creation, order items, payment creation and stock decrement in a single Prisma transaction. Order cancellation restores stock and records an audit event transactionally. Lists use bounded pagination, and database pool size is configurable through `DB_POOL_MAX`.

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | API and database status |
| GET | `/api/catalog` | Public | Categories and available menu items |
| POST | `/api/auth/register` | Public | Customer registration |
| POST | `/api/auth/login` | Public | Customer/staff login |
| GET | `/api/auth/me` | Signed in | Current account |
| GET | `/api/account/orders` | Customer | Signed-in customer order history |
| POST | `/api/orders` | Public/optional account | Create an order |
| GET | `/api/orders/track/:orderNumber?phone=...` | Public with phone match | Track an order |
| POST | `/api/payments/mpesa/callback` | Safaricom callback | Record STK result |
| GET | `/api/admin/overview` | Admin/staff | Dashboard metrics |
| GET | `/api/admin/orders` | Admin/staff | Paginated order list |
| PATCH | `/api/admin/orders/:id/status` | Admin/staff | Update order status |
| GET | `/api/admin/products` | Admin/staff | List all menu items |
| POST | `/api/admin/products` | Admin/staff | Create menu item |
| PUT | `/api/admin/products/:id` | Admin/staff | Update menu item |
| DELETE | `/api/admin/products/:id` | Admin/staff | Delete menu item |

## Launch checklist

- Replace all sample restaurant contact details and verify food photography licensing before launch.
- Use a unique admin password and strong JWT secret; never deploy the sample values.
- Configure production CORS origins, Prisma Postgres connection strings and database migrations before starting the API.
- Confirm M-Pesa callback reachability over HTTPS and reconcile provider transactions before handling real customer payments.
- Add production email/SMS/WhatsApp notifications, delivery dispatch integration, refund workflows, privacy/terms review, backups, monitoring and end-to-end tests before handling real customer payments.
- Confirm food cost, availability and offer terms for the featured combo and CRAVEZA10 promotion.
- The Craveza name has not been legally or domain-cleared.

## Recent web experience refinements

- `/sign-in` and `/sign-up` are dedicated account pages with a clear Back to home link.
- Customers are redirected to `/account` after authentication; staff and administrators are redirected to `/admin`.
- Footer support links open working About, Delivery, FAQ, Contact, Privacy and Terms pages.
- Food images use a shared image component with a bundled Craveza fallback illustration.
- Typography has been increased across the storefront, auth screens, customer portal and admin dashboard for readability, including mobile breakpoints.
