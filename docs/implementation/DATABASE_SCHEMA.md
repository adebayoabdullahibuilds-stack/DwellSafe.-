# Database Schema

## Existing marketplace models

PostgreSQL is accessed through Prisma. The marketplace portion of the schema defines the following listing and verification models:

### `PropertyListing`

- UUID primary key.
- Required title and location.
- Annual rent as `DECIMAL(14,2)`.
- Bedroom and bathroom counts.
- Availability flag.
- Creation and update timestamps.
- `landlordId` is the authoritative owner. It is mandatory for all current and future property/offering records and is assigned only in trusted backend property creation code.
- Index on `(isAvailable, location)` for common discovery filters.
- Optional one-to-one relationship with `Verification`.
- One-to-many relationship with `PropertyImage`, ordered by `position`.

### `PropertyImage`

- Stores a property's image URL and thumbnail URL, room type, optional label, ordering, cover status, verification status, and creation time.
- The additive `20261205010700_property_images` migration creates this table. It backfills a legacy `PropertyListing.image` column as the cover image when that column exists.
- The current schema has no image column and the frontend's existing demo URLs are not database records, so those demo images are not part of the database migration.
- Browser-demo uploads are stored locally in the browser and are not available to other users or devices. Production uploads require durable object storage and a CDN; only image metadata is modeled in PostgreSQL.

### `Verification`

- UUID primary key and unique UUID `listingId`.
- Decision enum: `PENDING`, `IN_REVIEW`, `VERIFIED`, or `REJECTED`.
- Optional notes and creation/update timestamps.
- Prisma declares a restrictive foreign key to `PropertyListing`. The initial SQL migration instead creates this foreign key with `ON DELETE CASCADE`; the deployed constraint is unknown until a read-only schema comparison is performed.
- Index on `(decision, updatedAt)`.

### `PropertyAgentAuthorization`

- Property-scoped authorization between an agent user and a property.
- `status` is `PENDING`, `ACTIVE`, or `REVOKED`.
- `authorizedByUserId` records the trusted grantor.
- `permissions` contains explicit `READ`, `UPDATE`, `DELETE`, `CREATE_LISTING`, and `MANAGE_LISTING` grants.
- A unique `(propertyId, agentUserId)` constraint prevents duplicate overlapping relationships.
- Revocation keeps the relationship row and changes status to `REVOKED`; it does not leave an agent authorized.

The first migration is `backend/prisma/migrations/20261106230000_initial_listing_verification/migration.sql`. No sample or fictional listings are inserted into the database. Existing API fixtures are provided separately by the backend's explicit demo-data provider.

## Deferred entities

## Phase 1 payment foundation

The additive migration `20261111230500_payment_foundation` introduces:

- `User`, `UserRoleAssignment`, and `Session` for persisted identity, multiple roles, and revocable opaque sessions. A role is assigned separately from a user; public registration cannot grant `ADMIN`.
- Optional `PropertyListing.landlordId` and `PropertyAgentAuthorization` for persisted landlord ownership and explicitly authorized agent relationships.
- `RentalTransaction` with tenant, landlord, property, optional primary agent, transaction status, currency, and terms snapshot.
- `PaymentObligation` with itemized purpose, integer `amountMinor` (kobo), currency, intended beneficiary, a reference to securely stored payment instructions, payment route, separate obligation and settlement states.
- `PaymentSubmission` and `PaymentEvidence` metadata. Evidence bytes must live in private storage; upload and retrieval services are not implemented in this phase.
- `Invoice`, `PaymentAttempt`, and uniquely keyed `WebhookEvent` records to support future DwellSafe-only provider checkout.
- `FinancialAuditLog`, append-only by database trigger. Financial foreign keys restrict deletion to preserve history.

Positive-value database constraints prevent zero/negative kobo amounts and zero-byte evidence metadata. Evidence and submission claim details cannot be updated/deleted; the submission's review status remains mutable and must be audited by the application. State-transition policy rejects invalid terminal transitions and requires a reason when rejecting a submission.

These models are foundations only: no payment API, provider, settlement, issue workflow, or evidence storage has been implemented.

## Identity, authorization, and approval readiness

The payment-foundation migration adds persistent users, multiple role assignments, revocable sessions, an optional `PropertyListing.landlordId`, and property-scoped `PropertyAgentAuthorization` records. The agent record includes its grantor, relationship role, and `PENDING`/`ACTIVE`/`REVOKED` status. These are storage primitives only: no property CRUD, agent-authorization API, identity-verification state, listing-review API, or role-protected admin route currently uses them.

The `Verification` row has no reviewer ID, decision timestamp distinct from `updatedAt`, structured reason, evidence reference, or transition history. `FinancialAuditLog` is specific to financial records and cannot be treated as an audit trail for user, property, agent-authorization, or listing decisions. The schema also permits multiple agent-authorization rows for the same property/agent pair; no unique constraint prevents duplicate or overlapping states.

Recommended future persistence separates:

- a user/representative verification record plus evidence and review history;
- property verification evidence and reviewer/decision history, either by extending the current `Verification` concept or replacing it in a staged migration;
- per-experience listing approval state and immutable decision events; and
- agent-authorization transition history, including acceptance/revocation actor and timestamps.

Each decision should persist a server-owned state, reviewer user ID, timestamp, reason, prior/new state, and evidence references where applicable. Authorization constraints and indexes should be designed after allowed concurrent/renewed authorization and offer cardinalities are decided. These are conceptual requirements, not finalized model names or a schema change.

## Local database

`docker-compose.yml` runs PostgreSQL with a named volume and a readiness health check. Set local development values in `.env` using `.env.example` as a template. The example credentials are for local development only and must never be reused in production.

Apply migrations with `npm run db:migrate`. This creates or updates the local schema and records migration state in Prisma's `_prisma_migrations` table. Do not edit an applied migration; create a new migration for later schema changes.

No `DATABASE_URL`, root `.env`, or `backend/.env` was available in the audited workspace. Therefore the deployed database, applied migration versions, actual foreign-key actions, row counts, data quality, and indexes could not be inspected. Repository schema/migration comparison is not evidence of deployed-schema parity. No database connection, migration, or data write was attempted.
