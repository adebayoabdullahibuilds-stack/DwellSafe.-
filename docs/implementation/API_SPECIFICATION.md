# API Specification

Base path: `/api`. Interactive Swagger documentation is available at `/api/docs` outside production.

## Authentication foundation

The backend now provides:

- `POST /api/auth/register` — create a tenant, landlord, or agent account and start a session. The request accepts `email`, `displayName`, `password` (12–128 characters), and a non-admin `role`.
- `POST /api/auth/login` — authenticate with `email` and `password`.
- `POST /api/auth/logout` — revoke the current session.
- `GET /api/auth/me` — return the server-derived user ID and assigned roles for the current session.

Successful registration/login set a random opaque session token in an `HttpOnly`, `SameSite=Lax` cookie; production cookies also use `Secure`. The database stores only the token hash. Credentialed CORS and allowed-origin checks protect browser session requests. Use HTTPS in production.

## Authorization

Authentication is required by default for backend routes. Only routes/controllers explicitly marked public are exempt. The current public routes are:

- `POST /api/auth/register` and `POST /api/auth/login`
- `GET /api/health`
- `GET /api/listings` (fictional demo records)
- `GET /api/verification-status` (demo counts)

`POST /api/auth/logout` and `GET /api/auth/me` require a valid session and accept any assigned role.

## Property and listing management

All property-management routes require a valid backend session. `PropertyListing.landlordId` is the authoritative owner and is always derived from the authenticated landlord; client-supplied owner fields are rejected by validation.

- `POST /api/properties` — active `LANDLORD` creates a property owned by their session user.
- `GET /api/properties` — landlord sees owned properties, active agents see assigned properties with `READ`, and admins see all properties.
- `GET /api/properties/:propertyId` — owner, authorized active agent with `READ`, or admin.
- `PATCH /api/properties/:propertyId` — owner, active agent with `UPDATE`, or admin. Unknown/owner reassignment fields are rejected.
- `DELETE /api/properties/:propertyId` — owner, active agent with `DELETE`, or admin.
- `POST /api/properties/:propertyId/agents/:agentUserId` — owner or admin; establishes an active property-scoped authorization and grants explicit permissions.
- `DELETE /api/properties/:propertyId/agents/:agentUserId` — owner or admin; sets the relationship to `REVOKED`.
- `PATCH /api/properties/:propertyId/listing` — owner, active agent with `CREATE_LISTING` or `MANAGE_LISTING`, or admin. In this schema, `PropertyListing` is the existing long-term listing/property record.

Agent permissions are `READ`, `UPDATE`, `DELETE`, `CREATE_LISTING`, and `MANAGE_LISTING`. Revocation is immediate and subsequent requests fail closed. Agents cannot grant privileges or create properties.

The global authorization guard supports `@Roles(...)` for role requirements, `@Permissions(...)` for server-derived permissions, and `@ResourceAccess(...)` for registered resource policies. All currently defined roles remain `TENANT`, `LANDLORD`, `AGENT`, and `ADMIN`. `admin:access` is granted only to `ADMIN`; roles and permissions are loaded from the database-backed session, never from request data. An unregistered resource policy denies access. No property ownership/agent policy is registered in this phase.

Unauthenticated access to a protected route returns HTTP 401. A valid session that does not satisfy its role, permission, or resource policy returns HTTP 403. The permission catalog currently has no production endpoint using it.

Public registration still allows selecting the `TENANT`, `LANDLORD`, or `AGENT` account category; these choices are not identity-verified host grants. Do not protect privileged landlord/agent operations with a role check alone. Such operations require a trusted verification/permission source and, for property access, a resource policy. No production route currently grants landlord/agent privileges.

This is not a complete production identity lifecycle: email verification, password reset, administrator provisioning, and account moderation are not implemented. A global throttler applies a coarse limit of 120 requests per 60 seconds; there is no login-specific rate-limit policy. The frontend demo sign-in is unchanged and does not use this API. Do not use request-supplied role claims as authority.

## Payment foundation status

Prisma models, role/object-access policy, payment state-transition rules, and append-only audit writes are present. No transaction, obligation, submission, invoice, checkout, status, webhook, or evidence API is enabled yet. No provider is configured. Do not infer or display successful payment from a client redirect or submitted evidence.

## `GET /api/health`

Checks the application and attempts a lightweight PostgreSQL query.

Example:

```json
{
  "status": "ok",
  "service": "dwellsafe-backend",
  "timestamp": "2026-01-01T00:00:00.000Z",
  "database": { "status": "connected" }
}
```

When PostgreSQL is unavailable, the endpoint responds with HTTP 200 and `"status": "degraded"` plus `"database": { "status": "disconnected" }`. It remains useful for distinguishing a running API from its database dependency.

## `GET /api/listings`

Returns an array with the legacy response shape. The current provider returns fictional demonstration records only; it does not query or seed the database.

```json
[
  {
    "id": "LS-1001",
    "title": "2-bedroom apartment in Lekki Phase 1",
    "location": "Lekki Phase 1, Lagos",
    "price": "N8,500,000 / year",
    "status": "Demo listing — not verified",
    "landlord": "Adebisi O.",
    "agent": "BrightHomes Realty",
    "bedrooms": 2,
    "bathrooms": 2,
    "available": true
  }
]
```

The API fixtures are not real listings, offers, availability assertions, or verified property records.

## `GET /api/verification-status`

Preserves the original counters and adds explicit demo/production distinctions.

```json
{
  "totalListings": 3,
  "verified": 0,
  "pending": 0,
  "demo": 3,
  "note": "All API listings are fictional demonstration data and have not been verified.",
  "lastUpdated": "2026-01-01T00:00:00.000Z",
  "dataSource": "demo-provider",
  "productionVerification": {
    "status": "not_implemented",
    "note": "No production verification decisions are available from this endpoint."
  }
}
```

These are demo fixture counts, not counts of persisted or verified properties.

## Errors

Unhandled API exceptions use the consistent JSON response:

```json
{
  "statusCode": 500,
  "error": "Internal Server Error",
  "message": "Internal server error",
  "path": "/api/example",
  "timestamp": "2026-01-01T00:00:00.000Z"
}
```

Expected Nest HTTP errors retain their status and validation messages. Auth request DTOs use the global whitelist and validation pipe.
