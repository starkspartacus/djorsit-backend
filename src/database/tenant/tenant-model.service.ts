import { Model, Schema } from 'mongoose';

import { TenantService } from './tenant.service';

/**
 * Classe de base pour tous les services manipulant des collections MULTI-TENANT.
 *
 * Chaque service concret fournit le nom du modele et son schema, puis appelle
 * `this.model(tenantId)` pour obtenir un modele Mongoose lie a la base de
 * l'utilisateur courant.
 */
export abstract class TenantModelService<T = any> {
  protected constructor(
    protected readonly tenants: TenantService,
    private readonly modelName: string,
    private readonly modelSchema: Schema,
  ) {}

  /** Modele Mongoose scelle a la base du tenant fourni. */
  protected model(tenantId: string): Model<T> {
    return this.tenants.getModel<T>(tenantId, this.modelName, this.modelSchema);
  }
}
