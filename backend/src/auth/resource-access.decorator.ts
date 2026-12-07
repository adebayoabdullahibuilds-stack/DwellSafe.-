import { SetMetadata } from '@nestjs/common';

export const RESOURCE_POLICIES = 'resource_policies';
export const ResourceAccess = (...policies: string[]) =>
  SetMetadata(RESOURCE_POLICIES, policies);
