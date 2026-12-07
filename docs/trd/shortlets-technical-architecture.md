# DwellSafe Shortlets Technical Architecture Extension

## Purpose and constraints

This document extends the existing DwellSafe architecture for a second accommodation experience inside the same platform. The repository is a React/TypeScript/Vite frontend with a NestJS backend and PostgreSQL accessed through Prisma. Shortlets must reuse that platform boundary and must not introduce a second application, identity system, or verification system.

This is a proposal. It does not describe implemented Shortlets APIs or workflows. Phase 0 adds no booking, payment, reservation, or availability implementation.

## Verified current state

| Concern | Current implementation | Shortlets implication |
|---|---|---|
| Frontend | React 18, TypeScript, Vite; custom `window.location.pathname` route dispatch in `frontend/src/App.tsx`. | Add routes within the existing app; no router dependency is currently used. |
| Existing discovery | `/` and `/properties`, `/properties/:id`; search has annual-rent filters and shareable query parameters. | Keep these paths and their annual-rent behavior intact. |
| Demo accounts and data | `frontend/src/data/demoStore.ts` persists simulated users, properties, and state in browser `localStorage`; it is not the backend. | Do not treat demo roles or approvals as production host eligibility. |
| Backend identity | NestJS auth endpoints create database-backed cookie sessions and server-derived roles. Public registration accepts `TENANT`, `LANDLORD`, or `AGENT`; `ADMIN` is excluded. | Reuse this identity foundation, but the frontend is not connected to it and there is no profile/KYC workflow. |
| Authorization | `UserRole`, property ownership, `PropertyAgentAuthorization`, auth guards, and property resource policies exist. Agent authorization records have explicit permissions plus `PENDING`, `ACTIVE`, and `REVOKED` status. | Reuse the same owner/agent property boundary for Rental and future Shortlet management; publication remains separate and is not implemented. |
| Listings and pricing | Prisma `PropertyListing` contains shared-looking facts plus required `annualRent`; there is no separate canonical `Property` model or persisted shortlet terms. | Do not make annual rent nullable or overload it with a nightly rate. |
| Verification | A `Verification` record is related one-to-one to `PropertyListing`. The current verification API returns demo counts and states production decisions are not implemented. | Reuse the verification platform only after defining separate property and shortlet-offer review scopes. |
| Media | `PropertyImage` stores URL and thumbnail metadata in PostgreSQL. The frontend demo compresses photos into browser IndexedDB; there is no production object storage or upload API. | Do not promise shared or durable media until a secure server-side storage path exists. |
| Location | Current records use text `location`; no location-management module or normalized geographic schema was found. | Reuse current conventions initially only if adequate; normalized location services are not an existing backend capability. |
| Notifications | No backend notification module, notification model, or delivery service was found. PWA notices are install/update/network UI only. | Do not claim listing, verification, or reservation notifications exist. |
| Payments | Payment foundation models and policy code exist, but there are no public payment APIs or provider workflows. Existing transaction domain is long-term rental oriented. | Do not reuse it as a shortlet booking/payment workflow without separate domain and security design. |

The frontend conflict markers described in the earlier Phase 0 snapshot have been resolved. The current production build passes (`npm.cmd run build --workspace frontend`). This validates the frontend baseline only; it does not establish backend trust, approval, or deployed-database readiness.

## Existing versus proposed architecture

| Area | Existing | Proposed extension |
|---|---|---|
| Platform | One React SPA and one NestJS API. | Preserve one app and API; add a Shortlets experience and domain services inside them. |
| Property identity | `PropertyListing` combines physical-property data and an annual-rent offer. The checked-in Word TRD describes a separate stable `Property` and `Listing`, but that model is not implemented. | Move toward a canonical property record with separate offer records; keep the existing listing/API contract compatible during migration. |
| Business terms | Required `annualRent` on `PropertyListing`; payment foundation uses `amountMinor` for payment values. | Separate long-term rental terms from shortlet terms. No shared ambiguous `price` field or mixed annual/nightly table value. |
| Verification | Schema record exists; endpoint is demo-only; no production review API or workflow. | Separate property-level evidence/review from listing/shortlet-specific terms and readiness. Share reviewer infrastructure only after it exists and has explicit scope. |
| Authorization | Roles, mandatory property ownership, property-agent relations, and resource policies are persisted and enforced. | Reuse server-side object-level checks for owner or active authorized agent, plus an explicit review/publish gate for Shortlets. |
| Media | Property image metadata table and local browser demo uploads. | Durable, access-controlled media service required before Shortlets listing management; preserve image metadata/ordering and define review scope. |
| Routes and PWA | Custom route dispatch; PWA root scope and SPA navigation fallback. | Add routes to the existing SPA and keep static-shell caching boundaries. No new manifest, app, or worker scope. |

