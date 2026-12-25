# Craveza

A full-stack restaurant online ordering and operations web application. The visual direction follows the supplied restaurant layout reference, with the Craveza identity: warm cream surfaces, deep charcoal, vivid orange accents, premium food photography and a responsive customer-first menu. Tagline: “A little bold in every bite.”

## What's included

### Customer storefront
- Responsive homepage, brand story, food categories, searchable menu, offers and footer.
- Food cards with photography, prices, preparation estimates, ratings and quick add-to-cart.
- Persistent cart, quantity controls and checkout.
- Delivery or pickup, address/instructions, optional email, M-Pesa or cash on delivery.
- `CRAVEZA10` promotional code: 10% off eligible baskets of KSh 1,000 or more, capped at KSh 500.
- Order receipt with a unique order number and customer order tracking by order number + phone.
- Customer registration/login.

### Restaurant operations
- Separate `/admin` staff portal with role-gated access.
- Overview metrics, recent orders and popular menu items.
- Order board with status updates: pending, confirmed, preparing, ready, out for delivery, completed or cancelled.
- Menu management: create, edit, hide/show and remove dishes.
- Staff roles (`admin`, `staff`) and customer role (`customer`).

### Backend and production foundations
- Express API with input validation, Helmet, CORS allow-list and rate limits.
- PostgreSQL schema, foreign keys, constraints and indexes for common lookups.
- Transactional checkout with server-side price calculation and row locks for stock-tracked products.
- Password hashing with bcrypt, signed short-lived JWTs and role checks.
- Payment records and Safaricom Daraja STK Push/callback integration hooks.
- Structured health endpoint and graceful shutdown.
- PWA manifest, SVG favicon and a small offline app-shell service worker.

## Technology

- Frontend: React 19, TypeScript, Vite, React Router and Lucide icons.
- API: Node.js 20+, Express 5, TypeScript, PostgreSQL (`pg`), Zod, bcryptjs and jsonwebtoken.
- Deployment: Vercel for `apps/web`; Render or another Node host for `apps/api`; managed PostgreSQL for persistence.

## Run locally

Prerequisites: Node.js 20.11+ and npm 10+.

1. Copy `.env.example` to `.env` in the repository root.
2. For a quick demo, leave `DATABASE_URL` empty. The API starts with an in-memory catalogue and order store. Demo orders and registrations are reset when the API restarts.
3. Install and start:

```bash
npm install
npm run dev
```

4. Open the storefront at `http://localhost:5173`.
5. Open the staff portal at `http://localhost:5173/admin`.

### Demo staff access

When `DATABASE_URL` is empty, the API creates a demo admin on startup:

- Email: `admin@craveza.co.ke` (sample address; replace it with an address you control before deployment)
- Password: `ChangeThisBeforeDeployment123!`

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` to change the local demo account. Never use the sample password in a deployed environment.

## PostgreSQL setup

Create a PostgreSQL database, then set `DATABASE_URL` in the root `.env`, for example:

```env
DATABASE_URL=postgresql://postgres:your-password@localhost:5432/craveza_orders
```

Run the schema and seed data:

```bash
npm run db:seed
```

The seed command applies `database/schema.sql`, inserts the menu/categories and `CRAVEZA10`, and creates the admin account from `ADMIN_EMAIL` and `ADMIN_PASSWORD`. For a real deployment, set a long unique password before running the seed command.

Then start the app:

```bash
npm run dev
```

`GET /api/health` reports whether PostgreSQL is connected or the app is using demo-memory mode.

## M-Pesa Daraja configuration

The checkout offers M-Pesa and cash on delivery. The M-Pesa route is configured for Safaricom Daraja STK Push, but it will only send a real sandbox/live prompt after valid Daraja credentials and a publicly reachable HTTPS callback URL are supplied. Without those values, it saves the order and explains that M-Pesa is still in setup mode.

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

Use the official Safaricom Daraja portal to create sandbox credentials. Test with sandbox values first. For live payments, change `MPESA_ENV=production` only after the business shortcode, credentials, callback URL, and Daraja production access are approved. PostgreSQL is required for payment callback persistence. The callback endpoint is `POST /api/payments/mpesa/callback`.

## Deployment

### API on Render

- Create a PostgreSQL database and copy its internal connection string into the API service as `DATABASE_URL`.
- Set the service root directory to the repository root.
- Build command: `npm install && npm run build -w @craveza/api`
- Start command: `npm run start -w @craveza/api`
- Set `NODE_ENV=production`, `JWT_SECRET` (at least 32 random characters), `WEB_ORIGIN` (the exact Vercel origin), `ADMIN_EMAIL`, `ADMIN_PASSWORD` and the M-Pesa variables when ready.
- Run `npm run db:seed -w @craveza/api` once against the production database after setting the production environment variables. Do not enable a public seed endpoint.

### Frontend on Vercel

- Root directory: `apps/web`.
- Framework preset: Vite.
- Build command: `npm run build`.
- Output directory: `dist`.
- Environment variable: `VITE_API_URL=https://your-api-domain.com/api`.
- Add the Vercel origin to the API's `WEB_ORIGIN` allow-list.

