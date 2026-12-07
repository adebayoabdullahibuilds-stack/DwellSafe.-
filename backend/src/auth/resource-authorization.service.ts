import { Injectable } from '@nestjs/common';
import type { AuthenticatedRequest } from './auth.types';

export type ResourceAuthorizationHandler = (
  request: AuthenticatedRequest,
) => boolean | Promise<boolean>;

@Injectable()
export class ResourceAuthorizationService {
  private readonly handlers = new Map<string, ResourceAuthorizationHandler>();

  register(policy: string, handler: ResourceAuthorizationHandler) {
    if (this.handlers.has(policy)) {
      throw new Error(`Resource authorization policy "${policy}" is already registered.`);
    }
    this.handlers.set(policy, handler);
  }

  async canAccess(policy: string, request: AuthenticatedRequest) {
    const handler = this.handlers.get(policy);
    return handler ? handler(request) : false;
  }
}
