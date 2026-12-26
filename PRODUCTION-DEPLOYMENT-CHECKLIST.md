# Production Deployment Checklist — Commercial Kitchens Store

> **Status:** Pre-deployment checklist. Do **not** deploy to Vercel or change `commercialkitchens.store` DNS until all items below are confirmed and authorized by the client.

---

## 1. Pre-Deployment Code & Security Checks
- [ ] Confirm `npx tsc --noEmit` passes with `0` errors.
- [ ] Confirm `npm run build` passes cleanly.
- [ ] Confirm `.env.local` is **not** committed to Git (listed in `.gitignore`).
- [ ] Confirm `CKS_SHOW_ADMIN_PRICES` is **unset or `false`** in production (unless written client approval is received to display public pricing).
- [ ] Confirm `src/data/catalog.json` and `src/data/catalog-meta.json` match the approved Master sheet.

## 2. Vercel Environment Variables (Server-Side Only)
Configure all variables in **Vercel Project → Settings → Environment Variables** (never prefix secrets with `NEXT_PUBLIC_`):

### Site & Admin Auth
- [ ] `SITE_URL=https://commercialkitchens.store`
- [ ] `CKS_ADMIN_API_KEY` (32+ byte random hex)
- [ ] `CKS_ADMIN_EMAIL`
- [ ] `CKS_ADMIN_PASSWORD` (strong production password)
- [ ] `CKS_ADMIN_SESSION_SECRET` (32+ byte random hex)

### Persistent Storage (Required for Vercel Serverless)
- [ ] `UPSTASH_REDIS_REST_URL`
- [ ] `UPSTASH_REDIS_REST_TOKEN`
- [ ] `BLOB_READ_WRITE_TOKEN`
- [ ] *(Optional if using PostgreSQL instead: `DATABASE_URL` and apply `docs/database-migration.sql`)*

### Monday.com CRM Integration
- [ ] `MONDAY_API_TOKEN`
- [ ] `MONDAY_API_URL=https://api.monday.com/v2`
- [ ] `MONDAY_QUOTES_BOARD_ID`
- [ ] `MONDAY_FINANCING_BOARD_ID`
- [ ] `MONDAY_CONTACT_BOARD_ID`
- [ ] `MONDAY_COLUMN_MAPPINGS_JSON`

## 3. Domain & DNS Cutover (Only After Written Client Authorization)
- [ ] Add `commercialkitchens.store` and `www.commercialkitchens.store` in Vercel Project → Domains.
- [ ] Update DNS A / CNAME records as instructed by Vercel and verify SSL certificate issuance.

## 4. Post-Deployment Smoke Verification
- [ ] Verify `/`, `/shop`, `/brands`, `/locations`, `/dishwasher-rental`, `/used-equipment`, `/financing`, `/warranty`.
- [ ] Verify `/admin/login` sign-in and `HttpOnly` cookie session.
- [ ] Verify `GET /api/admin/monday-status` returns `readyForLiveDelivery: true`.
- [ ] Submit 1 test Quote, 1 test Financing, and 1 test Contact inquiry and confirm items appear in the client's Monday.com boards (`crmStatus: "synced_monday"`).
- [ ] Verify Used Equipment create + image upload (`POST /api/used-equipment/upload`) persists across page reloads and delete test item afterward.
- [ ] Deliver `CKS_ADMIN_API_KEY` and `docs/Commercial_Kitchens_Store.postman_collection.json` to Rethink via an encrypted channel.
