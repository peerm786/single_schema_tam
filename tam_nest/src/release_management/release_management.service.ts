import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { CustomException } from 'src/customException';
import { CdcApprovalAccessCheckService } from 'src/cdcApprovalAccessCheck';
import { UsersService } from 'src/tam_user_management/usersTable/users.service';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';

@Injectable()
export class ReleaseManagementService {
  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
    private readonly usersService: UsersService,
    private readonly cdcApprovalCheckService: CdcApprovalAccessCheckService,
  ) { }

  getPrismaClient() {
    return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
  }

  async listTable(tableName: string, token: string) {
    try {
      const schemaName = this.tenantContextService.getSchema();


      // ✅ STEP 1: get role from token
      const roleData = await this.usersService.getUserAccess(token);

      // ✅ STEP 2: get permission-based access
      const access = this.cdcApprovalCheckService.getAccessType(
        roleData,
        'change_approval',
        'tam_app_deploy_dtl',
      );

      let condition = Prisma.empty;

      // ✅ MAKER → see APPROVED
      if (access.isMaker && !access.isChecker) {
        condition = Prisma.sql`WHERE status = 'APPROVED'`;
      }

      // ✅ CHECKER → see CREATED
      else if (!access.isMaker && access.isChecker) {
        condition = Prisma.sql`WHERE status = 'CREATED'`;
      }

      // ✅ BOTH (value = 3) → see ALL
      else if (access.isMaker && access.isChecker) {
        condition = Prisma.empty; // no filter
      }

      // ❌ NO ACCESS
      else {
        throw new CustomException('No access', 403);
      }

      const result = await this.getPrismaClient().$queryRaw<any[]>(
        Prisma.sql`
        SELECT DISTINCT parent_table
        FROM ${Prisma.raw(`${schemaName}.${tableName}`)} cap
        ${condition}
      `,
      );

      const returnedTableNames = result?.length
        ? result.map((item) => item.parent_table)
        : [];

      return {
        data: returnedTableNames,
        status: 'success',
        message: 'Data fetched successfully',
      };
    } catch (error) {
      console.error('DB Error:', error);
      throw error;
    }
  }

  async showData(tableName: string, token: string) {
    try {
      const schemaName = this.tenantContextService.getSchema();

      // ✅ STEP 1: get role
      const roleData = await this.usersService.getUserAccess(token);

      // ✅ STEP 2: permission check
      const access = this.cdcApprovalCheckService.getAccessType(
        roleData,
        'release_management',
        'tam_app_deploy_dtl',
      );

      let condition;

      // ✅ CHECKER → see CREATED
      if (access.isChecker) {
        condition = Prisma.sql`cap.status = 'CREATED'`;
      }

      // ✅ MAKER → see APPROVED
      else if (access.isMaker) {
        condition = Prisma.sql`cap.status = 'APPROVED'`;
      }

      // // ✅ BOTH → see ALL
      // else if (access.isMaker && access.isChecker) {
      //   condition = Prisma.sql`1=1`; // no filter
      // }

      // ❌ NO ACCESS
      else {
        throw new CustomException('No access', 403);
      }

      const result = await this.getPrismaClient().$queryRaw<any[]>(
        Prisma.sql`
    SELECT *
    FROM ${Prisma.raw(`"${schemaName}".tam_cdc_approval_process`)} cap
    JOIN ${Prisma.raw(`"${schemaName}".tam_cdc_approval_process_log`)} cal
      ON cal.approval_id = cap.approval_id
      WHERE ${condition}
      AND cap.parent_table = ${tableName}
      `,
      );

      const formattedResult = result.map((row) => ({
        ...row,
        maker_ts: row.maker_ts ? new Date(row.maker_ts).toISOString() : null,
        trs_modified_date: row.trs_modified_date
          ? new Date(row.trs_modified_date).toISOString()
          : null,
      }));

      return {
        data: formattedResult,
        status: 'success',
        message: 'Data fetched successfully',
      };
    } catch (error) {
      console.error('DB Error:', error);
      throw error;
    }
  }

  async getAppTenant(tenant: string) {
    const schemaName = this.tenantContextService.getSchema();
    try {
      const result = await this.getPrismaClient().$queryRaw<any[]>(
        Prisma.sql`SELECT * FROM ${Prisma.raw(`"${schemaName}".tam_tenant`)}`,
      );

      return {
        data: result,
        status: 'success',
        message: 'Data fetched successfully',
      };
    } catch (error) {
      throw error;
    }
  }

  async getAppTenantsLinkedWithApp(
    tenant: string,
    agCode: string,
    appCode: string,
  ) {
    try {
      const schemaName = this.tenantContextService.getSchema();
      const result = await this.getPrismaClient().$queryRaw<any[]>(
        Prisma.sql`SELECT *
         FROM ${Prisma.raw(`"${schemaName}".tam_tenant`)} at
         JOIN ${Prisma.raw(`"${schemaName}".tam_tenant_app`)} aat ON at.at_id = aat.at_id
         WHERE aat.tenant_code = ${tenant}
           AND aat.ag_code = ${agCode}
           AND aat.app_code = ${appCode}`,
      );
      return {
        data: result,
        status: 'success',
        message: 'Data fetched successfully',
      };
    } catch (error) {
      return {
        data: [],
        status: 'error',
        message: 'Error fetching data',
      };
    }
  }

  async insertIntoTable(
    tableName: string,
    schema: string,
    data: Record<string, any>,
  ) {
    try {
      if (!tableName) throw new Error('Table or schema missing');

      const columns = Object.keys(data);
      const values = Object.values(data);
      const schemaName = this.tenantContextService.getSchema();

      const columnClause = Prisma.raw(columns.join(', '));
      const valuePlaceholders = Prisma.join(
        values.map((val) => Prisma.sql`${val}`),
        ', ',
      );

      const result = await this.getPrismaClient().$queryRaw<any[]>(
        Prisma.sql`
        INSERT INTO ${Prisma.raw(`${schemaName.toLowerCase()}.${tableName}`)} (${columnClause})
        VALUES (${valuePlaceholders})
        RETURNING *
      `,
      );

      return {
        message: `${tableName} inserted successfully`,
        data: result[0],
      };
    } catch (error) {
      throw error;
    }
  }

  async updateTable(
    tableName: string,
    schema: string,
    data: Record<string, any>,
    whereKey: string,
  ) {
    try {
      if (!tableName) throw new Error('Table or schema missing');

      const columns = Object.keys(data).filter((col) => col !== whereKey);
      const whereValue = data[whereKey];
      const schemaName = this.tenantContextService.getSchema();

      // Build SET clause parts as Prisma.sql fragments
      const setParts = columns.map(
        (col) => Prisma.sql`${Prisma.raw(col)} = ${data[col]}`,
      );

      const setClause = Prisma.join(setParts, ', ');

      const result = await this.getPrismaClient().$queryRaw<any[]>(
        Prisma.sql`
        UPDATE ${Prisma.raw(`${schemaName.toLowerCase()}.${tableName}`)}
        SET ${setClause}
        WHERE ${Prisma.raw(whereKey)} = ${whereValue}
        RETURNING *
      `,
      );

      return {
        message: `${tableName} updated successfully`,
        data: result[0],
      };
    } catch (error) {
      throw error;
    }
  }

  async postAppTenant(tenant: string, appTenantList: any[]) {
    try {
      if (!tenant) throw new Error('tenant is required');
      if (typeof appTenantList !== 'object' || !Array.isArray(appTenantList)) {
        throw new Error('appTenantList must be an array');
      }

      for (const appTenant of appTenantList) {
        if (appTenant.at_id) {
          await this.updateTable('tam_tenant', tenant, appTenant, 'at_id');
        } else {
          await this.insertIntoTable('tam_tenant', tenant, appTenant);
        }
      }
      return {
        message: `${appTenantList.length} records processed successfully`,
      };
    } catch (error) {
      throw error;
    }
  }

  async deleteAppTenant(tenant: string, appTenantIdList: number[]) {
    try {
      if (!Array.isArray(appTenantIdList) || appTenantIdList.length === 0) {
        throw new Error('appTenantIdList must be a non-empty array');
      }
      const schemaName = this.tenantContextService.getSchema();

      const idList = Prisma.join(
        appTenantIdList.map((id) => Prisma.sql`${id}`),
        ', ',
      );

      await this.getPrismaClient().$queryRaw<any>(
        Prisma.sql`
        DELETE FROM ${Prisma.raw(`"${schemaName}".tam_tenant`)}
        WHERE at_id = ANY(ARRAY[${idList}]::int[])
      `,
      );

      return {
        message: `${appTenantIdList.length} records deleted successfully`,
      };
    } catch (error) {
      throw error;
    }
  }

  async syncAppTenants(
    tenant: string,
    agCode: string,
    appCode: string,
    appTenants: { at_id: number }[],
  ) {
    if (!tenant || !agCode || !appCode) {
      throw new Error('tenant, agCode and appCode are required');
    }

    if (!Array.isArray(appTenants) || appTenants.length === 0) return;

    // 1. Fetch existing
    const existing = await this.getPrismaClient().app_app_tenant.findMany({
      where: {
        tenant_code: tenant,
        ag_code: agCode,
        app_code: appCode,
      },
      select: { at_id: true },
    });

    const existingAtIds = existing.map((e) => e.at_id);
    const incomingAtIds = appTenants.map((a) => BigInt(a.at_id));

    // 2. Compute diff
    const toDelete = existingAtIds.filter((id) => !incomingAtIds.includes(id));
    const toInsert = appTenants.filter((a) => !existingAtIds.includes(BigInt(a.at_id)));

    // 3. Delete
    if (toDelete.length > 0) {
      await this.getPrismaClient().app_app_tenant.deleteMany({
        where: {
          tenant_code: tenant,
          ag_code: agCode,
          app_code: appCode,
          at_id: { in: toDelete },
        },
      });
    }

    // 4. Insert
    for (const appTenant of toInsert) {
      await this.insertIntoTable('tam_tenant_app', tenant, {
        tenant_code: tenant,
        ag_code: agCode,
        app_code: appCode,
        at_id: appTenant.at_id,
      });
    }

    return {
      inserted: toInsert.length,
      deleted: toDelete.length,
    };
  }
}
