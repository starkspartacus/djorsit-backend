import { SetMetadata } from '@nestjs/common';

import { Role } from '../enums/role.enum';

export const ROLES_KEY = 'roles';

/** Restreint l'acces d'une route a une liste de roles. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
