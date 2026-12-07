# Phase 1.2 - Property Ownership and Resource-Level Authorization Report

## Summary

Phase 1.2 adds backend-enforced property ownership and property-scoped agent authorization. The implementation reuses `PropertyListing` as the existing long-term listing/property record and `PropertyAgentAuthorization` as the existing relationship model. Public demo browsing remains unchanged.

## Relationship model and gaps identified

- `User` has one or more `UserRoleAssignment` records and optional `Session` records.
- `PropertyListing` is the existing physical-property/long-term-listing record.
- Before this phase, `PropertyListing.landlordId` was nullable and no endpoint used or enforced it.
- `PropertyAgentAuthorization` existed, with property and agent foreign keys, relationship role, and pending/active/revoked status. It had no explicit permission field and no uniqueness constraint.
- `Verification` remains property-scoped; it is not an ownership or publication decision.
- The public `/api/listings` route is an explicit demo provider and is not a production property repository.
- No deployed database URL or applied migration state was available, so deployed-schema compatibility is not claimed.

## Ownership model

`PropertyListing.landlordId` is mandatory in Prisma and is the authoritative owner. Property creation derives the owner from `request.auth.userId`; DTO validation rejects unknown fields, including client-supplied `ownerId` or `landlordId`. The authorization migration refuses to apply if ownerless property rows exist, rather than silently assigning or deleting them.

The migration also adds explicit agent permissions and a unique property/agent relationship key. This prevents duplicate overlapping grants and allows trusted revoke/update operations.

## Agent relationship and permissions

The existing `PropertyAgentAuthorization` model is reused. A property owner or administrator can grant or revoke a relationship through protected backend endpoints. The grant target must be an active user with the `AGENT` role.

Permissions are:

- `READ`
- `UPDATE`
- `DELETE`
- `CREATE_LISTING`
- `MANAGE_LISTING`

A relationship must be `ACTIVE` and grant the exact operation permission. Revocation changes status to `REVOKED` and removes the permission list. It never grants access to another property automatically.

## Resource policies

Registered server-side policies:

- `property.create`
- `property.read`
- `property.update`
- `property.delete`
- `property.agent_authorize`
- `listing.manage`

Policies recheck the account is not disabled, the actor role, property ownership, active agent authorization, and granted permissions. Missing properties, missing policies, missing ownership, and unresolved relationships fail closed. `ADMIN` is a server-derived role and receives an explicit administrative bypass for protected property operations.

## Protected endpoints

- `POST /api/properties`
- `GET /api/properties`
- `GET /api/properties/:propertyId`
- `PATCH /api/properties/:propertyId`
- `DELETE /api/properties/:propertyId`
- `POST /api/properties/:propertyId/agents/:agentUserId`
- `DELETE /api/properties/:propertyId/agents/:agentUserId`
- `PATCH /api/properties/:propertyId/listing`

The public `/api/listings` demo endpoint remains public and cannot expose private property records. Public browsing behavior was not changed.

## Database changes

New migration:

- `20261207005000_property_authorization/migration.sql`

Changes:

- Adds the `PropertyAgentPermission` enum.
- Enforces mandatory `PropertyListing.landlordId`.
- Fails before migration instead of silently assigning ownership if ownerless rows exist.
- Adds explicit agent permissions.
- Adds a unique property/agent authorization index.

No production migration or database connection was executed.

## Modified implementation files

- `backend/prisma/schema.prisma`
- `backend/prisma/migrations/20261207005000_property_authorization/migration.sql`
- `backend/src/auth/property-authorization.service.ts`
- `backend/src/auth/property-authorization.service.spec.ts`
- `backend/src/auth/authorization.guard.ts`
- `backend/src/auth/permissions.decorator.ts`
- `backend/src/listings/property.controller.ts`
- `backend/src/listings/property.dto.ts`
- `backend/src/listings/listings.module.ts`
- `backend/src/main.ts`

## Documentation updates

- API specification
- Backend architecture
- Database schema
- Shortlets technical architecture
- This implementation report

## Verification

Validated:

- Backend Prisma generation and TypeScript build pass.
- Backend unit suite passes: 9 suites, 25 tests.
- Backend API integration suite passes: 1 suite, 12 tests.

Focused policy tests cover landlord ownership, cross-landlord denial, tenant denial, active agent permission checks, revoked relationships, and missing resources.

## Known limitations

- The repository has no deployed PostgreSQL evidence. The new ownership migration may require data remediation for existing ownerless properties before deployment.
- No production identity verification or administrator provisioning workflow is implemented.
- There is no separate persisted rental listing entity; `PropertyListing` currently combines property and long-term listing facts.
- Shortlet records and booking/payment workflows remain out of scope.
- Property deletion may be constrained by existing restrictive foreign keys for transactions or verification records; referential integrity is preserved rather than cascaded.
- Migration/deployed-schema parity for the earlier `Verification` foreign-key action remains unresolved and is not claimed.
