# DwellSafe Shortlets — Phase 0 Repository Audit

## Executive summary

The repository has a usable shared-platform foundation: a React/Vite SPA, a NestJS API, PostgreSQL/Prisma, backend session and role primitives, a property-image metadata model, and a root-scoped PWA. It does **not** yet have production property management, host verification, listing approval, durable media upload, location management, notification, or Shortlets functionality.

The current database combines physical-property fields with required annual rent in `PropertyListing`. Adding nightly pricing to that row would mix accommodation business rules and make a shortlet-only listing require unrelated annual rent. The recommended direction is a stable shared `Property` plus distinct rental and shortlet offer/terms records, introduced additively with compatibility for existing IDs and foreign keys.

**Readiness decision: backend trust and deployed-database readiness are not established.** The current frontend production build passes, but Shortlets implementation must wait for server-side host/property/listing authorization and review workflows, product decisions, and a read-only deployed-schema/data inventory. This audit introduces no routes, workflows, schema changes, migrations, or production writes.

## Phase 1.1 follow-up — RBAC implementation

The Phase 0.5B findings below describe the system as it was before this RBAC change. The new implementation adds global, default-authenticated access control while preserving the original session model and role enum. This supersedes the earlier finding that the session guard was attached only to two routes and that the role guard was unused.

- `AuthSessionGuard` now runs globally. Routes are protected unless explicitly marked `@Public()`. Registration, login, health, demo listings, and demo verification counts are explicitly public. Logout and `/auth/me` still require a valid session.
- A centralized `AuthorizationGuard` now evaluates `@Roles`, `@Permissions`, and `@ResourceAccess` metadata. The permission catalog grants `admin:access` to `ADMIN` only. Registered resource handlers execute server-side; missing policies deny access.
- The role enum is unchanged. Guards derive claims from the server session, not request headers/bodies. Public signup still self-selects the `LANDLORD`/`AGENT` account category, which is not a verified host grant; no privileged production operation relies on those categories. Test-only API routes exercise role/permission/resource checks. No landlord/agent property permissions or ownership enforcement were added.
- Protected unauthenticated requests return 401; authenticated requests rejected by access policy return 403. Logout revocation and `/auth/me` response shape are covered by integration tests.
- Validation: API e2e tests passed (12/12), backend unit tests passed (20/20), backend TypeScript build passed. Prisma client generation ran as part of the backend build; no database connection or migration was run. The frontend production build passed; no frontend files were modified.
- No Prisma schema or migration, frontend source, or existing marketplace service behavior was changed by Phase 1.1. Existing user changes remain in the worktree.

## Phase 0.5B — backend trust and database readiness

### Findings at a glance

| Area | Verified capability | Simulated or missing |
|---|---|---|
| Identity/session | NestJS registration/login, password hashing, opaque hashed-token sessions, expiry/revocation/disabled-account checks; `GET /api/auth/me` derives user ID and roles from the session. | Frontend sign-in is a separate localStorage demo; it does not call backend auth. No email verification, password reset, admin provisioning workflow, account-review process, or production identity provider. |
| Roles and endpoint access | `TENANT`, `LANDLORD`, `AGENT`, `ADMIN` persist as role assignments. Public registration cannot request `ADMIN`; global throttling is configured. | Caller may self-select `TENANT`, `LANDLORD`, or `AGENT`; that grants a role label, not verified identity or host eligibility. `RolesGuard` is not applied to any controller. Session guard is used only by logout and `/auth/me`; there are no protected property or admin-review routes. |
| Landlord/property ownership | Optional `PropertyListing.landlordId` foreign key exists. | No property-management API checks ownership. No user identity verification or ownership evidence state is persisted. |
| Agent authority | `PropertyAgentAuthorization` stores property, agent, grantor, relationship role, and `PENDING`/`ACTIVE`/`REVOKED` status. | No endpoint creates, accepts, activates, or revokes authorizations, and no listing operation checks them. The schema allows duplicate/overlapping rows for a property-agent pair. |
| Property verification | One-to-one `Verification` row and `PENDING`/`IN_REVIEW`/`VERIFIED`/`REJECTED` enum exist. | Public endpoint only returns demo counters. No reviewer identity, decision reason/history, submission API, or publication gate exists. This row does not verify a user or agent. |
| Listing approval | `isAvailable` exists on `PropertyListing`; browser demo has approval/revocation-like states. | No persisted listing approval/publication lifecycle or review API. `isAvailable` is not a review decision. Browser states and identity claims are not authoritative. |
| Database | Three repository migrations and Prisma schema were inspected. | No `DATABASE_URL`, root `.env`, or `backend/.env` was available, so deployed schema, applied migrations, records, and actual constraints could not be inspected. |

