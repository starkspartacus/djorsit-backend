import * as Joi from 'joi';

/**
 * Schema de validation des variables d'environnement.
 * L'application refuse de demarrer si une variable requise est manquante ou invalide.
 */
export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test', 'staging')
    .default('development'),
  PORT: Joi.number().port().default(3000),
  API_PREFIX: Joi.string().default('api'),
  API_VERSION: Joi.string().default('v1'),
  CORS_ORIGINS: Joi.string().default('*'),

  MONGODB_URI: Joi.string().uri({ scheme: ['mongodb', 'mongodb+srv'] }).required(),
  GLOBAL_DB_NAME: Joi.string().default('djorsit_global'),
  TENANT_DB_PREFIX: Joi.string().default('djorsit_tenant_'),
  MONGO_MAX_POOL_SIZE: Joi.number().min(1).default(20),
  MONGO_MIN_POOL_SIZE: Joi.number().min(0).default(2),

  JWT_ACCESS_SECRET: Joi.string().min(16).required(),
  JWT_ACCESS_EXPIRES_IN: Joi.string().default('15m'),
  JWT_REFRESH_SECRET: Joi.string().min(16).required(),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('30d'),

  BCRYPT_SALT_ROUNDS: Joi.number().min(8).max(15).default(12),

  THROTTLE_TTL: Joi.number().default(60000),
  THROTTLE_LIMIT: Joi.number().default(120),

  SWAGGER_ENABLED: Joi.boolean().truthy('true').falsy('false').default(true),
  SWAGGER_PATH: Joi.string().default('docs'),
});
