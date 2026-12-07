import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { UserRole } from '@prisma/client';
import type { AuthenticatedRequest } from './auth.types';
import { Permission, REQUIRED_PERMISSIONS } from './permissions.decorator';
import { REQUIRED_ROLES } from './roles.decorator';
import { RESOURCE_POLICIES } from './resource-access.decorator';
import { ResourceAuthorizationService } from './resource-authorization.service';

const rolePermissions: Record<UserRole, Permission[]> = {
  TENANT: [],
  LANDLORD: [
    Permission.PROPERTY_CREATE,
    Permission.PROPERTY_READ,
    Permission.PROPERTY_UPDATE,
    Permission.PROPERTY_DELETE,
    Permission.LISTING_MANAGE,
  ],
  AGENT: [],
  ADMIN: [
    Permission.ADMIN_ACCESS,
    Permission.PROPERTY_CREATE,
    Permission.PROPERTY_READ,
    Permission.PROPERTY_UPDATE,
    Permission.PROPERTY_DELETE,
    Permission.LISTING_MANAGE,
  ],
};

@Injectable()
export class AuthorizationGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly resourceAuthorization: ResourceAuthorizationService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const requiredMetadataTargets = [context.getHandler(), context.getClass()];
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const roles = request.auth?.roles ?? [];
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(REQUIRED_ROLES, requiredMetadataTargets);
    if (requiredRoles?.length && !roles.some((role) => requiredRoles.includes(role))) {
      return false;
    }

    const requiredPermissions = this.reflector.getAllAndOverride<Permission[]>(
      REQUIRED_PERMISSIONS,
      requiredMetadataTargets,
    );
    if (requiredPermissions?.length) {
      const grantedPermissions = new Set(roles.flatMap((role) => rolePermissions[role]));
      if (!requiredPermissions.every((permission) => grantedPermissions.has(permission))) {
        return false;
      }
    }

    const resourcePolicies = this.reflector.getAllAndOverride<string[]>(
      RESOURCE_POLICIES,
      requiredMetadataTargets,
    );
    if (resourcePolicies?.length) {
      for (const policy of resourcePolicies) {
        if (!await this.resourceAuthorization.canAccess(policy, request)) return false;
      }
    }

    return true;
  }
}
