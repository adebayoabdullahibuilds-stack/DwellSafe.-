import { OnModuleInit, Injectable } from '@nestjs/common';
import { PropertyAgentPermission, UserRole } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import type { AuthenticatedRequest, AuthenticatedUser } from './auth.types';
import { ResourceAuthorizationService } from './resource-authorization.service';

@Injectable()
export class PropertyAuthorizationService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly resourceAuthorization: ResourceAuthorizationService,
  ) {}

  onModuleInit() {
    this.resourceAuthorization.register('property.create', (request) =>
      this.canCreate(request.auth),
    );
    this.resourceAuthorization.register('property.read', (request) =>
      this.canPropertyPermission(request, PropertyAgentPermission.READ),
    );
    this.resourceAuthorization.register('property.update', (request) =>
      this.canPropertyPermission(request, PropertyAgentPermission.UPDATE),
    );
    this.resourceAuthorization.register('property.delete', (request) =>
      this.canPropertyPermission(request, PropertyAgentPermission.DELETE),
    );
    this.resourceAuthorization.register('property.agent_authorize', (request) =>
      this.canPropertyPermission(request, PropertyAgentPermission.UPDATE),
    );
    this.resourceAuthorization.register('listing.manage', (request) =>
      this.canAnyPropertyPermission(request, [
        PropertyAgentPermission.CREATE_LISTING,
        PropertyAgentPermission.MANAGE_LISTING,
      ]),
    );
  }

  private async isActiveUser(actor: AuthenticatedUser | undefined) {
    if (!actor) return false;
    const user = await this.prisma.user.findUnique({
      where: { id: actor.userId },
      select: { isDisabled: true },
    });
    return Boolean(user && !user.isDisabled);
  }

  private async canCreate(actor: AuthenticatedUser | undefined) {
    if (!await this.isActiveUser(actor)) return false;
    return Boolean(actor?.roles.includes(UserRole.LANDLORD) || actor?.roles.includes(UserRole.ADMIN));
  }

  private async canPropertyPermission(
    request: AuthenticatedRequest,
    permission: PropertyAgentPermission,
  ) {
    return this.canAnyPropertyPermission(request, [permission]);
  }

  private async canAnyPropertyPermission(
    request: AuthenticatedRequest,
    permissions: PropertyAgentPermission[],
  ) {
    const actor = request.auth;
    if (!await this.isActiveUser(actor)) return false;
    if (actor?.roles.includes(UserRole.ADMIN)) return true;

    const propertyIdParam = request.params.propertyId;
    const propertyId = Array.isArray(propertyIdParam) ? propertyIdParam[0] : propertyIdParam;
    if (!propertyId || !actor) return false;

    const property = await this.prisma.propertyListing.findUnique({
      where: { id: propertyId },
      select: { landlordId: true },
    });
    if (!property) return false;

    if (actor.roles.includes(UserRole.LANDLORD) && property.landlordId === actor.userId) {
      return true;
    }
    if (!actor.roles.includes(UserRole.AGENT)) return false;

    const authorization = await this.prisma.propertyAgentAuthorization.findUnique({
      where: {
        propertyId_agentUserId: {
          propertyId,
          agentUserId: actor.userId,
        },
      },
      select: { status: true, permissions: true },
    });
    if (!authorization || authorization.status !== 'ACTIVE') return false;
    if (authorization.permissions.some((granted) => permissions.includes(granted))) {
      return property.landlordId !== null;
    }
    return false;
  }
}
