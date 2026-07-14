import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import compression from 'compression';
import helmet from 'helmet';

import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule, { bufferLogs: false });
  const config = app.get(ConfigService);

  const apiPrefix = config.get<string>('app.apiPrefix');
  const apiVersion = config.get<string>('app.apiVersion');
  const port = config.get<number>('app.port');
  const corsOrigins = config.get<string[]>('app.corsOrigins');

  // --- Securite HTTP ---
  app.use(helmet());
  app.use(compression());
  app.enableCors({
    origin: corsOrigins?.includes('*') ? true : corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  });

  // --- Prefixe et versioning d'API : /api/v1/... ---
  app.setGlobalPrefix(apiPrefix);
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: apiVersion.replace(/^v/i, ''),
    prefix: 'v',
  });

  // --- Validation globale des DTO ---
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // supprime les proprietes non declarees
      forbidNonWhitelisted: true, // rejette les proprietes inconnues
      transform: true, // transforme les payloads en instances typees
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.enableShutdownHooks();

  // --- Documentation Swagger ---
  if (config.get<boolean>('swagger.enabled')) {
    const swaggerPath = config.get<string>('swagger.path');
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Djorsit / CleanCI API')
      .setDescription(
        'API backend multi-tenant pour la marketplace de services de nettoyage en Cote d’Ivoire.',
      )
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup(`${apiPrefix}/${swaggerPath}`, app, document, {
      swaggerOptions: { persistAuthorization: true },
    });
    logger.log(
      `Documentation Swagger disponible sur /${apiPrefix}/${swaggerPath}`,
    );
  }

  await app.listen(port);
  logger.log(
    `Djorsit backend demarre sur http://localhost:${port}/${apiPrefix}/v${apiVersion.replace(/^v/i, '')}`,
  );
}

bootstrap();
