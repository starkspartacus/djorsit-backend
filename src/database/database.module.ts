import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import { TenantService } from './tenant/tenant.service';

/**
 * Module base de donnees.
 *
 * Etablit UNE seule connexion physique vers le cluster MongoDB (le pool de sockets
 * est partage). La connexion pointe par defaut sur la base GLOBALE
 * (collections communes : users, services, categories...).
 *
 * Les bases MULTI-TENANT (une par utilisateur) sont derivees a la volee via
 * `connection.useDb(...)` par le `TenantService`, ce qui reutilise le meme pool
 * de connexions -> tres performant, pas de reconnexion par tenant.
 */
@Global()
@Module({
  imports: [
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>('database.uri'),
        dbName: config.get<string>('database.globalDbName'),
        maxPoolSize: config.get<number>('database.maxPoolSize'),
        minPoolSize: config.get<number>('database.minPoolSize'),
        // Bonnes pratiques de robustesse / performance
        autoIndex: config.get<string>('app.env') !== 'production',
        serverSelectionTimeoutMS: 10000,
        retryWrites: true,
      }),
    }),
  ],
  providers: [TenantService],
  exports: [TenantService, MongooseModule],
})
export class DatabaseModule {}
