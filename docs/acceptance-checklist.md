# Acceptance checklist

## Storefront
- [ ] Homepage and navigation render at desktop, tablet and mobile widths.
- [ ] Category filters and search show matching dishes.
- [ ] Product cards use real food photographs and show current server catalogue prices.
- [ ] Cart quantities update, persist through refresh and do not allow more than 20 units per line.
- [ ] Delivery is KSh 250 below KSh 2,500; pickup has no delivery fee; qualifying baskets receive free delivery.
- [ ] `CRAVEZA10` is accepted only when eligible, with a 10% discount capped at KSh 500.
- [ ] Guest checkout works without an account.
- [ ] Kenyan phone formats normalize to international format before saving.
- [ ] Cash orders can be completed by staff; M-Pesa orders remain pending until a provider callback confirms payment.
- [ ] Order confirmation shows a unique order number.
- [ ] Tracking requires both the order number and a matching phone number.

## Authentication and admin
- [ ] Passwords are stored as bcrypt hashes.
- [ ] Customer accounts cannot access staff/admin endpoints.
- [ ] Admin/staff can view the dashboard and paginated order board.
- [ ] Order status changes are persisted; cancelled orders restore stock-tracked quantities.
- [ ] Staff can add, edit, hide and remove menu items.
- [ ] Terminal orders cannot be changed after completion or cancellation.

## Deployment checks
- [ ] PostgreSQL schema and indexes are applied.
- [ ] Production admin password and JWT secret are unique and strong.
- [ ] API CORS allow-list contains only the actual storefront origin(s).
- [ ] HTTPS is enabled for API and Daraja callback URL.
- [ ] Daraja sandbox flow is tested end-to-end before live credentials are considered.
- [ ] Backups, logs, error tracking, monitoring and recovery procedures are configured.
- [ ] Restaurant contact information, service area, hours, fees, offer terms and image licences are verified.


## Account and navigation refinements

- [ ] Header account action opens `/sign-in` when signed out and `/account` when signed in.
- [ ] Sign-in and sign-up screens each provide a route to the other and a Back to home link.
- [ ] Successful customer authentication opens `/account`; successful admin/staff authentication opens `/admin`.
- [ ] Customer orders placed while signed in appear in the authenticated customer portal through `GET /api/account/orders`.
- [ ] Portal links to menu and offers return to the storefront and scroll to the correct section.
- [ ] Footer destinations (contact, delivery, FAQ, privacy and terms) open internal pages.
- [ ] More navigation dropdown opens and closes correctly on desktop and mobile.
- [ ] Remote image failures show the bundled local fallback asset instead of a broken-image icon.
- [ ] Body copy, forms, dropdowns, buttons and admin data labels remain legible on mobile and desktop.
