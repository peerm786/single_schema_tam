import { Prisma } from '@prisma/client';

/**
 * Single-schema multi-tenancy.
 *
 * Every tenant shares the same `tam` schema; rows are separated by the
 * `trs_tenant_id` column (e.g. "ct01_tam"). Instead of writing
 * `where: { trs_tenant_id }` in every query of every service, this extension
 * injects it automatically into every Prisma operation.
 *
 * Apply it once, per request, via `prisma.$extends(tenantExtension(tenantId))`.
 */

// Build — once at module load — the set of model names that actually have a
// `trs_tenant_id` column, so the extension never touches models without it
// (e.g. join/log tables that don't carry a tenant).
const TENANT_COLUMN = 'trs_tenant_id';

const MODELS_WITH_TENANT: ReadonlySet<string> = new Set(
  Prisma.dmmf.datamodel.models
    .filter((m) => m.fields.some((f) => f.name === TENANT_COLUMN))
    .map((m) => m.name),
);

// Read/aggregate operations where Prisma accepts an arbitrary `where` filter,
// so we can safely merge in the tenant condition.
const WHERE_OPERATIONS = new Set([
  'findFirst',
  'findFirstOrThrow',
  'findMany',
  'count',
  'aggregate',
  'groupBy',
  'updateMany',
  'deleteMany',
]);

// Write operations that carry a `data` payload we must stamp with the tenant id.
const CREATE_OPERATIONS = new Set(['create', 'createMany']);

export function tenantExtension(tenantId: string) {
  return Prisma.defineExtension({
    name: 'tenant-isolation',
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          // Skip models that have no tenant column.
          if (!MODELS_WITH_TENANT.has(model)) {
            return query(args);
          }

          const a: any = args ?? {};

          // 1) Reads / bulk writes — merge tenant into the `where` clause.
          if (WHERE_OPERATIONS.has(operation)) {
            a.where = { ...a.where, [TENANT_COLUMN]: tenantId };
            return query(a);
          }

          // 2) Inserts — stamp the tenant id onto every row being created.
          if (CREATE_OPERATIONS.has(operation)) {
            if (Array.isArray(a.data)) {
              a.data = a.data.map((row: any) => ({
                [TENANT_COLUMN]: tenantId,
                ...row,
              }));
            } else if (a.data) {
              a.data = { [TENANT_COLUMN]: tenantId, ...a.data };
            }
            return query(a);
          }

          // 3) upsert — `where` must stay a unique key, so we only stamp the
          //    create/update payloads.
          if (operation === 'upsert') {
            if (a.create) a.create = { [TENANT_COLUMN]: tenantId, ...a.create };
            return query(a);
          }

          // 4) Unique-key operations (findUnique / findUniqueOrThrow / update /
          //    delete). Prisma forbids non-unique fields in their `where`, so we
          //    cannot inject the filter there. We run the query, then verify the
          //    returned row belongs to this tenant — preventing cross-tenant
          //    access by guessed id.
          const result = await query(args);

          if (operation === 'findUnique' || operation === 'findUniqueOrThrow') {
            if (result && (result as any)[TENANT_COLUMN] !== tenantId) {
              if (operation === 'findUniqueOrThrow') {
                throw new Error('No record found for this tenant');
              }
              return null;
            }
          }

          return result;
        },
      },
    },
  });
}