## Proposed domain model

The repository’s existing technical requirements document already calls for a stable `Property` distinct from a market `Listing`. Shortlets should complete that separation rather than turn the current annual-rent record into a price-per-unit abstraction.

```text
User (existing identity and roles)
  ├── owns / manages ── Property
  └── receives ─────── PropertyAgentAuthorization (property-scoped)

Property (shared physical asset and common facts)
  ├── PropertyMedia (shared assets, with defined verification scope)
  ├── PropertyVerification (property identity/evidence/review)
  ├── RentalListing ── RentalTerms (annual rent and rental fees/terms)
  └── ShortletListing ── ShortletTerms (nightly price and stay-specific terms)
                         └── ShortletOfferReview (shortlet-specific approval)

Future only:
ShortletInventory / Availability ── Reservation ── immutable price/terms snapshot
```

### Shared property facts

The future canonical `Property` owns stable physical identity and genuinely shared facts: location/address, property kind, room counts, description, landlord relationship, and property-level status/timestamps. The exact fields and location normalization require a data audit and product decisions. A property remains stable when its rent, shortlet offer, availability, representative, or listing content changes.

Property media and agent authority should be scoped to the property where appropriate. Media that represents a specific offer, unit, or verification claim may need an explicit scope rather than being assumed valid for every experience.

### Experience-specific offers and terms

Use explicit typed concepts and distinct persistence for each experience:

- **Rental listing/terms:** annual rent and long-term rental-specific fees, availability, and lease conditions.
- **Shortlet listing/terms:** per-night amount, currency, included/excluded fees, guest capacity, stay rules, and other short-stay-specific claims.
- **Shared listing lifecycle:** only common fields such as property reference and publication lifecycle belong in a shared listing abstraction.

Do not store both business prices in one unqualified `price` column, reinterpret `annualRent`, or require a rental amount to create a shortlet-only offer. A typed API response should make the experience and pricing unit explicit. The amount representation, currency coverage, and fee treatment remain product decisions. Existing rental `Decimal(14,2)` and payment `amountMinor` values are not interchangeable without an explicit conversion policy.

The product must decide whether one property can have both offers concurrently and whether a property can contain multiple rentable shortlet units. Those decisions affect uniqueness and inventory constraints and must be settled before migrations.

### Verification and approval

Keep separate, auditable decisions for:

1. **Property verification:** the physical property and ownership/authority evidence were checked.
2. **Representative authorization:** a landlord granted an agent scoped authority that remains active.
3. **Shortlet-offer review:** shortlet-specific details and claims were reviewed for publication.
4. **Availability:** future operational inventory is current; it is not established by property verification.

An approved property does not imply that nightly prices, capacity, fees, house rules, or available dates are verified. No production verification or approval API currently exists; these are proposed requirements, not reuse claims.

### Future availability and reservation domain

Not implemented in Phase 0. Before a later reservation phase, define:

- Bookable inventory unit (whole property, unit, or room), occupancy, and timezone source.
- Date-range semantics, minimum/maximum stay, closed dates, turnover buffers, and pricing overrides.
- Atomic conflict prevention under concurrent requests, reservation expiry/holds, and idempotent request handling.
- Reservation lifecycle, audit history, cancellation/no-show/refund rules, guest data minimization, and communication requirements.
- A price/fee/currency snapshot on any confirmed reservation so later listing edits do not rewrite historical terms.
- Server-authoritative availability and freshness rules; a published listing alone is not proof of available dates.

Future reservation and payment records must be separate from `RentalTransaction` and its long-term obligations unless an explicit shared abstraction is designed with domain-specific invariants. This document does not add either workflow.

## Route and navigation proposal

| Route | Purpose | Compatibility |
|---|---|---|
| `/` | Existing DwellSafe homepage with two clear entry points: Rentals and Shortlets. | Preserve the current homepage brand and its existing rental content; do not redesign the Rentals experience. |
| `/properties` | Existing long-term Rental search/results. | Keep canonical for existing links, yearly filters, and bookmarks. |
| `/properties/:id` | Existing long-term Rental detail. | Keep unchanged. |
| `/shortlets` | Shortlet discovery/results with shortlet-specific labels and filters. | New route; never map annual-rent query parameters to nightly pricing. |
| `/shortlets/:id` | Shortlet detail with per-night pricing and applicable terms. | New route. |
| `/rentals` | Optional alias to `/properties`. | Add only if useful for navigation; preserve `/properties` as the compatibility path. |

