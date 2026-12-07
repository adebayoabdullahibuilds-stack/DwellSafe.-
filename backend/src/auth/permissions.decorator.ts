import { SetMetadata } from '@nestjs/common';

export enum Permission {
  ADMIN_ACCESS = 'admin:access',
  PROPERTY_CREATE = 'property:create',
  PROPERTY_READ = 'property:read',
  PROPERTY_UPDATE = 'property:update',
  PROPERTY_DELETE = 'property:delete',
  LISTING_MANAGE = 'listing:manage',
}

export const REQUIRED_PERMISSIONS = 'required_permissions';
export const Permissions = (...permissions: Permission[]) =>
  SetMetadata(REQUIRED_PERMISSIONS, permissions);