### Authorization trace

Backend session authentication is real for the endpoints that use it: registration creates the account and session transactionally; login verifies the password and rejects disabled accounts; the session guard hashes the cookie token and rejects missing, revoked, expired, or disabled-user sessions; logout revokes the current session. Roles are loaded from `UserRoleAssignment`, not accepted from request data during protected requests. Registration does accept a requested non-admin role, so a `LANDLORD` or `AGENT` role is self-asserted and must not be interpreted as a verified status.

Current protected routes are only `POST /api/auth/logout` and `GET /api/auth/me`. `GET /api/listings`, `GET /api/verification-status`, and `GET /api/health` are public. The listings and verification endpoints use demo fixtures, not Prisma records. `RolesGuard` is defined and exported but has no route usage; there are no backend property mutation, ownership, active-agent, or admin review checks to trace because those APIs are absent. A global throttler is configured for 120 requests per 60 seconds; there is no dedicated login-specific policy. Browser session cookies use `SameSite=Lax`, and unsafe requests with an `Origin` header are checked against the configured allowlist; there is no explicit CSRF-token mechanism, and requests without an `Origin` are permitted.

In the frontend, account roles, identity-document category/status, agent onboarding, landlord confirmation, demo listing verification, and property ownership are persisted in localStorage. They can drive the demo UI, but cannot confer backend permission. Frontend routes and dashboards do not prove that the matching server-side protection exists.

### Proposed verification, approval, and permission model (not implemented)

Use three separate status dimensions:

1. **User/representative verification:** `NOT_STARTED` → `SUBMITTED` → `IN_REVIEW` → `VERIFIED` or `REJECTED`, with policy-controlled `SUSPENDED`/`EXPIRED`.
2. **Property verification:** `NOT_SUBMITTED` → `SUBMITTED` → `IN_REVIEW` → `VERIFIED` or `REJECTED`, with policy-controlled `SUSPENDED`/`EXPIRED`.
3. **Per-experience listing approval/publication:** `DRAFT` → `SUBMITTED` → `IN_REVIEW` → `APPROVED` or `REJECTED`; approved offers may be `SUSPENDED` or `UNPUBLISHED`. Resubmission and republishing after material edits re-enter review.

These are independent. Verified identity does not verify a property; verified property does not approve Rental or Shortlet terms; approval does not establish current availability. Only an eligible verified representative may submit/manage an associated property, and publication requires all relevant verification and offer-approval gates.

| Actor | Proposed permissions |
|---|---|
| Administrator/reviewer | Review identity, property and Rental/Shortlet offers; approve/reject with reason; suspend/reinstate within policy; view history. Admin assignment must be controlled and never public self-registration. |
| Landlord | Manage only properties whose authenticated `landlordId` matches; submit their evidence and offers; grant/revoke agent authority; unpublish. Cannot approve their own identity, property or offer. |
| Agent | Manage only the exact property with an active, in-scope landlord authorization; submit edits for review and unpublish if permitted. Cannot grant their own authority or approve. |
| Tenant/guest | No host or review permissions. Guest/account policy for future stays remains a product decision. |

Use a shared approval state machine/service for Rental and Shortlet offers, with an explicit experience/subject scope. Persist current status plus append-only transition history containing actor/reviewer, timestamp, reason, previous/new state, and request ID. Rejection, suspension, reinstatement, resubmission, and unpublishing must have explicit allowed transitions and visibility behavior. This is a proposal only; none of these workflows is implemented.