The homepage should present two distinct, accessible navigation choices rather than mixing listing cards and price filters. If future Shortlets search accepts dates or guest counts, use dedicated query names and validation; this does not add an availability calendar or reservation workflow in Phase 0. Header/footer labels should make the current experience clear without creating duplicate platform identity.

## Authorization and host eligibility

| Actor | Evidence in current code | Proposed Shortlets permission |
|---|---|---|
| Landlord | `LANDLORD` role and optional `PropertyListing.landlordId`; no persisted identity verification status. | Create/manage offers only for a property linked to that landlord; publication remains gated by server-side approval. |
| Agent | `AGENT` role and `PropertyAgentAuthorization` schema; no production authorization-management API. | Create/manage only within an active property-scoped authorization that permits the operation. Role alone is insufficient. |
| Tenant / guest | `TENANT` role exists; frontend tenant state is demo-only. | Public discovery policy is open; later reservation permissions are a separate decision. No host-management rights. |
| Admin / reviewer | `ADMIN` role and generic `RolesGuard` exist; no admin or verification workflow was found. | Future review permission must be server-side, least-privilege, audited, and distinct from a landlord self-approval. |

No production verified-host state was found. The browser demo’s identity categories, landlord confirmation, and agent onboarding cannot establish eligibility. Until production verification and property-authority checks exist, do not claim a verified host cohort or rely on client-side state for access.

### Verified enforcement boundary

The backend validates opaque session cookies on `POST /api/auth/logout` and `GET /api/auth/me`. Registration permits the caller to choose `TENANT`, `LANDLORD`, or `AGENT`; this is a self-selected account role, not verification. `RolesGuard` is registered/exported but no route applies it, and no property-management route checks ownership or active agent authorization. Only the admin role is excluded from public registration; no admin provisioning workflow is implemented. Global throttling is configured at 120 requests per 60 seconds, but there is no dedicated login policy.

`PropertyAgentAuthorization` is a persisted relationship concept, not an operating workflow. Its records are not created, activated, or revoked by API and do not currently gate listing access. The public listing and verification endpoints return demo data. Frontend identity status, agent onboarding, landlord confirmation, and property status are localStorage simulations and have no server authority.

### Proposed verification and publication states

Keep three independent status dimensions; none implies either of the others:

| Record | Proposed lifecycle | Meaning |
|---|---|---|
| User/representative verification | `NOT_STARTED` → `SUBMITTED` → `IN_REVIEW` → `VERIFIED` or `REJECTED`; allow `SUSPENDED`/`EXPIRED` when evidence or eligibility is later withdrawn. | Identity and representative eligibility. A role assignment alone does not grant verified-host status. |
| Property verification | `NOT_SUBMITTED` → `SUBMITTED` → `IN_REVIEW` → `VERIFIED` or `REJECTED`; allow `SUSPENDED`/`EXPIRED`. | Property existence, ownership/authority evidence, and reviewed facts. It does not approve any offer. |
| Offer/listing approval | `DRAFT` → `SUBMITTED` → `IN_REVIEW` → `APPROVED` or `REJECTED`; approved offers can be `SUSPENDED` or owner/authorized-agent `UNPUBLISHED`. Resubmission or republishing after material edits returns to review. | Experience-specific Rental or Shortlet terms and whether they may be public. Only an approved, eligible offer may be published. |

Use one reusable review/publishing service for Rentals and Shortlets, with an explicit subject type and scope. Record every state transition as an immutable event with actor/reviewer ID, timestamp, reason, prior/new state, and request/correlation ID. Keep current status on the subject for efficient reads, but derive its history from events. A property verification decision must not silently approve its Rental or Shortlet offer.

### Proposed permission boundaries and API surface (not implemented)

| Actor | Proposed permission |
|---|---|
| Administrator/reviewer | Review identity, property, and offer submissions; reject with a reason; suspend or reinstate within a defined policy; inspect history. Review actions require an admin/reviewer capability and must not be granted through public registration. |
| Landlord | Manage only properties whose `landlordId` is their authenticated user ID; submit their own identity/property/offer evidence; invite or revoke agents; unpublish their offers. Cannot self-verify or approve. |
| Agent | Manage only a property with a currently `ACTIVE` authorization, within the grant’s allowed scope; submit changes for review and unpublish if policy permits. Cannot grant their own authority, verify themselves, or approve offers. |

Potential future endpoints (names are proposals, not existing routes):

- `GET/POST /api/me/verification` for a user to view or submit verification requirements.
- `GET/POST /api/properties` and `GET/PATCH /api/properties/:propertyId` for property-scoped management.
- `GET/POST /api/properties/:propertyId/agent-authorizations` plus explicit accept/revoke operations.
- `POST /api/properties/:propertyId/verification-submissions` for property evidence submission.
- `POST /api/properties/:propertyId/listings/:experience/submissions` and owner/agent unpublish operations.
- Admin-only review queues and decision endpoints under `/api/admin/verifications`, `/api/admin/properties`, and `/api/admin/listings`.
- Read-only status/history endpoints scoped to the requester or authorized reviewer.

