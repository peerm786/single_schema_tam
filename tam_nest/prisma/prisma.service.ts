// prisma/tenant-prisma.service.ts
import { Injectable, OnModuleDestroy, Logger, Scope } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { pushTablesToTenantSchema } from './prismaTableCreation';

function buildDatabaseUrl(schema?: string): string {
  const base = process.env.DATABASE_URL;
  if (!base) throw new Error('DATABASE_URL is not set');

  const url = new URL(base);

  // ── Pool tuning ──────────────────────────────────────────────
  // connection_limit: max connections THIS service holds
  // Keep this low — scale horizontally, not via pool size
  url.searchParams.set('connection_limit', '5');

  // pool_timeout: seconds to wait for a free connection before throwing
  url.searchParams.set('pool_timeout', '10');

  // connect_timeout: seconds to wait when opening a new raw connection
  url.searchParams.set('connect_timeout', '10');

  // socket_timeout: max seconds a query can run (prevents hung queries
  // from holding connections)
  url.searchParams.set('socket_timeout', '60');

  if (schema) {
    url.searchParams.set('schema', schema);
  }

  // ── Visibility in pg_stat_activity ───────────────────────────
  const appName = `APP-MANAGER`;
  const nodeEnv = process.env.NODE_ENV ?? 'development';
  url.searchParams.set(
    'application_name',
    `${appName}-${nodeEnv}`, // e.g. "nestjs-api-production"
  );

  return url.toString();
}

@Injectable()
export class TenantPrismaService implements OnModuleDestroy {
  private readonly logger = new Logger(TenantPrismaService.name);
  private readonly clients = new Map<string, PrismaClient>();

  getClient(tenantSchema: string): PrismaClient {
    if (this.clients.has(tenantSchema)) {
      return this.clients.get(tenantSchema)!;
    }

    const client = new PrismaClient({
      datasources: {
        db: { url: buildDatabaseUrl(tenantSchema) }, // same DB, different schema
      },
      log: [{ emit: 'event', level: 'error' }],
    });

    // Every query will run in the tenant's schema
    // client.$use(async (params, next) => {
    //   await client.$executeRawUnsafe(`SET search_path TO "${tenantSchema}"`);
    //   return next(params);
    // });

    pushTablesToTenantSchema(tenantSchema).then(() => {
      this.logger.log(`✅ script prisma db push Done: ${tenantSchema}`);
    }).catch((error) => {
      this.logger.error(`❌ script prisma db push Failed: ${tenantSchema}`);
    });

    this.clients.set(tenantSchema, client);
    this.logger.log(`PrismaClient created for schema: ${tenantSchema}`);
    return client;
  }

  async onModuleDestroy() {
    for (const [schema, client] of this.clients) {
      await client.$disconnect();
      this.logger.log(`Disconnected: ${schema}`);
    }
    this.clients.clear();
  }
}