Potential future endpoints (not present): `GET/POST /api/me/verification`; property CRUD under `/api/properties`; agent grant/accept/revoke under `/api/properties/:propertyId/agent-authorizations`; property verification submission under `/api/properties/:propertyId/verification-submissions`; offer submission/unpublish under `/api/properties/:propertyId/listings/:experience/...`; and admin-only queues/decisions under `/api/admin/verifications`, `/api/admin/properties`, and `/api/admin/listings`. Every write must check the authenticated actor, role, exact ownership/active authorization, permitted state transition, and separation of submitter from reviewer. Evidence requires private durable storage.

Operationally, an account holder would submit only the evidence required by an agreed policy; a reviewer verifies the user independently. A landlord then submits property/ownership evidence for review. The landlord grants an exact agent access scope; the agent accepts it, and only an active grant permits management. Either landlord or policy-authorized administrator can revoke/suspend it with an audited reason. A reviewer separately checks each Rental/Shortlet offer before it becomes public. The current repository has no production evidence-upload/storage, review queue, notification, or status-history service, so these steps cannot currently be carried out operationally.

Likely persistence additions (logical names only; not a finalized schema) are a user-verification record and evidence/review history; property verification evidence and reviewer/decision history (either extending the current `Verification` concept or replacing it in a staged migration); per-experience listing approval state and immutable decision events; and agent-authorization transition history including accept/revoke actor and timestamps. Each decision needs a server-owned state, reviewer identity, timestamp, reason, and evidence references where applicable. Add uniqueness and query indexes only after the allowed concurrent/renewed authorization and offer cardinalities are decided. No DTO, table, or migration was added.

### Property approval and audit gaps

The database has a `Verification` decision row linked one-to-one to `PropertyListing`, but it is not an approval workflow: no endpoint writes it, no reviewer ID or explicit decision timestamp/reason is recorded, and no transition history exists. `PropertyImage.verified` is only a boolean metadata field; no server review/API establishes what it means or who set it. `PropertyListing.isAvailable` indicates availability only; it does not express submitted, approved, suspended, or unpublished. The frontend demo’s approval/rejection/revocation timestamps and reasons are local simulations. `FinancialAuditLog` is payment-foundation audit data and is not a general property/verification audit trail.

Make the proposed approval workflow reusable for Rental and Shortlets offers while preserving distinct property verification and per-offer approval. Require owner/active-agent authorization for submission and unpublishing, independent reviewer decisions, explicit rejection reasons, and audit events for every transition. No new endpoint was added.

### Repository schema and database access

The checked-in Prisma schema has UUID keys, unique user email, unique `(userId, role)`, unique session token hash, unique one-to-one `Verification.listingId`, and query indexes for listing availability/location, landlord, verification decision/update time, agent authorization property/agent/status, and rental/payment relations. Payment foundation adds positive-amount/evidence-size checks and append-only/immutability triggers for financial history. The `PropertyAgentAuthorization` pair itself is not unique. No positive annual-rent constraint, nonnegative room-count constraint, or unique single-cover-image constraint is defined in these files.

Repository mismatch: Prisma declares `Verification.listing` `onDelete: Restrict`, while the initial SQL migration creates its foreign key with `ON DELETE CASCADE`. Actual deployed behavior is unknown. The property-image migration also conditionally backfills an older `PropertyListing.image` column; the current Prisma model does not declare it. These require deployed-schema/data reconciliation before any migration plan is considered safe.

The current environment has no `DATABASE_URL` and neither root nor backend `.env` exists. Consequently, no deployed database query was possible: applied migration history, row counts, actual FK/index definitions, legacy image data, and compatibility remain unverified. No credentials were printed, no connection was attempted, and no schema or data was changed.

### Shortlets compatibility and readiness

