import { Injectable } from '@nestjs/common';
import { Createapp_deploy_detailDto } from './dto/Createapp_deploy_detail.dto';
import { Prisma, Role } from '@prisma/client';
import { BadRequestException, CustomException, UnauthorizedException } from 'src/customException';
import { CdcApprovalAccessCheckService } from 'src/cdcApprovalAccessCheck';
import { parseCompositeKey, serializeRawResult, TABLE_ID_MAP, TableName, TABLES } from 'src/utility/utility';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from 'src/tam_user_management/usersTable/users.service';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';

@Injectable()
export class AppDeployDetailService {
  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
    private readonly usersService: UsersService,
    private readonly cdcApprovalCheckService: CdcApprovalAccessCheckService,
    private readonly jwtService: JwtService
  ) { }

  getPrismaClient() {
    return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
  }

  getAccessType(
    role: any,
    moduleKey: keyof Role,
    context: 'appDeploy' | 'checkApproval'
  ) {
    const value = role[moduleKey];

    const canView = (value & 1) > 0;
    const canEdit = (value & 2) > 0;

    if (context === 'appDeploy') {
      return {
        isMaker: canEdit,     // edit → maker
        isChecker: canView,   // view → checker
        value
      };
    }

    if (context === 'checkApproval') {
      return {
        isMaker: canView,     // view → maker
        isChecker: canEdit,   // edit → checker
        value
      };
    }
  }

  async createDeployDetails(token: string, data: Createapp_deploy_detailDto) {
    try {
      const role = await this.usersService.getUserAccess(token);
      const access = this.getAccessType(
        role,
        "release_management",
        "appDeploy"
      );
      if (!access?.isMaker) {
        throw new CustomException("Only MAKER can create", 403);
      }

      return await this.getPrismaClient().app_deploy_detail.create({ data });

    } catch (error) {
      console.error('ERROR', error);

      let message = 'Something went wrong';

      if (error instanceof Error) {
        message = error.message;
      } else if (typeof error === 'string') {
        message = error;
      }

      throw new BadRequestException(message);
    }
  }


  async getDeployDetailList(token: string) {
    try {
      const role = await this.usersService.getUserAccess(token);
      const access = this.getAccessType(
        role,
        "release_management",   // ✅ module
        "appDeploy"             // ✅ context
      );
      if (!access?.isChecker && !access?.isMaker) {
        throw new CustomException("No access", 403);
      }

      return await this.getPrismaClient().app_deploy_detail.findMany();

    } catch (error) {
      console.error('ERROR', error);

      let message = 'Something went wrong';

      if (error instanceof Error) {
        message = error.message;
      } else if (typeof error === 'string') {
        message = error;
      }

      throw new BadRequestException(message);
    }
  }

  async getByIdDeployDetails(id: number) {
    try {
      const result = await this.getPrismaClient().app_deploy_detail.findUnique({
        where: {
          deploy_id: id
        }
      });
      return JSON.parse(JSON.stringify(result, (_, value) =>
        typeof value === 'bigint' ? value.toString() : value,
      ));
    } catch (error) {
      console.log("error", error);
      throw error;
    }
  }

  //GETALL

  async getAllAppDeployDetails(
    token: string,
    tableName: TableName,
    page: number = 1,
    limit: number = 10,
    search: string = '',
    app?: string,
    product?: string
  ) {
    try {
      if (!token) {
        throw new UnauthorizedException("Token missing");
      }

      const schemaName = this.tenantContextService.getSchema();

      const offset = (page - 1) * limit;

      // Build search condition dynamically based on columns of the table
      // Get columns first
      const columns = await this.getPrismaClient().$queryRaw<{ column_name: string }[]>(
        Prisma.sql`
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_schema = ${schemaName}
        AND table_name = ${tableName}
        AND data_type IN ('character varying', 'text')
      `
      );

      // const searchCondition = search && columns.length > 0
      //   ? Prisma.sql`WHERE (${Prisma.raw(
      //     columns.map(c => `CAST(${c.column_name} AS TEXT) ILIKE '%${search}%'`).join(' OR ')
      //   )})`
      //   : Prisma.sql``;

      const whereCondition: any = {};

      if (app) whereCondition.trs_app_code = app;
      if (product) whereCondition.trs_product_code = product;

      if (search && columns.length > 0) {
        whereCondition.OR = columns.map(c => ({
          [c.column_name]: { contains: search, mode: 'insensitive' }
        }));
      }

      const isCdcTable = TABLES.includes(tableName);
      if (isCdcTable) {
        const role = await this.usersService.getUserAccess(token);
        const access = this.cdcApprovalCheckService.getAccessType(
          role,
          "release_management",
          tableName
        );
        const idColumn = TABLE_ID_MAP[tableName] || "id";
        if (!access?.isMaker) {
          throw new CustomException("Only MAKER can perform this action", 403);
        }

        // const filterCondition = Prisma.sql`

        //   ${app
        //       ? Prisma.sql`OR o.trs_app_code = ${app}`
        //       : Prisma.empty}

        //   ${product
        //       ? Prisma.sql`OR o.trs_product_code = ${product}`
        //       : Prisma.empty}
        // `;

        const filterCondition = Prisma.sql`
          AND o.trs_app_code != '0000'
          AND o.trs_product_code != '0000_0000'
          ${app
            ? Prisma.sql`AND o.trs_app_code = ${app}`
            : Prisma.empty}
          ${product
            ? Prisma.sql`AND o.trs_product_code = ${product}`
            : Prisma.empty}
        `;

        const cdcCondition = Prisma.sql`
        NOT EXISTS (
          SELECT 1
          FROM ${Prisma.raw(`${schemaName}.tam_cdc_approval_process`)} a
          WHERE a.parent_table = ${tableName}
          AND a.parent_record_id::int = o.${Prisma.raw(idColumn)}
          AND a.operation_type = 'UPDATE'
          AND a.status = 'CREATED'
        )
          ${filterCondition}
      `;

        const whereClause = search && columns.length > 0
          ? Prisma.sql`WHERE ${cdcCondition} AND (${Prisma.raw(
            columns.map(c => `CAST(o.${c.column_name} AS TEXT) ILIKE '%${search}%'`).join(' OR ')
          )})`
          : Prisma.sql`WHERE ${cdcCondition}`;

        const [result, countResult] = await Promise.all([
          this.getPrismaClient().$queryRaw<any[]>(
            Prisma.sql`
            SELECT *
            FROM ${Prisma.raw(`${schemaName}.${tableName}`)} o
            ${whereClause}
            LIMIT ${limit} OFFSET ${offset}
          `
          ),
          this.getPrismaClient().$queryRaw<{ count: bigint }[]>(
            Prisma.sql`
            SELECT COUNT(*) as count
            FROM ${Prisma.raw(`${schemaName}.${tableName}`)} o
            ${whereClause}
          `
          )
        ]);
        const formattedResult = result.map((row) => ({
          ...row,
          trs_modified_date: row.trs_modified_date ? new Date(row.trs_modified_date).toISOString() : null,
        }));

        return {
          data: result ? serializeRawResult(formattedResult) : [],
          total: Number(countResult[0].count),
          page,
          limit,
          totalPages: Math.ceil(Number(countResult[0].count) / limit)
        };
      }

      // const [result, countResult] = await Promise.all([
      //   this.getPrismaClient().$queryRaw<any[]>(
      //     Prisma.sql`
      //     SELECT *
      //     FROM ${Prisma.raw(`${schemaName}.${parentTable}`)} o
      //     ${searchCondition}
      //     LIMIT ${limit} OFFSET ${offset}
      //   `
      //   ),
      //   this.getPrismaClient().$queryRaw<{ count: bigint }[]>(
      //     Prisma.sql`
      //     SELECT COUNT(*) as count
      //     FROM ${Prisma.raw(`${schemaName}.${parentTable}`)} o
      //     ${searchCondition}
      //   `
      //   )
      // ]);
      const [result, countResult] = await Promise.all([
        this.getPrismaClient().app_deploy_detail.findMany({
          where: whereCondition,
          skip: offset,        // ← 'skip' வேணும், 'offset' இல்லை
          take: limit,
          orderBy: { deploy_id: "desc" },
        }),

        this.getPrismaClient().app_deploy_detail.count({
          where: whereCondition,
        }),
      ]);

      return {
        data: result ? serializeRawResult(result) : [],
        total: countResult,
        page,
        limit,
        totalPages: Math.ceil(countResult / limit)
      };

    } catch (error) {
      console.log('ERROR', error);
      let message = 'Something went wrong';
      if (error instanceof Error) message = error.message;
      else if (typeof error === 'string') message = error;
      throw new BadRequestException(message);
    }
  }

  // ✅ INSERT
  async createAppDeployDetails(token: string, tableName: any, data: any, remarks?: string) {
    try {
      const schemaName = this.tenantContextService.getSchema();
      const isCdcTable = TABLES.includes(tableName);
      const idColumn = TABLE_ID_MAP[tableName] || "id";
      const decoded = await this.jwtService.decode(token);
      const username = decoded.loginId;

      // check the bldc key already exist , if exist update the data , if data come from portal
      const isExisting = await this.getPrismaClient().app_deploy_detail.findFirst({
        where: {
          build_key: data.build_key
        }
      })

      // ─────────────────────────────────────
      // ✅ CDC INSERT
      // ─────────────────────────────────────
      if (isCdcTable) {

        const result = await this.getPrismaClient().$queryRaw<any>`
          SELECT ${Prisma.raw(schemaName)}.request_change(
            p_table_name       := ${tableName},
            p_operation_type   := ${'INSERT'},
            p_record_id        := ${null},
            p_record_id_column := ${Prisma.raw(`'${idColumn}'`)},
            p_changes          := ${JSON.stringify(data)}::JSONB,
            p_maker_id         := ${username},
            p_maker_remarks    := ${remarks || null},
            p_schema           := ${schemaName}
          )
        `;

        return {
          success: true,
          message: "Sent for approval",
          recordId: result?.[0]?.request_change ?? null,
        };
      }

      // ─────────────────────────────────────
      // ✅ NORMAL INSERT
      // ─────────────────────────────────────
      const keys = Object.keys(data);
      const values = Object.values(data);

      if (!keys.length) throw new CustomException("Insert data is empty", 400);

      const isDateLike = (v: any): boolean => {
        if (v instanceof Date) return true;
        if (typeof v !== "string") return false;
        return /^\d{4}-\d{2}-\d{2}([ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?Z?)?$/.test(v);
      };

      const columns = keys
        .map((k) => Prisma.raw(`"${k}"`))
        .reduce((a, b) => Prisma.sql`${a}, ${b}`);

      const sqlValues = values.map((v) => {
        if (v === null || v === undefined) return Prisma.sql`NULL`;
        if (v instanceof Date) return Prisma.sql`${v.toISOString()}::timestamp`;
        if (isDateLike(v)) return Prisma.sql`${v}::timestamp`;
        return Prisma.sql`${v}`;
      });

      const vals = sqlValues.length > 1
        ? sqlValues.reduce((a, b) => Prisma.sql`${a}, ${b}`)
        : sqlValues[0];

      // const result = await this.getPrismaClient().$queryRaw(
      //   Prisma.sql`
      //     INSERT INTO ${Prisma.raw(`"${schemaName}"."${tableName}"`)}
      //     (${columns})
      //     VALUES (${vals})
      //     RETURNING *
      //   `
      // );
      let result;
      if (isExisting) {
        result = await this.getPrismaClient().app_deploy_detail.update({
          where: {
            deploy_id: isExisting.deploy_id
          },
          data: data
        })
      } else {
        result = await this.getPrismaClient().app_deploy_detail.create({
          data: data
        })
      }
      return result;

    } catch (error: any) {
      throw new CustomException(error?.message || "Error in create", error?.status || 500);
    }
  }

  async updateFromCodeGeneration(id: any, data: any, token?: string, tableName: any = 'tam_app_deploy_dtl') {
    try {
      const isExisting = await this.getPrismaClient().app_deploy_detail.findUnique({
        where: {
          deploy_id: Number(id)
        }
      })
      if (!isExisting) {
        throw new CustomException("Record not found", 404);
      }

      const parsedData = typeof data === 'string' ? JSON.parse(data) : data;
      delete parsedData?.deploy_id;

      const schemaName = this.tenantContextService.getSchema();
      const isCdcTable = true;   //this defaults to true as it comes from development platform
      const idColumn = TABLE_ID_MAP[tableName] || "deploy_id";
      let username = '';
      if (token) {
        const decoded = await this.jwtService.decode(token);
        username = decoded?.loginId;
      } else {
        username = 'anonymous';
      }

      if (isCdcTable) {
        const result = await this.getPrismaClient().$queryRaw<any>`
          SELECT ${Prisma.raw(schemaName)}.request_change(
            p_table_name       := ${tableName},
            p_operation_type   := ${'UPDATE'},
            p_record_id        := ${String(isExisting?.deploy_id)}, -- ✅ MAIN TABLE ID
            p_record_id_column := ${idColumn}, -- ✅ dynamic PK
            p_changes          := ${parsedData}::jsonb, -- ✅ no stringify
            p_maker_id         := ${username},
            p_maker_remarks    := ${'DDL changes'},
            p_schema           := ${schemaName} -- ✅ dynamic schema
          )
        `;

        return {
          success: true,
          message: "Sent for approval",
          recordId: result?.[0]?.request_change ?? null,
        };
      }

      return await this.getPrismaClient().app_deploy_detail.update({
        where: {
          deploy_id: Number(id)
        },
        data: parsedData
      })
    } catch (error: any) {
      throw new CustomException(error?.message || "Error in update", error?.status || 500);
    }
  }

  // ✅ UPDATE
  async updateAppDeployDetails(
    token: string,
    tableName: any,
    data: any,
    username: string,
    recordId: number,
    remarks?: string
  ) {
    try {
      const schemaName = this.tenantContextService.getSchema();
      const isCdcTable = TABLES.includes(tableName);
      const idColumn = TABLE_ID_MAP[tableName] || "id";
      if (!recordId) {
        throw new CustomException("recordId is required for update", 400);
      }

      // 🔥 STEP 1: Get parent_record_id (main table id)
      let parentId = data.deploy_id;
      if (!parentId) {
        const existing = await this.getPrismaClient().$queryRaw<any[]>`
          SELECT ${Prisma.raw(`"${idColumn}"`)}
          FROM ${Prisma.raw(`"${schemaName}"."${tableName}"`)}
          WHERE ${Prisma.raw(`"${idColumn}"`)} = ${recordId}
          LIMIT 1
        `;

        if (!existing?.length) {
          throw new CustomException("Record not found in main table", 404);
        }

        parentId = existing[0][idColumn];
      }

      // ─────────────────────────────────────
      // ✅ CDC UPDATE
      // ─────────────────────────────────────
      if (isCdcTable) {
        // const role = await this.usersService.getUserAccess(token);
        // const access = this.cdcApprovalCheckService.getAccessType(
        //   role,
        //   "release_management",
        //   tableName
        // );

        // if (!access?.isMaker) {
        //   throw new CustomException("Only MAKER can perform this action", 403);
        // }

        // const result = await this.getPrismaClient().$queryRaw<any>`
        //   SELECT ${Prisma.raw(schemaName)}.request_change(
        //     p_table_name       := ${tableName},
        //     p_operation_type   := ${'UPDATE'},
        //     p_record_id        := ${String(parentId)}, -- 🔥 MAIN TABLE ID
        //     p_record_id_column := ${Prisma.raw(`'${idColumn}'`)},
        //     p_changes          := ${JSON.stringify(data)}::JSONB,
        //     p_maker_id         := ${username},
        //     p_maker_remarks    := ${remarks || null},
        //     p_schema           := ${schemaName}
        //   )
        // `;

        const result = await this.getPrismaClient().$queryRaw<any>`
          SELECT ${Prisma.raw(schemaName)}.request_change(
            p_table_name       := ${tableName},
            p_operation_type   := ${'UPDATE'},
            p_record_id        := ${String(parentId)}, -- ✅ MAIN TABLE ID
            p_record_id_column := ${idColumn}, -- ✅ dynamic PK
            p_changes          := ${data}::jsonb, -- ✅ no stringify
            p_maker_id         := ${username},
            p_maker_remarks    := ${remarks || null},
            p_schema           := ${schemaName} -- ✅ dynamic schema
          )
        `;

        return {
          success: true,
          message: "Sent for approval",
          recordId: result?.[0]?.request_change ?? null,
        };
      }
      // if (isCdcTable) {
      //   const role = await this.usersService.getUserAccess(token);
      //   const access = this.cdcApprovalCheckService.getAccessType(
      //     role,
      //     "release_management",
      //     tableName
      //   );
      //   if (!access?.isMaker) {
      //     throw new CustomException("Only MAKER can perform this action", 403);
      //   }

      //   // ✅ Already pending check — same record-க்கு pending இருக்கா?
      //   const existing = await this.getPrismaClient().$queryRaw<any[]>(
      //     Prisma.sql`
      //       SELECT cdc_id
      //       FROM ${Prisma.raw(`"${schemaName}"."tam_cdc_approval_process"`)}
      //       WHERE parent_table = ${tableName}
      //       AND parent_record_id = ${String(parentId)}
      //       AND status = 'CREATED'
      //     `
      //   );

      //   if (existing?.length) {
      //     throw new CustomException(
      //       `Pending approval already exists for ${tableName}.${parentId}. Please wait for approval or reject it first.`,
      //       400
      //     );
      //   }

      //   const result = await this.getPrismaClient().$queryRaw<any>`
      //     SELECT ${Prisma.raw(schemaName)}.request_change(
      //       p_table_name       := ${tableName},
      //       p_operation_type   := ${'UPDATE'},
      //       p_record_id        := ${parentId},
      //       p_record_id_column := ${idColumn},
      //       p_changes          := ${data}::jsonb,
      //       p_maker_id         := ${username},
      //       p_maker_remarks    := ${remarks || null},
      //       p_schema           := ${schemaName}
      //     )
      //   `;

      //   return {
      //     success: true,
      //     message: "Sent for approval",
      //     recordId: result?.[0]?.request_change ?? null,
      //   };
      // }

      // ─────────────────────────────────────
      // ✅ NORMAL UPDATE
      // ─────────────────────────────────────
      const entries = Object.entries(data);

      if (!entries.length) {
        throw new CustomException("Update data is empty", 400);
      }

      const updates = entries.map(([key, value]) =>
        Prisma.sql`${Prisma.raw(`"${key}"`)} = ${value}`
      );

      const setClause = updates.length > 1
        ? updates.reduce((prev, curr) => Prisma.sql`${prev}, ${curr}`)
        : updates[0];

      const result = await this.getPrismaClient().$queryRaw(
        Prisma.sql`
          UPDATE ${Prisma.raw(`"${schemaName}"."${tableName}"`)}
          SET ${setClause}
          WHERE ${Prisma.raw(`"${idColumn}"`)} = ${parentId}
          RETURNING *
        `
      );

      return result;

    } catch (error: any) {
      throw new CustomException(
        error?.message || "Error in update",
        error?.status || 500
      );
    }
  }

  //APPROVE 
  async approveData(
    token: string,
    approvalId: number,
    approvalStatus: string,
    username: string,
    remarks?: string,
  ) {
    try {
      const role = await this.usersService.getUserAccess(token);
      const access = this.getAccessType(
        role,
        "change_approval",   // ✅ module
        "checkApproval"      // ✅ context
      );
      if (!access?.isChecker) {
        throw new CustomException("Only CHECKER can approve/reject", 403);
      }

      const schemaName = this.tenantContextService.getSchema()
      const fourEyeCheck = (process.env.FOUREYE_CHECK ?? 'false').toLowerCase() === 'true'; //process.env.FOUREYE_CHECK;

      if (approvalStatus === 'APPROVED') {
        await this.getPrismaClient().$queryRaw<any[]>`
          SELECT ${Prisma.raw(schemaName)}.approve_change(
            ${approvalId},
            ${username},
            ${remarks || null},
            ${fourEyeCheck || false}
          )
        `;

        // IF APPROVED, AND IF IT A RULE SETUP , THEN UPDATE IT IN TAM_APP_REGISTRY ALSO
        const result = await this.getPrismaClient().cdcApprovalProcessLogs.findFirst({
          where: {
            approvalId: approvalId,
          }
        })
        const isRuleSetup = result?.tableName == 'tam_rule_setup' ? true : false
        if (isRuleSetup) {
          // ✅ update rule in torus_amd_registry if it exist create if not exist 
          const isRuleExistInAmdRegistry = await this.getPrismaClient().torus_amd_registry.findFirst({
            where: {
              full_key: (result?.modifiedData as any)?.rule_key
            },
          })
          if (isRuleExistInAmdRegistry) {
            await this.getPrismaClient().torus_amd_registry.update({
              where: {
                full_key: (result?.modifiedData as any)?.rule_key
              },
              data: {
                data: (result?.modifiedData as any)?.rule_json?.data,
              },
            })
          } else {
            const { CK, FNGK, FNK, CATK, AFGK, AFK, AFVK, AFSK } = parseCompositeKey((result?.modifiedData as any)?.rule_key)
            await this.getPrismaClient().torus_amd_registry.create({
              data: {
                full_key: (result?.modifiedData as any)?.rule_key,
                ck_code: CK,
                fngk_code: FNGK,
                fnk_code: FNK,
                catk_code: CATK,
                afgk_code: AFGK,
                afk_code: AFK,
                afvk_code: AFVK,
                afsk_code: AFSK,
                data: (result?.modifiedData as any)?.rule_json?.data,
              },
            })
          }
        }
        return { success: true, status: 'APPROVED' };
      }

      if (approvalStatus === 'REJECTED') {
        await this.getPrismaClient().$queryRaw<any[]>`
          SELECT ${Prisma.raw(schemaName)}.reject_change(
            ${approvalId},
            ${username},
            ${remarks || null},
            ${fourEyeCheck || false}
          )
        `;

        return { success: true, status: 'REJECTED' };
      }

    } catch (error) {
      console.error('ERROR', error);

      let message = 'Something went wrong';

      if (error instanceof Error) {
        message = error.message;
      } else if (typeof error === 'string') {
        message = error;
      }

      throw new BadRequestException(message);
    }
  }

  // async approveUpdateData(
  //   tableName: string,
  //   recordId: string,
  //   checkerId: string,
  //   checkerRemarks?: string,
  // ) {
  //   try {
  //     const schemaName = this.tenantContextService.getSchema();
  //     const id = String(recordId);

  //     const result = await this.getPrismaClient().$queryRaw<any[]>`
  //           SELECT * FROM ${Prisma.raw(schemaName)}.approve_change_by_record(
  //               p_table_name      := ${tableName},
  //               p_record_id       := ${id},
  //               p_checker_id      := ${checkerId},
  //               p_checker_remarks := ${checkerRemarks || null}
  //           );
  //         `;

  //     const success = result[0]?.success;
  //     const approvalId = result[0]?.approval_id;

  //     if (success) {
  //       return {
  //         success: true,
  //         message: 'app_deploy_detail update approved and applied successfully',
  //         approvalId: approvalId,
  //         record_id: recordId,
  //         status: 'APPROVED',
  //       };
  //     }
  //   } catch (error) {
  //     throw new CustomException('Error in appDeployDetails', error);
  //   }
  // }
}