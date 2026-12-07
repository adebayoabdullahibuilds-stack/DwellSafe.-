# Backend Architecture

## Migration overview

The original backend was a single TypeScript Express file with in-memory listing fixtures and three GET routes. It has been migrated into a NestJS application using Nest's Express adapter. The browser-only registration, search, landlord, and tenant workflows remain in the frontend and are not represented as secure backend functionality.

## Runtime modules

```text
backend/src/
  main.ts
  app.module.ts
  auth/
  config/
  common/filters/
  database/
  health/
  listings/
  payments/
  verification/
```

- `main.ts` configures the API prefix, JSON body-size limits, CORS allowlist, global validation, consistent exception formatting, and development Swagger.
- `ConfigModule` validates required environment values during startup.
- `DatabaseModule` provides a shared Prisma client.
- `AuthModule` provides database-backed opaque sessions, password hashing, and server-derived role context. It never trusts a role or user ID from a request body.
- `PropertyAuthorizationService` registers property create/read/update/delete, listing management, and agent-authorization resource policies. It rechecks account status, ownership, active agent relationships, and explicit granted permissions against PostgreSQL.
- `HealthModule` reports application state and checks PostgreSQL connectivity.
- `ListingsModule` delegates listing retrieval to a service. Its explicitly named demo provider retains the legacy fixture response without inserting fixtures into PostgreSQL.
- `PaymentsFoundationModule` provides payment object-access policy, payment-state transition checks, and append-only financial audit writes. It does not expose payment APIs or contact a provider yet.
- `VerificationModule` reports demo counters and makes it explicit that production verification decisions are not implemented.

## Persistence

Prisma stores users and multiple role assignments, revocable sessions, landlord/property relationships, and property-level agent authorizations. Rental transactions, itemized obligations, submission/evidence metadata, invoices, provider attempts, webhook idempotency records, and financial audit events are defined for the payment foundation. NGN amounts use `BigInt` minor units (kobo), and financial relations use restrictive deletes.

The audit log is append-only at both service and database-trigger levels. Uploaded evidence storage is not implemented; `PaymentEvidence` stores metadata and a private storage key only.

## Compatibility choices

- The existing `GET /api/listings` array item fields and demo records are retained.
- The original `GET /api/verification-status` fields remain, with additive fields identifying the demo source and unimplemented production decisions.
- `GET /api/health` retains `status`, `service`, and `timestamp`, and adds a `database.status` field. A database outage reports `degraded` rather than preventing the process from starting.
- The frontend currently reads property fixtures from its own TypeScript module and has no API fetch calls. Its UI and browser-only flows remain unchanged by the backend migration.

## Security boundaries

