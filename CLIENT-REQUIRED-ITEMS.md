# Client-Required Items — Commercial Kitchens Store

The following items require **client input, credentials, or formal approval** before final production launch and domain cutover. None of these items have been fabricated or assumed.

---

## 1. Monday.com CRM Credentials & Board Configuration (Blocked)
Required to enable live CRM lead delivery for Quote Request, Financing Request, and Contact forms:
- `MONDAY_API_TOKEN`
- `MONDAY_QUOTES_BOARD_ID`
- `MONDAY_FINANCING_BOARD_ID`
- `MONDAY_CONTACT_BOARD_ID`
- `MONDAY_COLUMN_MAPPINGS_JSON` (actual Monday.com column IDs if different from `src/config/monday.ts` defaults)

## 2. Production Persistent Storage Credentials (Blocked)
Required for Vercel serverless production so Used Equipment, Product Overrides, Authorized Pricing, Hero Banners, Leads, and uploaded images persist across deployments and cold starts:
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `BLOB_READ_WRITE_TOKEN` (for Used Equipment image uploads)
- *(Optional alternative if migrating to PostgreSQL: `DATABASE_URL` + running `docs/database-migration.sql`)*

## 3. Production Admin & API Access Credentials
- `CKS_ADMIN_API_KEY` (server-side secret for Rethink programmatic API access — share via encrypted channel only)
- `CKS_ADMIN_EMAIL` & `CKS_ADMIN_PASSWORD` (for `/admin/login` browser dashboard)
- `CKS_ADMIN_SESSION_SECRET` (32+ byte random secret for signing `HttpOnly` admin session cookies)

## 4. Product Availability / Stock Data Source (Blocked)
- `Equipment_Master_Catalog_Website_v2 (1).xlsx` has no stock/availability column.
- Provide an approved stock feed or `In Stock` / `Special Order` mapping if non-zero Availability counts are required in the Shop/Search sidebar.

## 5. Nilfisk Dryft Financing & CPS Warranty Eligibility (Pending Confirmation)
- Confirm whether **Nilfisk Dryft (`58002002`)** qualifies for financing and CPS Extended Warranty. Currently displayed with neutral confirmation-pending wording.

## 6. Legal & Policy Pages Final Approval (Pending Approval)
- Review and provide written legal approval for:
  - `/terms-and-conditions`
  - `/privacy-policy`
  - `/shipping-policy`
  - `/returns-policy`
  - `/warranty-policy`

## 7. Approved Branded Photography (Optional / Pending Client Assets)
- BioClean van photo was removed from `/about`. Provide Commercial Kitchens Store approved photographs if you wish to add imagery to `/about`.

## 8. Approved Business Statistics & Testimonials (Optional / Pending Client Assets)
- Old `1000+ / 300+ / 500+` statistics and ReThink BioClean Google reviews were removed. Provide verified Commercial Kitchens Store statistics or testimonials if desired.

## 9. Optional Missing Location Information
- **Edmonton:** Street address (currently omitted per client instruction).
- **Calgary:** Postal code (currently omitted per client instruction).
- **Winnipeg:** Business hours and email (currently omitted per client instruction).

## 10. Production Deployment & Domain Authorization (Blocked)
- Written authorization to deploy to Vercel production and configure DNS for **`commercialkitchens.store`**.
- Written confirmation on whether public product pricing should remain **disabled** (Quote-First mode) at launch.
