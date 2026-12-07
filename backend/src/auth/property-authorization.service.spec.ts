import { PropertyAgentPermission, UserRole } from '@prisma/client';
import { PropertyAuthorizationService } from './property-authorization.service';
import { ResourceAuthorizationService } from './resource-authorization.service';

describe('PropertyAuthorizationService', () => {
  let prisma: any;
  let resource: ResourceAuthorizationService;
  let policies: PropertyAuthorizationService;

  beforeEach(() => {
    prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue({ isDisabled: false }),
      },
      propertyListing: {
        findUnique: jest.fn(),
      },
      propertyAgentAuthorization: {
        findUnique: jest.fn(),
      },
    };
    resource = new ResourceAuthorizationService();
    policies = new PropertyAuthorizationService(prisma, resource);
    policies.onModuleInit();
  });

  const request = (userId: string, roles: UserRole[], propertyId = 'property-1') =>
    ({
      auth: { userId, roles },
      params: { propertyId },
    }) as any;

  it('allows a landlord to manage an owned property', async () => {
    prisma.propertyListing.findUnique.mockResolvedValue({ landlordId: 'landlord-1' });
    expect(await resource.canAccess('property.update', request('landlord-1', [UserRole.LANDLORD])))
      .toBe(true);
  });

  it('allows a landlord account to create a property', async () => {
    expect(await resource.canAccess('property.create', request('landlord-1', [UserRole.LANDLORD])))
      .toBe(true);
  });

  it('does not allow tenants to create properties', async () => {
    expect(await resource.canAccess('property.create', request('tenant-1', [UserRole.TENANT])))
      .toBe(false);
  });

  it('denies a landlord access to another landlord property', async () => {
    prisma.propertyListing.findUnique.mockResolvedValue({ landlordId: 'landlord-2' });
    expect(await resource.canAccess('property.update', request('landlord-1', [UserRole.LANDLORD])))
      .toBe(false);
  });

  it('allows an agent only an active relationship with the granted permission', async () => {
    prisma.propertyListing.findUnique.mockResolvedValue({ landlordId: 'landlord-1' });
    prisma.propertyAgentAuthorization.findUnique.mockResolvedValue({
      status: 'ACTIVE',
      permissions: [PropertyAgentPermission.READ],
    });
    expect(await resource.canAccess('property.read', request('agent-1', [UserRole.AGENT])))
      .toBe(true);
    expect(await resource.canAccess('property.update', request('agent-1', [UserRole.AGENT])))
      .toBe(false);
  });

  it('denies revoked agent relationships immediately', async () => {
    prisma.propertyListing.findUnique.mockResolvedValue({ landlordId: 'landlord-1' });
    prisma.propertyAgentAuthorization.findUnique.mockResolvedValue({
      status: 'REVOKED',
      permissions: [PropertyAgentPermission.READ],
    });
    expect(await resource.canAccess('property.read', request('agent-1', [UserRole.AGENT])))
      .toBe(false);
  });

  it('denies an agent access to a property owned by another landlord', async () => {
    prisma.propertyListing.findUnique.mockResolvedValue({ landlordId: 'landlord-2' });
    prisma.propertyAgentAuthorization.findUnique.mockResolvedValue(null);
    expect(await resource.canAccess('property.read', request('agent-1', [UserRole.AGENT])))
      .toBe(false);
  });

  it('fails closed for missing properties and tenants', async () => {
    prisma.propertyListing.findUnique.mockResolvedValue(null);
    expect(await resource.canAccess('property.read', request('tenant-1', [UserRole.TENANT])))
      .toBe(false);
  });
});
