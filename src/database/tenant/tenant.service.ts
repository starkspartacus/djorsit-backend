import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection, Model, Schema } from 'mongoose';

/**
 * Gestionnaire de connexions multi-tenant.
 *
 * Strategie : "database per tenant" avec un unique client MongoDB.
 * - La connexion globale (injectee) porte le pool de sockets.
 * - `useDb(name, { useCache: true })` renvoie un handle vers une autre base
 *   du meme cluster SANS ouvrir de nouvelle connexion reseau (le cache evite
 *   de recreer le handle a chaque requete).
 * - Les modeles sont enregistres une seule fois par base tenant puis mis en cache
 *   par Mongoose (`connection.models`).
 */
@Injectable()
export class TenantService {
  private readonly logger = new Logger(TenantService.name);

  constructor(
    @InjectConnection() private readonly globalConnection: Connection,
    private readonly configService: ConfigService,
  ) {}

  /** Nom de la base d'un tenant : <prefix><userId>. */
  buildTenantDbName(tenantId: string): string {
    const prefix = this.configService.get<string>('database.tenantDbPrefix');
    return `${prefix}${tenantId}`;
  }

  /** Renvoie (et met en cache) la connexion vers la base du tenant. */
  getConnection(tenantId: string): Connection {
    if (!tenantId) {
      throw new InternalServerErrorException(
        "Identifiant de tenant manquant : impossible de resoudre la base de donnees de l'utilisateur.",
      );
    }
    return this.globalConnection.useDb(this.buildTenantDbName(tenantId), {
      useCache: true,
    });
  }

  /**
   * Renvoie un modele Mongoose lie a la base du tenant.
   * Le modele est reutilise s'il a deja ete enregistre sur cette base.
   */
  getModel<T = any>(
    tenantId: string,
    name: string,
    schema: Schema,
  ): Model<T> {
    const connection = this.getConnection(tenantId);
    if (connection.models[name]) {
      return connection.models[name] as Model<T>;
    }
    this.logger.debug(
      `Enregistrement du modele "${name}" sur la base "${this.buildTenantDbName(tenantId)}"`,
    );
    return connection.model<T>(name, schema);
  }

  /** Supprime completement la base d'un tenant (RGPD / suppression de compte). */
  async dropTenantDatabase(tenantId: string): Promise<void> {
    const connection = this.getConnection(tenantId);
    await connection.dropDatabase();
    this.logger.warn(`Base tenant supprimee : ${this.buildTenantDbName(tenantId)}`);
  }
}
