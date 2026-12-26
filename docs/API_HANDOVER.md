# Commercial Kitchens Store — API Client Handover & Operations Guide

## 1. Overview & Architecture

- **Base URL (Local)**: `http://localhost:3000`
- **Base URL (Production)**: `https://commercialkitchens.store` (configure per environment)
- **Catalog Preservation**: The approved 5,877-item catalog (`src/data/catalog.json`, 5,871 categorized + 6 uncategorized) is read-only. Managed product updates, pricing, and used equipment listings are stored separately in `src/lib/managed-store.ts`.
- **Pricing Separation**: Public endpoints (`/api/products`, `/shop`, `/product/[slug]`) **never** expose product pricing or `priceCad`. Authorized pricing is strictly isolated to authenticated `/api/admin/pricing` and `/api/admin/products` endpoints.

### Persistence Layer
- **Local Development**: Automatically stores data in `data/*.json` and uploaded used-equipment images in `public/uploads/used-equipment/`.
- **Vercel Production**: Set `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` for persistent state across serverless instances, and `BLOB_READ_WRITE_TOKEN` for persistent image uploads. Optional PostgreSQL schema is provided in `docs/database-migration.sql`.

---

## 2. Authentication, Key Rotation & Revocation

All `/api/admin/*` routes and mutating `/api/used-equipment*` routes require server-side API key authentication. **Never** expose API keys in frontend code or `NEXT_PUBLIC_*` variables.

### Sending Credentials
Include **one** of these headers on every authenticated request:
- `Authorization: Bearer <API_KEY>`
- `X-API-Key: <API_KEY>`

### Provisioning Keys for Rethink
1. Generate a cryptographically random 32+ byte secret (e.g. `openssl rand -hex 32`).
2. Add it to the server environment (Vercel Project Settings → Environment Variables, or `.env.local` locally):
   - `CKS_ADMIN_API_KEY=<primary-key>`
3. Deliver the key to Rethink via an encrypted secret channel (1Password/Bitwarden Send or encrypted vault) — never via plain email or git.

### Zero-Downtime Key Rotation & Revocation
- **Rotate**: Add the new key to `CKS_ADMIN_API_KEYS` (comma-separated) or `CKS_ADMIN_API_KEYS_JSON` (e.g. `[{"id":"rethink-2027","key":"<new-key>","active":true}]`), deploy/restart, notify Rethink to switch, then revoke the old key.
- **Revoke**: Add the compromised or retired key (or its `id`) to `CKS_REVOKED_API_KEYS=<old-key>`. Requests using a revoked key immediately receive `403 KEY_REVOKED`.

### Rate Limiting & Audit Logging
- Admin endpoints enforce **60 requests / minute** per `(keyId, IP)` (`30 req/min` on image upload), returning `429 RATE_LIMIT_EXCEEDED` with a `Retry-After` header.
- Every write/upload/delete operation records a structured entry in `data/audit-log.jsonl`, readable via `GET /api/admin/audit-logs`.

---

## 3. Endpoint Reference

### A. Products CRUD (Authenticated)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/products?q=&page=1&pageSize=24` | List/search catalog products with overrides & authorized pricing |
| `POST` | `/api/admin/products` | Create a new managed product (optional `priceCad`) |
| `GET` | `/api/admin/products/{id}` | Get single product (catalog + override + authorized pricing) |
| `PATCH` / `PUT` | `/api/admin/products/{id}` | Update product metadata and/or `priceCad` |
| `DELETE` | `/api/admin/products/{id}` | Archive/delete a product override (also supports `?id=`) |

#### Example: Create Product (`POST /api/admin/products`)
```json
{
  "id": "OMCAN-NEW-9001",
  "title": "Commercial 30 Qt Planetary Dough Mixer",
  "manufacturer": "Omcan",
  "model": "MX-30",
  "category": "Preparation Equipment",
  "subcategory": "Mixers",
  "priceCad": 3499.00,
  "description": "Heavy-duty 30 qt commercial planetary mixer with stainless steel bowl.",
  "size": "24\" W x 26\" D x 44\" H",
  "powerRequirements": "110V, 1 Phase, 1.5 HP",
  "imageUrl": "https://example.com/mixer.jpg"
}
```
Response (`201 Created`):
```json
{
  "override": {
    "id": "OMCAN-NEW-9001",
    "action": "upsert",
    "title": "Commercial 30 Qt Planetary Dough Mixer",
    "updatedAt": "2026-12-25T00:00:00.000Z"
  },
  "currency": "CAD",
  "total": 1
}
```

---

### B. Authorized Pricing Management (Authenticated Only)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/pricing` | List all authorized CAD pricing records (or `?productId=`) |
| `PUT` / `PATCH` | `/api/admin/pricing` | Set or update CAD price for a product |
| `DELETE` | `/api/admin/pricing?productId={id}` | Remove authorized pricing record |

#### Example: Set Pricing (`PUT /api/admin/pricing`)
```json
{
  "productId": "13152",
  "priceCad": 1295.00,
  "notes": "Q1 2027 dealer sheet CAD"
}
```

---