- CORS allows only configured frontend origins; requests without an `Origin` header remain usable for local CLI health checks.
- Global validation transforms inputs, strips no unknown fields silently, and rejects non-whitelisted fields.
- JSON request bodies are limited to 100 KB.
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, and `GET /api/auth/me` provide a backend identity foundation. Sessions use random opaque tokens in `HttpOnly`, `SameSite=Lax` cookies; only a SHA-256 token hash is stored. The `Secure` cookie flag is enabled in production. Public registration cannot assign the `ADMIN` role.
- `AuthSessionGuard` is registered globally. Endpoints require a valid session by default and opt out explicitly with `@Public()`; only registration, login, health, demo listings, and demo verification status are public.
- `AuthorizationGuard` is registered globally after session authentication. It evaluates `@Roles()`, `@Permissions()`, and `@ResourceAccess()` metadata centrally. Role requirements allow any listed role; permission requirements require all listed permissions. Missing/unknown resource policies deny access.
- Registration allows a caller to choose `TENANT`, `LANDLORD`, or `AGENT`. Those roles identify account categories, not proof of identity, ownership, or agency. An `ADMIN` assignment requires out-of-band database/admin provisioning; no provisioning workflow exists.
- `PropertyAgentAuthorization` stores property-scoped agent relationships and `PENDING`/`ACTIVE`/`REVOKED` statuses, but no API creates, approves, revokes, or checks these records for access.
- Coarse global request throttling is configured (120 requests per 60 seconds). There is no separate login-specific rate-limit policy or complete production identity lifecycle.
- State-changing requests with an `Origin` header are checked against the configured frontend allowlist. Credentialed CORS is enabled for configured origins.
- The frontend still uses its explicitly demo-only localStorage profile flow; it is not connected to these endpoints and cannot authorize backend access.
- Email verification, password reset, admin provisioning, production account operations, and a production identity provider are not implemented. Do not treat this foundation as launch-ready authentication.
- There is no persisted user identity-verification state, reviewer identity, property-approval workflow, or general approval audit log. `Verification` is a one-to-one property decision record only; the verification endpoint does not read it.
- The permission catalog currently grants only `admin:access` to `ADMIN`; no production endpoint currently requires this permission. No property resource policy is registered. The extension points are in place, but property ownership/agent enforcement remains out of scope.
- Public registration still lets users self-select the `LANDLORD` or `AGENT` account category. These are not verified host grants; do not rely on `@Roles(LANDLORD)` or `@Roles(AGENT)` alone for privileged operations. Host operations need a trusted verification/permission source and property-scoped policy before they are introduced.
- Payment schemas and policies are not yet exposed through APIs. There is no provider adapter, checkout, webhook handler, evidence upload service, or rental-payment workflow yet.
- Swagger is exposed only when `NODE_ENV` is not `production`.
- Do not use the frontend demo storage or sample listings as real user, property, availability, or verification records.

## Authorization architecture

`AuthSessionGuard` resolves the session cookie against its stored hash and checks expiry, revocation, and disabled-account state. It populates `request.auth` from database role assignments. The guard is global and deny-by-default; `@Public()` is the explicit opt-out. Logout revokes the active session, and `/api/auth/me` preserves its server-derived user/role response.

`AuthorizationGuard` centralizes role, permission, and resource-policy checks. `@Roles(UserRole...)` permits any listed role. `@Permissions(Permission...)` requires all listed permissions, which are derived only from roles on the verified session. The current permission map grants `admin:access` only to `ADMIN`. `@ResourceAccess(policy)` invokes the registered server-side policy; an unregistered policy fails closed with 403. The `ResourceAuthorizationService` is an extension point for future property-scoped policy handlers; it does not currently implement property ownership or agent checks.

| Endpoint | Access classification |
|---|---|
| `POST /api/auth/register`, `POST /api/auth/login` | Public; registration only accepts `TENANT`, `LANDLORD`, or `AGENT`. |
| `GET /api/health`, `GET /api/listings`, `GET /api/verification-status` | Public; listings and verification status are demo fixtures. |
| `POST /api/auth/logout`, `GET /api/auth/me` | Authenticated session; any assigned role. |
| Role-, permission-, or resource-restricted production endpoints | None currently exist. RBAC is exercised against test-only endpoints in the API integration suite. |

Unauthenticated protected requests return 401. Authenticated requests that fail role, permission, or resource policy return 403. All existing role values (`TENANT`, `LANDLORD`, `AGENT`, `ADMIN`) and Prisma schema/migrations are unchanged. Public registration's caller-selected non-admin role is not verification and grants no property permission by itself.

The API integration suite exercises public-route compatibility, missing/invalid/expired sessions, role and admin-permission allow/deny decisions, resource-policy allow/deny behavior, admin self-registration rejection, and logout revocation/reuse. The role/admin/resource endpoints used for those cases are test-only fixtures, not production APIs.

The frontend’s account roles, identity-document categories/statuses, agent onboarding, landlord confirmation, and listing verification statuses remain browser-only demo state. They are not synchronized with backend users or records. Future host eligibility must distinguish user verification, property verification, and approval of each Rental or Shortlet offer. See the [Phase 0.5B and Phase 1.1 report](shortlets-phase-0-report.md) and [Shortlets technical architecture](../trd/shortlets-technical-architecture.md) for remaining requirements and scope boundaries.
