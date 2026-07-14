import { createParamDecorator, ExecutionContext } from '@nestjs/common';

import { AuthenticatedUser } from '../interfaces/authenticated-user.interface';

/**
 * Injecte l'utilisateur authentifie (ou l'une de ses proprietes) dans un handler.
 *
 * @example
 *   findAll(@CurrentUser() user: AuthenticatedUser) {}
 *   findAll(@CurrentUser('tenantId') tenantId: string) {}
 */
export const CurrentUser = createParamDecorator(
  (data: keyof AuthenticatedUser | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user: AuthenticatedUser = request.user;
    return data ? user?.[data] : user;
  },
);
