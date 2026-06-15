// prisma/tenant-prisma.service.ts
import { Injectable, OnModuleDestroy, Logger, Scope } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { tenantExtension } from './tenant.extension';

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

// A tenant-scoped client is the base client wrapped with the tenant extension.
// Derive the type from a concrete $extends call so TS infers the full,
// strongly-typed delegate surface (ReturnType<PrismaClient['$extends']> alone
// collapses to `unknown`).
function buildTenantClient(base: PrismaClient, tenantId: string) {
  return base.$extends(tenantExtension(tenantId));
}
type TenantClient = ReturnType<typeof buildTenantClient>;

@Injectable()
export class TenantPrismaService implements OnModuleDestroy {
  private readonly clients = new Map<string, PrismaClient>();
  // Cache the extended client per tenant so we don't rebuild it on every query.
  private readonly tenantClients = new Map<string, TenantClient>();

  getClient(schema: string): PrismaClient {
    let client = this.clients.get(schema);

    if (!client) {
      client = new PrismaClient({
        datasources: {
          db: {
            url: buildDatabaseUrl(schema),
          },
        },
      });

      this.clients.set(schema, client);
    }

    return client;
  }

  /**
   * Returns a Prisma client that automatically scopes every query to the given
   * tenant via `trs_tenant_id`. The extended client shares the underlying
   * connection pool of the base (`tam` schema) client.
   *
   * @param tenantId e.g. "ct01_tam"
   * @param schema   physical schema (defaults to the shared `tam` schema)
   */
  forTenant(tenantId: string, schema = 'tam'): TenantClient {
    const cacheKey = `${schema}::${tenantId}`;
    let client = this.tenantClients.get(cacheKey);

    if (!client) {
      client = buildTenantClient(this.getClient(schema), tenantId);
      this.tenantClients.set(cacheKey, client);
    }

    return client;
  }

  async onModuleDestroy() {
    for (const client of this.clients.values()) {
      await client.$disconnect();
    }
  }
}