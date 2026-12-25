# Architecture overview

## Runtime topology

```text
Browser / PWA
   |
   | HTTPS + JSON API
   v
React + Vite storefront (Vercel)
   |
   v
Express API (Render)
   |-- Auth middleware (JWT + role checks)
   |-- Zod request validation
   |-- Rate limits / Helmet / CORS
   |-- Catalog and menu service
   |-- Transactional order service
   |-- Daraja STK Push + callback adapter
   |
   v
Prisma Client 7 + PostgreSQL driver adapter
   |
   v
Prisma Postgres
   |-- users / categories / products
   |-- orders / order_items
   |-- payments / coupons / audit_logs
```

The local demo mode uses the same API contract with in-memory records when `DATABASE_URL` is absent. This keeps the first run simple, but is intentionally ephemeral. A production deployment must use Prisma Postgres. The API, Prisma Migrate and Prisma Studio use the single direct `DATABASE_URL`. This keeps configuration simple but bypasses Prisma Postgres pooling for runtime API traffic; keep the API connection pool modest and split runtime/migration URLs if traffic grows.

## Core data model

- `users`: customer, staff and admin accounts; password hashes only.
- `categories`: menu groupings and display order.
- `products`: menu descriptions, KES prices, images, availability, optional inventory quantity and preparation time.
- `orders`: customer snapshot, fulfilment details, status, payment state and server-calculated totals.
- `order_items`: immutable product-name/price snapshot for each order line.
- `payments`: provider identifiers, amount, phone, provider receipt and callback state.
- `coupons`: discount rules, date windows, minimum spend and usage limits.
- `audit_logs`: administrative changes to order state.

## Checkout transaction

1. Validate the customer details, delivery selection, payment method and cart shape.
2. Lock the selected menu rows with Prisma transaction-scoped `FOR UPDATE` queries so stock-tracked items cannot be oversold.
3. Re-read all product prices from Prisma Client/PostgreSQL. The browser's price values are never trusted.
4. Validate the coupon and calculate the discount, delivery fee, service fee and total on the server.
5. Insert the order, line snapshots and payment record in one database transaction.
6. Commit the order before attempting an external M-Pesa request.
7. Store the Daraja merchant/checkout request identifiers and reconcile the callback to the payment/order.

If checkout fails before commit, the transaction rolls back. M-Pesa is not initiated until the order exists.

## Performance and reliability controls

- Prisma PostgreSQL driver-adapter connection pool is capped with configurable `DB_POOL_MAX`.
- Indexes cover user roles, category ordering, product category/availability, featured products, price, product text search, order date/status, order phone, order user, order number, order lines and payment callback identifiers.
- Admin order listing is paginated with a bounded page size.
- Checkout uses one transaction for order writes and row locks for stock tracking.
- Menu images are lazy-loaded on the storefront.
- Auth and order routes are rate-limited.
- Health endpoint checks Prisma Client/PostgreSQL connectivity.
- External Daraja calls have a bounded timeout and payment callback persistence.

## Important extension points before public launch

- Move access tokens to an HttpOnly cookie strategy with CSRF protection, and add refresh-token rotation/revocation.
- Add delivery-zone configuration, fee rules and an address validation/geocoding workflow.
- Add customer order history and notification preferences.
- Add queued email/SMS/WhatsApp notifications and retry/dead-letter handling.
- Add refund, reconciliation and cash-handling workflows.
- Add product image upload to a managed image service instead of accepting arbitrary URL strings.
- Add staff invitation/role administration and an audit trail for all sensitive changes.
- Add automated API integration tests, browser end-to-end tests, load tests and observability alerts.
