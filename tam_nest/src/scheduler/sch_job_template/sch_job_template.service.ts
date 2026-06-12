import { HttpStatus, Injectable, Scope } from '@nestjs/common';
// import { PrismaService } from "src/prisma/prisma.service";
import {
  Createsch_job_templateDto,
  job_type_sch_job_template,
} from './dto/Createsch_job_template.dto';
import {
  ConflictException,
  CustomException,
  NotFoundException,
} from 'src/customException';
import {
  serializeRawResult,
  TABLE_ID_MAP,
  TableName,
  TABLES,
} from 'src/utility/utility';
import { Prisma } from '@prisma/client';
import { JwtService } from '@nestjs/jwt';
import { CdcApprovalAccessCheckService } from 'src/cdcApprovalAccessCheck';
import { UsersService } from 'src/tam_user_management/usersTable/users.service';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';

@Injectable()
export class SchedulerTemplateService {
  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
    private readonly cdcApprovalCheckService: CdcApprovalAccessCheckService,
  ) { } 

  getPrismaClient() {
    return this.tenantPrismaService.getClient(
      this.tenantContextService.getSchema(),
    );
  }

  //  CREATE TEMPLATE

  // async createJobTemplate(token: string, data: Createsch_job_templateDto, tableName: TableName) {
  //   try {

  //     if (!token) throw new CustomException("Unauthorized", 401);

  //     const schemaName = process.env.POSTGRES_SCHEMANAME!;
  //     const cdcTableConfigEntry = await this.prisma.cdcTableConfig.findUnique({
  //       where: {
  //         table_name: 'tam_sch_job_template',
  //       },
  //     });
  //     const isCdcTable = cdcTableConfigEntry.cdc_enabled ?? false;
  //     // const isCdcTable = TABLES.includes(tableName);
  //     const idColumn = TABLE_ID_MAP[tableName] || "id";

  //     const decoded = await this.jwtService.decode(token);
  //     const username = decoded.loginId;

  //     if (!Object.values(job_type_sch_job_template).includes(data.job_type)) {
  //       throw new CustomException("Invalid job_type", 400);
  //     }

  //     const serializeData = (obj: any) =>
  //       JSON.parse(JSON.stringify(obj, (_, v) =>
  //         typeof v === "bigint" ? v.toString() : v
  //     ));

  //     if (isCdcTable) {
  //       // ✅ Permission check
  //       const role = await this.usersService.getUserAccess(token);
  //       const access = this.cdcApprovalCheckService.getAccessType(
  //         role,
  //         "schedular",
  //         tableName
  //       );
  //       if (!access?.isMaker) {
  //         throw new CustomException("Only MAKER can perform this action", 403);
  //       }

  //       // ✅ request_change function call — INSERT
  //       const result = await this.prisma.$queryRaw<any>`
  //         SELECT ${Prisma.raw(schemaName)}.request_change(
  //           p_table_name       := ${tableName},
  //           p_operation_type   := ${'INSERT'},
  //           p_record_id        := ${null},
  //           p_record_id_column := ${Prisma.raw(`'${idColumn}'`)},
  //           p_changes          := ${JSON.stringify(serializeData(data))}::JSONB,
  //           p_maker_id         := ${username},
  //           p_maker_remarks    := ${null},
  //           p_schema           := ${schemaName}
  //         )
  //       `;

  //       return {
  //         success: true,
  //         message: "Sent for approval",
  //         recordId: result?.[0]?.request_change ?? null,
  //       };

  //     }

  //     const template = await this.prisma.sch_job_template.create({
  //       data,
  //     });

  //     return {
  //       success: true,
  //       message: "Job template created successfully",
  //       data: template,
  //     };
  //   } catch (error: any) {
  //     console.log("error", error)
  //     if (error.code === "P2002") {
  //       throw new ConflictException("Template already exists");
  //     }

  //     throw new CustomException(
  //       error.message || "Template creation failed",
  //       500
  //     );
  //   }
  // }

  async createJobTemplate(
    token: string,
    data: Createsch_job_templateDto,
    tableName: TableName,
  ) {
    try {
      if (!token) throw new CustomException('Unauthorized', 401);

      const schemaName = this.tenantContextService.getSchema(); 
      const cdcTableConfigEntry =
        await this.getPrismaClient().cdcTableConfig.findUnique({
          where: {
            table_name: 'tam_sch_job_template',
          },
        });
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
      // const isCdcTable = TABLES.includes(tableName);
      const idColumn = TABLE_ID_MAP[tableName] || 'id';
      const decoded = await this.jwtService.decode(token);
      const username = decoded.loginId;

      if (!Object.values(job_type_sch_job_template).includes(data.job_type)) {
        throw new CustomException('Invalid job_type', 400);
      }

      const serializeData = (obj: any) =>
        JSON.parse(
          JSON.stringify(obj, (_, v) =>
            typeof v === 'bigint' ? v.toString() : v,
          ),
        );

      if (isCdcTable) {
        // ✅ Permission check
        const role = await this.usersService.getUserAccess(token);
        const access = this.cdcApprovalCheckService.getAccessType(
          role,
          'schedular',
          tableName,
        );
        if (!access?.isMaker) {
          throw new CustomException('Only MAKER can perform this action', 403);
        }

        // ✅ request_change function call — INSERT
        const result = await this.getPrismaClient().$queryRaw<any>`
          SELECT ${Prisma.raw(schemaName)}.request_change(
            p_table_name       := ${tableName},
            p_operation_type   := ${'INSERT'},
            p_record_id        := ${null},
            p_record_id_column := ${Prisma.raw(`'${idColumn}'`)},
            p_changes          := ${JSON.stringify(serializeData(data))}::JSONB,
            p_maker_id         := ${username},
            p_maker_remarks    := ${null},
            p_schema           := ${schemaName}
          )
        `;

        return {
          success: true,
          message: 'Sent for approval',
          recordId: result?.[0]?.request_change ?? null,
        };
      }

      const template = await this.getPrismaClient().sch_job_template.create({
        data,
      });

      return {
        success: true,
        message: 'Job template created successfully',
        data: template,
      };
    } catch (error: any) {
      console.log('error', error);
      if (error.code === 'P2002') {
        throw new ConflictException(`A template with the name ${data.name} already exists`);
      }

      throw new CustomException(
        error.message || 'Template creation failed',
        500,
      );
    }
  }

  //  GET ALL + SEARCH + PAGINATION

  // async getAllJobTemplates(
  //   token: string,
  //   tableName: TableName,
  //   search?: string,
  //   page: number = 1,
  //   limit: number = 10,
  //   app?: string,
  //   product?: string
  // ) {
  //   try {
  //     if (!token) {
  //       throw new CustomException("Unauthorized", 401);
  //     }
  //     console.log("tableName", tableName)
  //     page = Number(page) || 1;
  //     limit = Number(limit) || 10;

  //     const skip = (page - 1) * limit;

  //     const schemaName = process.env.POSTGRES_SCHEMANAME!;
  //     const cdcTableConfigEntry = await this.prisma.cdcTableConfig.findUnique({
  //       where: {
  //         table_name: 'tam_sch_job_template',
  //       },
  //     });
  //     const isCdcTable = cdcTableConfigEntry.cdc_enabled ?? false;
  //     console.log("isCdcTable", isCdcTable)
  //     // const isCdcTable = TABLES.includes(tableName);

  //     if (isCdcTable) {

  //       const role = await this.usersService.getUserAccess(token);

  //       const access =
  //         this.cdcApprovalCheckService.getAccessType(
  //           role,
  //           "schedular",
  //           tableName
  //         );

  //       if (!access?.isMaker && !access?.isChecker) {
  //         throw new CustomException("Access denied", 403);
  //       }
  //       console.log("tableName", tableName)
  //       const idColumn = TABLE_ID_MAP[tableName] || "id";
  //       console.log("idColumn", idColumn)

  //       // ✅ SEARCH FILTER
  //       const searchCondition = search
  //         ? Prisma.sql`AND (
  //           CAST(o.code AS TEXT) ILIKE ${'%' + search + '%'}
  //           OR CAST(o.type AS TEXT) ILIKE ${'%' + search + '%'}
  //         )`
  //         : Prisma.empty;

  //       // ✅ APP FILTER
  //       const appCondition = app
  //         ? Prisma.sql`AND o.trs_app_code = ${app}`
  //         : Prisma.empty;

  //       // ✅ PRODUCT FILTER
  //       const productCondition = product
  //         ? Prisma.sql`AND o.trs_product_code = ${product}`
  //         : Prisma.empty;

  //       // ---------- DATA ----------
  //       const data = await this.prisma.$queryRaw<any[]>(
  //         Prisma.sql`
  //       SELECT *
  //       FROM ${Prisma.raw(`"${schemaName}"."${tableName}"`)} o
  //       WHERE NOT EXISTS (
  //         SELECT 1
  //         FROM ${Prisma.raw(`"${schemaName}"."tam_cdc_approval_process"`)} a
  //         WHERE a.parent_table = ${tableName}
  //         AND a.parent_record_id::int = o.${Prisma.raw(idColumn)}
  //         AND a.operation_type = 'UPDATE'
  //         AND a.status = 'CREATED'
  //       )
  //       ${searchCondition}
  //       ${appCondition}
  //       ${productCondition}
  //       ORDER BY o.${Prisma.raw(idColumn)} DESC
  //       LIMIT ${limit}
  //       OFFSET ${skip}
  //     `
  //       );

  //       const countResult = await this.prisma.$queryRaw<any[]>(
  //         Prisma.sql`
  //       SELECT COUNT(*) as total
  //       FROM ${Prisma.raw(`"${schemaName}"."${tableName}"`)} o
  //       WHERE 1=1
  //       ${searchCondition}
  //       ${appCondition}
  //       ${productCondition}
  //     `
  //       );

  //       const totalCount = Number(countResult[0]?.total || 0);

  //       return {
  //         success: true,
  //         data,
  //         count: totalCount,
  //         totalPages: Math.ceil(totalCount / limit),
  //         page,
  //         limit,
  //       };
  //     }

  //     /* SEARCH CONDITION */

  //     const whereCondition: any = {};

  //     if (search?.trim()) {
  //       whereCondition.OR = [
  //         {
  //           code: {
  //             contains: search,
  //             mode: "insensitive",
  //           },
  //         },
  //         {
  //           type: {
  //             contains: search,
  //             mode: "insensitive",
  //           },
  //         },
  //       ];
  //     }

  //     if (app) {
  //       whereCondition.trs_app_code = app.trim();
  //     }

  //     // ✅ PRODUCT FILTER
  //     if (product) {
  //       whereCondition.trs_product_code = product.trim();
  //     }

  //     const [data, totalCount] = await Promise.all([
  //       this.prisma.sch_job_template.findMany({
  //         where: whereCondition,
  //         skip,
  //         take: limit,
  //         orderBy: { schjt_id: "desc" },
  //       }),

  //       this.prisma.sch_job_template.count({
  //         where: whereCondition,
  //       }),
  //     ]);

  //     console.log("data", data)

  //     return {
  //       success: true,
  //       data,
  //       count: totalCount,
  //       totalPages: Math.ceil(totalCount / limit),
  //       page,
  //       limit,
  //     };

  //   } catch (error: any) {
  //     console.error("GET JOB TEMPLATE ERROR:", error);

  //     throw new CustomException(
  //       error.message || "Failed to fetch templates",
  //       HttpStatus.INTERNAL_SERVER_ERROR
  //     );
  //   }
  // }

  async getAllJobTemplates(
    token: string,
    tableName: TableName,
    search?: string,
    page: number = 1,
    limit: number = 10,
    app?: string,
    product?: string,
  ) {
    try {
      if (!token) {
        throw new CustomException('Unauthorized', 401);
      }

      page = Number(page) || 1;
      limit = Number(limit) || 10;

      const skip = (page - 1) * limit;

      const schemaName = this.tenantContextService.getSchema(); //process.env.POSTGRES_SCHEMANAME!;
      const cdcTableConfigEntry =
        await this.getPrismaClient().cdcTableConfig.findUnique({
          where: {
            table_name: 'tam_sch_job_template',
          },
        });
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;

      // const isCdcTable = TABLES.includes(tableName);

      if (isCdcTable) {
        const role = await this.usersService.getUserAccess(token);

        const access = this.cdcApprovalCheckService.getAccessType(
          role,
          'schedular',
          tableName,
        );

        if (!access?.isMaker && !access?.isChecker) {
          throw new CustomException('Access denied', 403);
        }

        const idColumn = TABLE_ID_MAP[tableName] || 'id';

        // ✅ SEARCH FILTER
        const searchCondition = search
          ? Prisma.sql`AND (
            CAST(o.code AS TEXT) ILIKE ${'%' + search + '%'}
            OR CAST(o.type AS TEXT) ILIKE ${'%' + search + '%'}
          )`
          : Prisma.empty;

        // ✅ APP FILTER
        const appCondition = app
          ? Prisma.sql`AND o.trs_app_code = ${app}`
          : Prisma.empty;

        // ✅ PRODUCT FILTER
        const productCondition = product
          ? Prisma.sql`AND o.trs_product_code = ${product}`
          : Prisma.empty;

        // ---------- DATA ----------
        const data = await this.getPrismaClient().$queryRaw<any[]>(
          Prisma.sql`
        SELECT *
        FROM ${Prisma.raw(`"${schemaName}"."${tableName}"`)} o
        WHERE NOT EXISTS (
          SELECT 1
          FROM ${Prisma.raw(`"${schemaName}"."tam_cdc_approval_process"`)} a
          WHERE a.parent_table = ${tableName}
          AND a.parent_record_id::int = o.${Prisma.raw(idColumn)}
          AND a.operation_type = 'UPDATE'
          AND a.status = 'CREATED'
        )
        ${searchCondition}
        ${appCondition}
        ${productCondition}
        ORDER BY o.${Prisma.raw(idColumn)} DESC
        LIMIT ${limit}
        OFFSET ${skip}
      `,
        );

        const countResult = await this.getPrismaClient().$queryRaw<any[]>(
          Prisma.sql`
        SELECT COUNT(*) as total
        FROM ${Prisma.raw(`"${schemaName}"."${tableName}"`)} o
        WHERE 1=1
        ${searchCondition}
        ${appCondition}
        ${productCondition}
      `,
        );

        const totalCount = Number(countResult[0]?.total || 0);

        return {
          success: true,
          data,
          count: totalCount,
          totalPages: Math.ceil(totalCount / limit),
          page,
          limit,
        };
      }

      /* SEARCH CONDITION */

      const whereCondition: any = {};

      if (search?.trim()) {
        whereCondition.OR = [
          {
            code: {
              contains: search,
              mode: 'insensitive',
            },
          },
          {
            type: {
              contains: search,
              mode: 'insensitive',
            },
          },
        ];
      }

      if (app) {
        whereCondition.trs_app_code = app.trim();
      }

      // ✅ PRODUCT FILTER
      if (product) {
        whereCondition.trs_product_code = product.trim();
      }

      const [data, totalCount] = await Promise.all([
        this.getPrismaClient().sch_job_template.findMany({
          where: whereCondition,
          skip,
          take: limit,
          orderBy: { schjt_id: 'desc' },
        }),

        this.getPrismaClient().sch_job_template.count({
          where: whereCondition,
        }),
      ]);

      return {
        success: true,
        data,
        count: totalCount,
        totalPages: Math.ceil(totalCount / limit),
        page,
        limit,
      };
    } catch (error: any) {
      console.error('GET JOB TEMPLATE ERROR:', error);

      throw new CustomException(
        error.message || 'Failed to fetch templates',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  //  GET BY ID

  async getJobTemplateById(token: string, id:  bigint | number) {
    try {
      if (!token) throw new CustomException('Unauthorized', 401);

      const template = await this.getPrismaClient().sch_job_template.findUnique(
        {
          where: { schjt_id:  BigInt(id) },
        },
      );

      if (!template) {
        throw new NotFoundException(`Template ${id} not found`);
      }

      return {
        success: true,
        data: template,
      };
    } catch (error) {
      if (error instanceof CustomException) throw error;

      throw new CustomException(
        'Failed to fetch template',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  //  UPDATE (EDIT)

  async updateJobTemplate(
    token: string,
    id: number,
    tableName: any,
    data: any, // Partial<Createsch_job_templateDto>,
    username: string,
    remarks?: string,
  ) {
    try {
      if (!token) throw new CustomException('Unauthorized', 401);
      const schemaName = this.tenantContextService.getSchema(); //process.env.POSTGRES_SCHEMANAME!;
      const cdcTableConfigEntry =
        await this.getPrismaClient().cdcTableConfig.findUnique({
          where: {
            table_name: 'tam_sch_job_template',
          },
        });
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
      // const normalizedTable = tableName;
      // const isCdcTable = TABLES.includes(tableName);

      const idColumn = TABLE_ID_MAP[tableName] || 'id';

      // ✅ check record exists
      const existing = await this.getPrismaClient().sch_job_template.findUnique(
        {
          where: { schjt_id: id },
        },
      );

      if (!existing) {
        throw new NotFoundException(`Template ${id} not found`);
      }
      const actualData = data?.data ?? data;

      // ✅ clean data (BigInt safe)
      const cleanData = JSON.parse(
        JSON.stringify(actualData, (_, v) =>
          typeof v === 'bigint' ? v.toString() : v,
        ),
      );

      if (isCdcTable) {
        const role = await this.usersService.getUserAccess(token);
        const access = this.cdcApprovalCheckService.getAccessType(
          role,
          'schedular',
          tableName,
        );
        if (!access?.isMaker)
          throw new CustomException('Only MAKER can perform this action', 403);

        const result = await this.getPrismaClient().$queryRaw<any>`
        SELECT ${Prisma.raw(schemaName)}.request_change(
          p_table_name       := ${tableName},
          p_operation_type   := ${'UPDATE'},
          p_record_id        := ${String(id)},
          p_record_id_column := ${idColumn},
          p_changes          := ${JSON.stringify(cleanData)}::jsonb,  -- ✅ FIX
          p_maker_id         := ${username},
          p_maker_remarks    := ${remarks || null},
          p_schema           := ${schemaName}
        )
      `;
        return {
          success: true,
          message: 'Sent for approval',
          recordId: result?.[0]?.request_change ?? null,
        };
      }

      const updated = await this.getPrismaClient().sch_job_template.update({
        where: { schjt_id: id },
        data,
      });

      return {
        success: true,
        message: 'Template updated successfully',
        data: updated,
      };
    } catch (error: any) {
      console.log('error', error);
      if (error.code === 'P2002') {
        throw new ConflictException('Duplicate template');
      }

      throw new CustomException(
        error.message || 'Update failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  //  DELETE

  async deleteJobTemplate(token: string, id: number) {
    try {
      if (!token) throw new CustomException('Unauthorized', 401);

      await this.getPrismaClient().sch_job_template.delete({
        where: { schjt_id: id },
      });

      return {
        success: true,
        message: 'Template deleted successfully',
      };
    } catch (error: any) {
      throw new CustomException(
        error.message || 'Delete failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
