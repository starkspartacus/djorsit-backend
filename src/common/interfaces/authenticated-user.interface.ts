import { Role } from '../enums/role.enum';

/** Payload JWT decode et attache a `request.user`. */
export interface JwtPayload {
  /** Identifiant de l'utilisateur (= identifiant du tenant). */
  sub: string;
  phone: string;
  role: Role;
  iat?: number;
  exp?: number;
}

/** Utilisateur authentifie disponible dans les controllers via @CurrentUser(). */
export interface AuthenticatedUser {
  /** Identifiant utilisateur (global). */
  id: string;
  /** Identifiant de tenant (identique a `id` : la base de l'utilisateur). */
  tenantId: string;
  phone: string;
  role: Role;
}