`PropertyListing` combines physical facts with required `annualRent DECIMAL(14,2)`. `PropertyImage`, `Verification`, `PropertyAgentAuthorization`, and `RentalTransaction` reference that record. Do not overload `annualRent`, make it nullable as a shortcut, fabricate an annual amount for a Shortlet-only property, or silently change existing Rental API/filters. The eventual direction remains a stable shared property plus separate Rental and Shortlet offers/terms; retain IDs and old Rental behavior through an additive, staged migration after deployed-data inventory. Settle currency, decimal/minor-unit convention, fees, property-vs-unit granularity, and whether both offers can coexist before schema design. Preserve historical rental terms and prevent annual/nightly values from crossing API or persistence boundaries.

**Phase 1 readiness: not ready to begin Shortlets feature development.** The frontend build gate is green, but backend host trust and approval are not operational, no authorization-protected listing API exists, deployed database parity is unknown, and domain/data decisions remain. Proceed only after defining operational identity/property evidence, agreeing reviewer and permission policy, gaining authorized read-only access for a production schema/data inventory, reconciling migration differences, and approving a backwards-compatible migration plan. No Shortlets routes or booking flows are authorized by this audit.

## Audit scope and repository state

This follow-up inspected backend auth, guards, controllers, Prisma models, all three SQL migrations, frontend demo storage, existing architecture/schema/Shortlets documentation, and database configuration availability. The production frontend build was run. Existing workspace changes were present; this audit left application code, schemas, migrations, and production configuration untouched.

| Item | Finding |
|---|---|
| Repository shape | npm workspaces: `frontend` and `backend`; `docs/` organized under `prd`, `trd`, `design`, and `implementation`; `Documents/` contains three earlier Word specifications. |
| Frontend production build | Passed: `npm.cmd run build --workspace frontend` (TypeScript and Vite production build). |
| Backend tests | Not rerun during this documentation audit; the earlier Phase 0 report recorded 8 suites and 20 tests passing. |
| Deployed database comparison | Not possible: no `DATABASE_URL` or local env file was available. |

No application code, database schema, migrations, production configuration, dependencies, or Git history were changed in this audit. Pre-existing user changes were preserved.

## A. Repository audit

### Tracked structure

- **Root:** npm workspace manifests/lockfile, README, contributing/security/license docs, local Docker Compose, environment examples, VS Code task config, and brand reference PDF.
- **Frontend:** React/TypeScript/Vite application, custom pathname routes, shared UI components, browser-only account/property workflows, local image storage, CSS/motion, Vite PWA config, and public brand/PWA assets.
- **Backend:** NestJS modules for auth, config, database, health, demo listings, verification demo status, and payment foundations; unit tests and API e2e test.
- **Persistence:** Prisma schema and PostgreSQL migrations for listing/verification foundation, payment/identity foundations, and property image metadata.
- **Documentation:** product/design/implementation Markdown plus legacy Word specifications. The Word TRD already recommends separating canonical `Property` from `Listing`, but the live Prisma schema does not implement that separation.
- **Deployment:** backend Dockerfile and local PostgreSQL Compose service. No tracked frontend production hosting, SPA rewrite, CI/deployment workflow, or hosting manifest was found.

### Verified current modules and capabilities

| Module | Verified reuse potential | Important limit |
|---|---|---|
| React shell, shared brand/header/footer, responsive styles | Same application shell and visual identity for two entry paths. | Current frontend production build passes; backend/API integration is not implied. |
| `frontend/src/data/listings.ts`, `PropertyPresentation.tsx`, gallery helpers | UI patterns and shared image presentation may inform new public pages. | Listing records/prices are fictional demo data, not API-backed inventory. |
| Backend auth module | Database-backed opaque sessions, `HttpOnly` cookies, server-derived user roles, auth guard. | Frontend demo auth is not connected; production account lifecycle/identity checks are incomplete. |
| `UserRoleAssignment`, `PropertyAgentAuthorization` | Persisted role and property-scoped agent relationship concepts. | No property or agent-authorization management API currently uses these records. |
| `PropertyListing`, `PropertyImage`, `Verification` | Existing relational schema, image metadata, verification decision type. | Property/listing are combined; image bytes are not stored by the backend; verification API is demo-only. |
| `PaymentsFoundationModule` | Some future payment policy/audit concepts may be reusable after domain review. | No payment APIs/provider workflow; existing transaction is rental-specific and not a reservation system. |
| `PWAExperienceProvider`, Vite PWA/Workbox | Shared install/update/network UX and root SPA fallback. | Network indicator is not API health; only static assets are precached. |
| Backend Jest and e2e test setup | Existing test frameworks and API patterns. | Present tests do not establish production verification, property management, or Shortlets behavior. |

