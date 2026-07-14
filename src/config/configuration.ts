/**
 * Configuration typee et centralisee de l'application.
 * Les valeurs sont lues depuis les variables d'environnement (deja validees par Joi).
 */
export interface AppConfig {
  env: string;
  port: number;
  apiPrefix: string;
  apiVersion: string;
  corsOrigins: string[];
}

export interface DatabaseConfig {
  uri: string;
  globalDbName: string;
  tenantDbPrefix: string;
  maxPoolSize: number;
  minPoolSize: number;
}

export interface JwtConfig {
  accessSecret: string;
  accessExpiresIn: string;
  refreshSecret: string;
  refreshExpiresIn: string;
}

export interface SecurityConfig {
  bcryptSaltRounds: number;
  throttleTtl: number;
  throttleLimit: number;
}

export interface SwaggerConfig {
  enabled: boolean;
  path: string;
}

export interface Configuration {
  app: AppConfig;
  database: DatabaseConfig;
  jwt: JwtConfig;
  security: SecurityConfig;
  swagger: SwaggerConfig;
}

export default (): Configuration => ({
  app: {
    env: process.env.NODE_ENV ?? 'development',
    port: parseInt(process.env.PORT ?? '3000', 10),
    apiPrefix: process.env.API_PREFIX ?? 'api',
    apiVersion: process.env.API_VERSION ?? 'v1',
    corsOrigins: (process.env.CORS_ORIGINS ?? '*')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  },
  database: {
    uri: process.env.MONGODB_URI as string,
    globalDbName: process.env.GLOBAL_DB_NAME ?? 'djorsit_global',
    tenantDbPrefix: process.env.TENANT_DB_PREFIX ?? 'djt_',
    maxPoolSize: parseInt(process.env.MONGO_MAX_POOL_SIZE ?? '20', 10),
    minPoolSize: parseInt(process.env.MONGO_MIN_POOL_SIZE ?? '2', 10),
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET as string,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET as string,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '30d',
  },
  security: {
    bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS ?? '12', 10),
    throttleTtl: parseInt(process.env.THROTTLE_TTL ?? '60000', 10),
    throttleLimit: parseInt(process.env.THROTTLE_LIMIT ?? '120', 10),
  },
  swagger: {
    enabled: (process.env.SWAGGER_ENABLED ?? 'true') === 'true',
    path: process.env.SWAGGER_PATH ?? 'docs',
  },
});
