import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import * as fs from 'fs';
import helmet from '@fastify/helmet';
import multipart from '@fastify/multipart';
import { AttachmentsModule } from './attachments/attachments.module';
import { BigIntInterceptor } from './bigInt.interceptor';

async function bootstrap() {
  const fastifyAdapter = new FastifyAdapter({
    bodyLimit: 500 * 1024 * 1024, // 500MB limit
    logger: false,
    rewriteUrl(req) {
    const parts = req.url.split('/').filter(Boolean);  

    // Allow root
    if (parts.length === 0) {
      return req.url;
    }

    const excludedRoutes = ['docs', 'api', 'health'];

    const tenant = parts[0];

    // Skip excluded routes
    if (excludedRoutes.includes(tenant)) {
      return req.url;
    }
    
    
    // Attach tenant
    (req as any).tenant = tenant;
    
    // Rewrite URL
    const rewritten = '/' + parts.slice(1).join('/');

    return rewritten || '/';
  },
  });

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    fastifyAdapter as any,
  );

  const fastifyInstance = app.getHttpAdapter().getInstance();

  // Register fastify plugins on the instance directly (avoids type conflicts)
  await fastifyInstance.register(multipart as any, {
    limits: {
      fileSize: 10 * 1024 * 1024,
    },
    // attachFieldsToBody: true,
  });

  await fastifyInstance.register(helmet as any, {
    contentSecurityPolicy: false,
    global: true,
  });

  app.useGlobalInterceptors(new BigIntInterceptor());

  app.enableCors({
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  });

  app.enableShutdownHooks();

  await app.startAllMicroservices();

  // Swagger setup
  const config = new DocumentBuilder()
    .setTitle('Nest API')
    .setDescription('The Nestjs API documentation')
    .setVersion('0.1')
    .addTag('ERD API')
    .addTag('Torus API')
    .addTag('Scheduler API')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'JWT-auth',
    )
    .addServer(
      'Production Server',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  fs.writeFileSync('./swagger.json', JSON.stringify(document, null, 2));
  SwaggerModule.setup('docs', app, document);

  // ✅ Attachments-only Swagger (new separate one)
  const attachmentsConfig = new DocumentBuilder()
    .setTitle('Attachments API')
    .setVersion('0.1')
    .addBearerAuth()
    .build();
  const attachmentsDocument = SwaggerModule.createDocument(
    app,
    attachmentsConfig,
    {
      include: [AttachmentsModule], // 👈 Only include this module
    },
  );
  SwaggerModule.setup('api/attachments-docs', app, attachmentsDocument); // → /api/attachments-docs

  await app.listen(process.env.APP_PORT ?? 8000, '0.0.0.0');
}
bootstrap();