### Confirmed absent

No backend property CRUD, landlord/agent listing management, production property-review API, production identity verification workflow, notification service/model, durable object storage, normalized location service, shortlet offer, availability calendar, reservation endpoint, or shortlet payment flow was found. The current verification endpoint explicitly reports demo fixtures and says production verification decisions are not implemented.

## B. Existing versus proposed architecture

| Concern | Existing repository | Shortlets proposal |
|---|---|---|
| Platform boundary | One React SPA and NestJS API. | Keep one DwellSafe app and platform; add a distinct accommodation experience, not a separate app. |
| Property model | `PropertyListing` combines title/location/room counts, availability, and `annualRent`. | Stable shared `Property`, with separate Rental and Shortlet offers/terms. |
| Pricing | Annual rent is required in the current Prisma model. Frontend demo filters and labels are yearly. | Nightly pricing and annual rent have separate fields, validation, APIs, query parameters, and UI labels. |
| Host identity | Backend roles exist; UI accounts are browser-only. Backend auth is not wired to frontend. | Reuse existing accounts; no new host registration; enforce eligibility server-side. |
| Property authority | Optional `landlordId`, agent authorization schema. | Scope management by property ownership or active explicit agent authorization. |
| Verification | One-to-one verification schema; endpoint only reports demo counts. | Separate property verification, representative authorization, Shortlet offer review, and future availability freshness. |
| Images | DB metadata table; browser uploads stored in local IndexedDB. | Shared media only when durable storage and access/review policy are implemented. |
| Notifications | PWA notices for installation/update/connectivity only. | Reuse only if a real notification service is later built; none is currently available. |
| PWA/deploy | Root-scoped worker, `/index.html` navigation fallback, static precache. | Add routes to current SPA; keep one app/worker; host must support direct nested routes. |

The existing Word TRD’s `Property`/`Listing` distinction is an architectural target, not a claim about the deployed schema.

## C. Shared and Shortlet domain proposal

Use a canonical shared property record for stable physical facts and ownership/agent links. Keep offer-specific data in separate terms:

- **Shared `Property`:** common location/address, property type, room facts, shared description, owner relation, shared media references, and property-level lifecycle.
- **Rental offer/terms:** annual price, long-term fees, availability, and lease terms.
- **Shortlet offer/terms:** explicit per-night price and currency, fee disclosure, guest capacity, stay rules, and short-stay-specific details.
- **Scoped review:** separate property verification from representative authorization and Shortlet-offer approval.
- **Future only:** inventory/availability, reservations, and immutable reservation price/terms snapshot.

Do not repurpose `annualRent`, make it nullable as a shortcut, or use one generic price field with inferred units. The currency/scale convention, concurrent Rental and Shortlet offers, and whether a shortlet is a whole property/unit/room are open decisions. Full model details, future availability requirements, and migration staging are in the [technical architecture extension](../trd/shortlets-technical-architecture.md).

## D. Route and navigation proposal

- Keep `/` as the branded DwellSafe homepage and add two clear choices: **Rentals** and **Shortlets**.
- Keep `/properties` and `/properties/:id` as the existing Rentals routes and preserve existing yearly filters, saved links, detail behavior, and page design.
- Add `/shortlets` and `/shortlets/:id` for short-term discovery and detail presentation.
- Keep shortlet price and search parameters distinct from annual rent. Any future date/guest search remains outside Phase 0.
- An optional `/rentals` alias may point to `/properties`; do not break or replace `/properties`.

The legacy frontend UI/UX Word specification mentions Rent/Buy/Short Stay choices, but the current implemented homepage is rental-focused and does not provide these two current platform entry points.

## E. Host permissions and verification matrix