Every mutation would authenticate from the server session, check role and exact property relationship, require `ACTIVE` agent authorization where applicable, validate a legal transition, prevent submitter self-approval, and append an auditable event. Upload/evidence endpoints also require durable private storage and access controls. These APIs and workflows are explicitly out of scope for this audit.

## Persistence and migration strategy

Do not alter an applied migration or perform destructive schema changes as part of this phase.

The present Prisma schema makes `PropertyListing.annualRent` required. `PropertyImage`, `Verification`, `PropertyAgentAuthorization`, and `RentalTransaction` refer to that table. The payment-foundation migration also added user/landlord relationships and rental transaction/payment records. A shortlet-only row cannot safely use the present model without inventing an annual rent.

Recommended later migration sequence:

1. Inventory deployed databases, row counts, foreign keys, migration versions, and consumers; do not infer production data is empty from the demo API.
2. Add a canonical `Property` representation and distinct rental and shortlet offer/terms records additively. Preserve identifiers or provide a durable old-to-new mapping.
3. Backfill shared facts and existing annual-rent values without changing their meaning; validate counts, values, relations, and read paths.
4. Keep old tables and routes available while API adapters and dependent relations are moved in controlled steps. Account for image, verification, agent authorization, and rental transaction foreign keys.
5. Retire legacy storage only after consumer inventory, reconciliation, backup/restore test, and an approved deprecation window. No drop/rename or destructive migration belongs in the initial feature rollout.

Before migration design, reconcile checked-in schema against deployed PostgreSQL. For example, the Prisma schema declares restrictive deletion for `Verification.listing`, while the initial SQL migration creates that FK with `ON DELETE CASCADE`. Do not assume the deployed constraint matches either file without inspection.

The audit environment had no `DATABASE_URL` and no root or backend `.env`, so no deployed PostgreSQL schema or migration state could be compared. Production parity, row counts, existing data, and actual constraints remain unverified. No connection or migration was attempted.

## API/service boundaries (future)

No Shortlets endpoint exists. Future API work should use dedicated DTOs, service policies, and repository operations for rental and shortlet terms while sharing only verified common property and media behavior. Enforce server-side session identity, role, owner/agent relationship, status, and listing scope on every mutation. Validate price units and ranges, prevent clients from writing review status, and audit approval and authorization changes.

Do not add endpoints for bookings, payments, reservations, availability, or checkout in Phase 0.

## PWA and deployment implications

- `vite-plugin-pwa` uses a root-scoped manifest/service worker and `navigateFallback: '/index.html'`; the app has a single SPA entry point.
- New nested Shortlets paths can use the existing client route dispatcher and fallback. The host still needs to serve the SPA entry for direct requests and refreshes.
- Keep one DwellSafe manifest, brand, install experience, and worker scope at `/`; do not create a Shortlets app or sub-app deployment.
- The current Workbox rules precache static build assets, not API responses or private state. Do not add runtime caching for sessions, private dashboards, host records, review evidence, future guest data, or booking state.
- Public listing cache policy, if considered later, needs explicit freshness, invalidation, and verification-status rules.
- The repository contains a backend Dockerfile and local PostgreSQL Compose service, but no tracked frontend hosting/rewrite/deployment manifest. Production SPA fallback, HTTPS, and service-worker behavior must be confirmed with the actual host.
- The current frontend production build passes, but this does not remove backend authorization, approval, or deployed-schema readiness gates.

## Required tests before a Shortlets release

- Schema and migration tests for existing annual-rent backfill, ID/FK preservation, rollback/restore strategy, and constraints preventing cross-experience price confusion.
- API contract tests for explicit listing type and units, input validation, status transitions, and old `/api/listings` response compatibility where maintained.
- Authorization matrix tests: landlord owns property; agent active authorization; pending/revoked/other-property authorization denied; tenant/admin behavior explicitly tested.
- Review tests proving client input cannot self-approve or mark a property/host verified.
- Frontend tests for two entry points, direct routes, refresh, browser back/forward, distinct price labels/filters, and unchanged Rental search/detail flows.
- Media tests for persistence, access control, size/type validation, and image review scope before production uploads.
- PWA tests/smoke checks for direct Shortlets paths, root worker scope, prompt update behavior, and no private/API cache rules.
- Accessibility, responsive layout, and localization/formatting checks for the agreed price and date conventions.