### C. Used Equipment CRUD & Image Upload
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/used-equipment` | Public | List all active used equipment listings |
| `POST` | `/api/used-equipment` | Admin | Create or upsert a used equipment listing |
| `GET` | `/api/used-equipment/{id}` | Public (active) / Admin (inactive) | Get single used equipment item |
| `PATCH` / `PUT` | `/api/used-equipment/{id}` | Admin | Update used equipment item |
| `DELETE` | `/api/used-equipment/{id}` | Admin | Delete used equipment item (also `?id=`) |
| `POST` | `/api/used-equipment/upload` | Admin | Upload image (`multipart/form-data`, field `file`, max 5 MB JPEG/PNG/WebP/AVIF) |

#### Example: Create Used Equipment (`POST /api/used-equipment`)
```json
{
  "id": "used-unox-001",
  "title": "Refurbished Unox 6-Pan Combi Oven",
  "manufacturer": "Unox",
  "model": "XADA-06FS-GXLS-ET",
  "category": "Cooking Equipment",
  "condition": "Refurbished",
  "priceCad": 6800.00,
  "description": "Shop-tested commercial 6-pan gas combi oven in Regina showroom.",
  "size": "33-7/8\" W x 40-1/16\" D x 33-7/16\" H",
  "powerRequirements": "120V controls + Natural Gas",
  "imageUrl": "/uploads/used-equipment/oven-1735000000.jpg",
  "location": "Regina, Saskatchewan",
  "active": true
}
```

---

### D. Hero Banners, Leads, Audit & CRM Diagnostics (Authenticated)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/hero-banners?includeInactive=true` | Public (active) / Admin (`includeInactive=true`) | List homepage hero banners |
| `POST` / `PUT` | `/api/hero-banners` | Admin | Create or update a hero banner slide |
| `DELETE` | `/api/hero-banners?id={id}` | Admin | Delete a hero banner slide |
| `GET` | `/api/admin/leads?type=&status=&q=&page=1` | Admin | List persistent Quote, Financing & Contact leads |
| `PATCH` | `/api/admin/leads` | Admin | Update lead status (`new`/`contacted`/`archived`) or `action: "retry_monday"` |
| `GET` | `/api/admin/audit-logs?limit=100` | Admin | View recent authenticated API audit log entries |
| `GET` | `/api/admin/monday-status` | Admin | Verify whether Monday.com token and board IDs are configured |

### E. Admin Dashboard Browser Session Auth
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/admin/auth/login` | Verify `CKS_ADMIN_EMAIL` + `CKS_ADMIN_PASSWORD` and set `HttpOnly` cookie `cks_admin_session` |
| `POST` | `/api/admin/auth/logout` | Clear `cks_admin_session` cookie |
| `GET` | `/api/admin/auth/session` | Check current browser session status |

---

## 4. Standard Error Responses

| HTTP Status | Code | Meaning |
|---|---|---|
| `400` | Validation / Bad Request | Missing or invalid payload fields (Zod details included) |
| `401` | `UNAUTHORIZED` | Missing `Authorization: Bearer` or `X-API-Key` header |
| `403` | `FORBIDDEN` / `KEY_REVOKED` | Invalid or revoked API key |
| `404` | `NOT_FOUND` | Requested product, pricing, or used item ID does not exist |
| `429` | `RATE_LIMIT_EXCEEDED` | Rate limit exceeded (`Retry-After` header included) |
| `503` | `API_KEY_NOT_CONFIGURED` | `CKS_ADMIN_API_KEY` not configured on server |

---

## 5. Monday.com CRM Integration & Testing

> **Current Status:** Server-side integration is implemented in `src/lib/monday.ts` and `src/config/monday.ts`, but **live CRM delivery is pending client credentials** until `MONDAY_API_TOKEN` and the three board IDs are configured and a real submission is verified.

1. Configure server environment variables:
   - `MONDAY_API_TOKEN`
   - `MONDAY_QUOTES_BOARD_ID`
   - `MONDAY_FINANCING_BOARD_ID`
   - `MONDAY_CONTACT_BOARD_ID`
   - `MONDAY_COLUMN_MAPPINGS_JSON` (mapping your Monday board column IDs to `fullName`, `businessName`, `email`, `phone`, `inquiryType`, `equipmentSummary`, `modelOrItem`, `budget`, `message`, `sourcePage`, `submittedAt`)
2. Verify configuration via `GET /api/admin/monday-status` (`readyForLiveDelivery: true`).
3. Submit a test lead on `/request-a-quote` (`POST /api/quotes`), `/financing` (`POST /api/financing`), and `/contact` (`POST /api/contact`), and confirm `crmStatus: "synced_monday"` with a returned `mondayItemId`.

---

## 6. Database Backup & Recovery

- **Local JSON**: Back up `data/used-equipment.json`, `data/product-overrides.json`, `data/product-pricing.json`, `data/hero-banners.json`, `data/audit-log.jsonl`, and `data/submissions-fallback.jsonl`.
- **Upstash Redis**: Enable daily automated snapshots in Upstash Console; keys are `cks:used-equipment`, `cks:product-overrides`, `cks:product-pricing`, and `cks:hero-banners`.
- **PostgreSQL**: Run `pg_dump "$DATABASE_URL" > backup-$(date +%F).sql` for full logical backup and `psql "$DATABASE_URL" < backup.sql` to restore.