| Actor | Current verified state | Required future rule |
|---|---|---|
| Landlord | Public registration may assign the `LANDLORD` role; optional property landlord relation exists. No production identity-verification status or ownership-management API was found. | Manage only property-linked offers; require independently verified eligibility and platform review before publication. |
| Agent | Public registration may assign the `AGENT` role; `PropertyAgentAuthorization` statuses (`PENDING`, `ACTIVE`, `REVOKED`) are persisted in the schema. No management API or authorization check was found. | Require active property-scoped authorization from the relevant landlord; deny pending, revoked, missing, or unrelated-property access. |
| Tenant/guest | `TENANT` backend role exists; current tenant workflow uses local demo state. | No host rights. Public browse/account policy for future stays is a product decision. |
| Admin/reviewer | `ADMIN` role and generic role guard exist; the guard is not applied to routes, and no admin/review interface or verification API was found. | Use least-privilege server-side review permissions, distinct from owner self-approval, with audit history. |

The frontend demo’s identity categories, landlord confirmations, and agent onboarding are simulations. The current `Verification` relation is not proof of a verified landlord/agent. The requirement “existing verified landlords and agents” therefore needs an operational definition and a production source of truth before eligibility can be enforced.

## F. Migration and compatibility assessment

### Risks

- `PropertyListing.annualRent` is required; using the current row directly for a shortlet-only property would mix price domains or force fabricated annual rent.
- `PropertyImage`, `Verification`, `PropertyAgentAuthorization`, and `RentalTransaction` refer to `PropertyListing`; a table split affects their FKs and historical relationships.
- Rental data/API URLs, yearly filters, and terms must keep their meaning through a migration.
- Production database contents and deployed migration state were not inspected and must not be assumed empty.
- Schema and migration disagree on `Verification.listing` deletion behavior: Prisma says `Restrict`; the initial SQL migration creates `CASCADE`. Verify actual database constraints before planning changes.

### Compatibility recommendation

Use additive migrations only: inventory data and FKs; introduce the shared property and separate offer/terms records; preserve identifiers or record mappings; backfill current annual rents without conversion; validate counts and references; retain old tables/routes during an adapter period; move dependent FKs in stages; remove legacy storage only after a separate approval, backup/restore test, reconciliation, and deprecation window. No destructive changes in Phase 0 or initial Shortlets rollout.

Detailed migration steps are in the [technical architecture extension](../trd/shortlets-technical-architecture.md).

## G. PWA and deployment findings

- `vite-plugin-pwa` emits a DwellSafe manifest and a root-scoped worker. Workbox uses `navigateFallback: '/index.html'`, so nested Shortlets routes fit the existing SPA shape when route dispatch and host fallback are valid.
- Workbox precaches static assets only; no API/auth/private-data runtime route is configured. Keep it that way unless public listing freshness and invalidation are separately designed.
- No second manifest, installation experience, or worker scope is needed. Retain DwellSafe branding and `/` scope.
- The backend has a Dockerfile; Compose runs PostgreSQL locally. No frontend hosting/rewrite configuration is tracked. Direct route refresh, HTTPS, and production worker behavior are host-dependent and unverified.
- The frontend production build now passes. Production hosting, nested-route fallback, HTTPS, and worker behavior remain host-dependent and unverified.

## Security, backwards compatibility, and tests

### Security implications

- A role check by itself is insufficient: each listing mutation must validate the actor’s relationship to that exact property and the authorization state.
- Never trust client-supplied owner, verification, approval, price-unit, or publication status.
- Property verification, agent identity, agent authority, shortlet offer checks, and availability are separate trust signals.
- Future guest/stay data may be sensitive; apply data minimization, retention, access logging, and server-side authorization.
- Existing PWA caching excludes API responses; preserve that boundary for account, host, review, and future reservation data.
- Durable image upload and verification evidence require private storage, server validation, and access controls; current browser IndexedDB is not shared or authoritative.

### Backwards compatibility