For a monorepo deployment, keep the root package and workspace lockfile in the repository. If your hosting platform uses a separate install step, run installation at the repository root so npm workspaces resolve correctly.

## Useful scripts

```bash
npm run dev          # Start web and API together
npm run build        # Build API and frontend
npm run typecheck    # Type-check both workspaces
npm run db:seed      # Apply schema and seed PostgreSQL
```

See `docs/architecture.md` for the data model and checkout lifecycle, and `docs/acceptance-checklist.md` for release verification.

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Health/database status |
| GET | `/api/catalog` | Public | Categories and available menu items |
| POST | `/api/auth/register` | Public | Customer registration |
| POST | `/api/auth/login` | Public | Customer/staff login |
| GET | `/api/auth/me` | Signed in | Current account |
| POST | `/api/orders` | Public/optional account | Create an order |
| GET | `/api/orders/track/:orderNumber?phone=...` | Public with phone match | Track an order |
| POST | `/api/payments/mpesa/callback` | Safaricom callback | Record STK result |
| GET | `/api/admin/overview` | Admin/staff | Dashboard metrics |
| GET | `/api/admin/orders` | Admin/staff | List orders |
| PATCH | `/api/admin/orders/:id/status` | Admin/staff | Update order status |
| GET | `/api/admin/products` | Admin/staff | List all menu items |
| POST | `/api/admin/products` | Admin/staff | Create menu item |
| PUT | `/api/admin/products/:id` | Admin/staff | Update menu item |
| DELETE | `/api/admin/products/:id` | Admin/staff | Delete menu item |

## Important production notes

- Demo-memory mode is for evaluation only. It is intentionally non-persistent and is not suitable for production.
- Before launch, configure PostgreSQL, a strong JWT secret, a production CORS allow-list, real restaurant contact details, service/delivery areas, and verified M-Pesa credentials.
- The sample menu images are direct Unsplash image URLs. Replace or license the restaurant's own photography for commercial use and upload it to a managed image CDN (for example Cloudinary) before public launch. The restaurant phone number, `hello@craveza.co.ke` email address, hours and delivery timing in the sample storefront are launch placeholders and must be replaced with verified business details. The Craveza name has not been legally or domain-cleared.
- The featured combo is priced as a menu item at KSh 1,190. Confirm food cost, availability and offer terms before making it a live promotion.
- Payment callbacks must be publicly reachable over HTTPS. Validate the callback network/security posture and reconcile M-Pesa transactions against provider statements before launch.
- Add production email/SMS/WhatsApp notifications, delivery dispatch integration, customer refund workflows, privacy/terms pages, backups, monitoring and end-to-end tests before handling real customer payments.