- Keep existing Rental URLs and direct-link/query behavior.
- Preserve annual rent labels/units and the existing demo/API response contracts unless explicitly versioned.
- Avoid changing meaning or type of existing `annualRent` or `RentalTransaction` during the initial extension.
- Use additive schema/API changes and maintain existing landlord/agent accounts and property image references during migration.
- PWA route fallback must continue to serve the same SPA for all current routes.

### Required test coverage before release

- Migration/backfill tests for Rental values, IDs, images, authorization links, verification links, and rental transaction links.
- Cross-experience tests proving annual values cannot populate nightly fields and vice versa.
- Authorization tests for landlord ownership and active/pending/revoked agent relationships, including cross-property denial.
- Review-state tests proving users cannot approve their own host/property/offer through client input.
- Frontend route, deep-link, browser-history, filter, price-unit, responsive, and accessibility tests; regress current Rentals flows.
- API tests for validation, access control, audit events, and legacy contract compatibility.
- PWA preview tests for direct `/shortlets` routes and confirmation that private/API data is not cached.

## H. Phase 1 recommendations

| Order | Workstream and dependencies | Acceptance criteria |
|---|---|---|
| 0 — readiness gate | Frontend build is green. Define which accounts can be called verified and how that status is persisted; design server-enforced property/agent access and review permissions; obtain authorized read-only access to inspect deployed DB state/FKs before migration planning. | Host eligibility and approval have server-enforceable sources of truth; deployed schema/data and migration state are reconciled; backup/restore and migration plan are approved. |
| 1 — domain/data foundation | Finalize canonical Property and offer relationship, unit/room inventory choice, money/currency representation, and coexistence rules. Then design additive Prisma migrations and compatibility adapters. Requires data inventory and product decisions above. | Existing annual rents remain unchanged; Shortlet records cannot exist without explicit Shortlet terms; constraints/API types carry explicit units; dependent IDs/FKs are reconciled; migration tests prove no record loss. |
| 2 — host/approval services | Connect frontend to backend identity; implement or complete production identity/property authorization and review APIs before admitting Shortlet managers. Reuse sessions/roles and existing agent relation concepts. | Only eligible landlord or currently authorized agent can manage a property; unauthorized/pending/revoked access fails server-side; only reviewer-approved records publish; all decisions are auditable. |
| 3 — Shortlets discovery foundation | Add homepage Rentals/Shortlets links, `/shortlets` and `/shortlets/:id`, using approved server-backed Shortlet data and separate terms/filters. No booking, reservation, payment, or availability calendar. | Direct Shortlets routes and refresh work; nightly price cannot display as yearly; approved data shows scope/status; existing `/properties` routes, annual filters, detail and brand remain unchanged. |
| 4 — production readiness | Build durable media and location behavior as needed; confirm hosting fallback/PWA behavior; accessibility, privacy, moderation, and operational review. Notification integration depends on implementing a real notification service. | Production storage is durable and access-controlled; route/PWA smoke checks pass on the target HTTPS host; operational approval and support playbooks exist; no private data is cached. |

## Unresolved decisions and risks

1. Are there production-verified landlord and agent accounts, and what system records that state?
2. Is an offer attached to an entire property, one independently bookable unit, or a room? Can the same physical asset have both Rental and Shortlet offers concurrently?
3. Which countries/states, currencies, price units, fees, taxes, and date/timezone rules are in initial scope?
4. What evidence and approval process applies to shortlet-specific claims, and which reviewer roles can approve?
5. Is the service public discovery only initially, or does later guest access require accounts?
6. What production database has these migrations applied, and what records/FK constraints exist there?
7. Which host provides frontend deployment, HTTPS, direct-route fallback, and PWA worker scope?
8. The frontend build passes, but the deployed hosting configuration and direct-route behavior have not been verified.

## Documentation changes in this audit

- Added the [Shortlets PRD](../prd/shortlets-prd.md).
- Added the [Shortlets technical architecture extension](../trd/shortlets-technical-architecture.md).
- Added this Phase 0 report and linked it from the documentation indexes.
- Updated the TRD index’s stack summary to reflect the verified NestJS/PostgreSQL/Prisma implementation.

No feature code or schema was changed.

