import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { parseCompositeKey, TABLE_ID_MAP, TableName } from 'src/utility/utility';
import { Prisma } from '@prisma/client';
import {
  BadRequestException,
  CustomException,
  NotFoundException,
  UnauthorizedException,
} from 'src/customException';
import { CdcApprovalAccessCheckService } from 'src/cdcApprovalAccessCheck';
import { RedisService } from 'src/redisService';
import { UsersService } from 'src/tam_user_management/usersTable/users.service';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';

@Injectable()
export class RuleSetupService {
  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
    private readonly cdcApprovalCheckService: CdcApprovalAccessCheckService,
    private readonly redisService: RedisService,
  ) { }

  getPrismaClient() {
    return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
  }

  /* GET ALL RULES - NON CDC APPROVAL */

  async getRuleSetupList(token: string, page: number = 1, limit: number = 10) {
    try {
      if (!token) {
        throw new UnauthorizedException('Token missing');
      }

      const skip = (page - 1) * limit;

      const [rules, totalCount] = await Promise.all([
        this.getPrismaClient().rule_setup.findMany({
          skip,
          take: limit,
          orderBy: {
            rule_id: 'desc',
          },
        }),

        this.getPrismaClient().rule_setup.count(),
      ]);

      return {
        success: true,
        message: 'Rules fetched successfully',
        data: rules,
        count: totalCount,
        totalPages: Math.ceil(totalCount / limit),
        page,
        limit,
      };
    } catch (error) {
      console.error('ERROR:', error);

      let message = 'Failed to fetch rules';

      if (error instanceof Error) {
        message = error.message;
      }

      throw new BadRequestException(message);
    }
  }

  /* GET ALL RULES - CDC APPROVAL */

  async getAllRuleSetup(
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
        throw new UnauthorizedException('Token missing');
      }
      const skip = (page - 1) * limit;
      const whereCondition: any = {};

      const schemaName = this.tenantContextService.getSchema();
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_rule_setup',
        },
      });
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;

      // const isCdcTable = TABLES.includes(tableName);

      if (isCdcTable) {
        const role = await this.usersService.getUserAccess(token);

        const access = this.cdcApprovalCheckService.getAccessType(
          role,
          'rule_setup',
          tableName,
        );

        if (!access?.isMaker && !access?.isChecker) {
          throw new CustomException('Access denied', 403);
        }

        const idColumn = TABLE_ID_MAP[tableName] || 'id';

        const searchCondition = search
          ? Prisma.sql`AND (
          CAST(o.rule_name AS TEXT) ILIKE ${'%' + search + '%'}
          OR CAST(o.rule_version AS TEXT) ILIKE ${'%' + search + '%'}
          OR CAST(o.rule_type AS TEXT) ILIKE ${'%' + search + '%'}
          OR CAST(o.rule_key AS TEXT) ILIKE ${'%' + search + '%'}
        )`
          : Prisma.empty;

        const filterCondition = Prisma.sql`

        ${app ? Prisma.sql`AND o.trs_app_code = ${app}` : Prisma.empty}

        ${product
            ? Prisma.sql`AND o.trs_product_code = ${product}`
            : Prisma.empty
          }
      `;

        const data = await this.getPrismaClient().$queryRaw<any[]>(
          Prisma.sql`
        SELECT *
        FROM ${Prisma.raw(`${schemaName}.${tableName}`)} o
        WHERE NOT EXISTS (
          SELECT 1
          FROM ${Prisma.raw(`${schemaName}.tam_cdc_approval_process`)} a
          WHERE a.parent_table = ${tableName}
          AND a.parent_record_id::int = o.${Prisma.raw(idColumn)}
          AND a.operation_type = 'UPDATE'
          AND a.status = 'CREATED'
        )
        ${filterCondition}
        ${searchCondition}
        ORDER BY o.${Prisma.raw(idColumn)} DESC
        LIMIT ${limit}
        OFFSET ${skip}
      `,
        );

        const countResult = await this.getPrismaClient().$queryRaw<any[]>(
          Prisma.sql`
        SELECT COUNT(*) as total
        FROM ${Prisma.raw(`${schemaName}.${tableName}`)} o
        WHERE NOT EXISTS (
          SELECT 1
          FROM ${Prisma.raw(`${schemaName}.tam_cdc_approval_process`)} a
          WHERE a.parent_table = ${tableName}
          AND a.parent_record_id::int = o.${Prisma.raw(idColumn)}
          AND a.operation_type = 'UPDATE'
          AND a.status = 'CREATED'
        )
        ${filterCondition}
        ${searchCondition}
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

      if (search) {
        whereCondition.OR = [
          {
            rule_name: { contains: search, mode: 'insensitive' },
          },
          {
            rule_version: { contains: search, mode: 'insensitive' },
          },
          {
            rule_type: { contains: search, mode: 'insensitive' },
          },
          {
            rule_key: { contains: search, mode: 'insensitive' },
          },
        ];
      }

      if (app) whereCondition.trs_app_code = app;

      if (product) whereCondition.trs_product_code = product;

      const [getRuleSetup, totalCount] = await Promise.all([
        this.getPrismaClient().rule_setup.findMany({
          where: whereCondition,
          skip,
          take: limit,
          orderBy: { rule_id: 'desc' },
        }),

        this.getPrismaClient().rule_setup.count({
          where: whereCondition,
        }),
      ]);

      return {
        success: true,
        message: 'Rule setup fetched successfully',
        data: getRuleSetup,
        count: totalCount,
        totalPages: Math.ceil(totalCount / limit),
        page,
        limit,
      };
    } catch (error) {
      console.error('ERROR', error);

      const message =
        error instanceof Error ? error.message : 'Something went wrong';

      throw new BadRequestException(message);
    }
  }

  /* GET RULE BY ID */

  async getRuleSetupById(id: number, token: string, tableName: TableName) {
    try {
      if (!token) {
        throw new UnauthorizedException('Token missing');
      }

      const schemaName = this.tenantContextService.getSchema();
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_rule_setup',
        },
      });
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
      // const isCdcTable = TABLES.includes(tableName);

      if (isCdcTable) {
        const role = await this.usersService.getUserAccess(token);

        const access = this.cdcApprovalCheckService.getAccessType(
          role,
          'rule_setup',
          tableName,
        );

        if (!access?.isMaker && !access?.isChecker) {
          throw new CustomException('Access denied', 403);
        }

        const approvalRecord = await this.getPrismaClient().$queryRaw<any[]>(
          Prisma.sql`
          SELECT *
          FROM ${Prisma.raw(`${schemaName}.${tableName}`)}
         WHERE rule_id = ${id}
          LIMIT 1
        `,
        );

        if (!approvalRecord.length) {
          throw new NotFoundException('Approval record not found');
        }

        return {
          success: true,
          message: 'Approval record fetched successfully',
          data: approvalRecord[0],
          mode: 'CDC',
        };
      }

      const rule = await this.getPrismaClient().rule_setup.findUnique({
        where: {
          rule_id: id,
        },
      });

      if (!rule) {
        throw new NotFoundException('Rule not found');
      }

      return {
        success: true,
        message: 'Rule fetched successfully',
        data: rule,
        mode: 'DIRECT',
      };
    } catch (error) {
      console.error('ERROR', error);

      let message = 'Failed to fetch rule';

      if (error instanceof Error) {
        message = error.message;
      }

      throw new BadRequestException(message);
    }
  }

  /* UPDATE RULE */

  async updateRuleSetup(
    id: number,
    data: {
      rule_name?: string;
      rule_version?: string;
      rule_type?: string;
      rule_key?: string;
      rule_json?: any;
    },
    token: string,
    tableName: TableName,
    username: string,
    remarks?: string,
  ) {
    try {
      if (!token) {
        throw new UnauthorizedException('Token missing');
      }

      if (!data || Object.keys(data).length === 0) {
        throw new BadRequestException('No data to update');
      }

      const schemaName = this.tenantContextService.getSchema();
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_rule_setup',
        },
      });
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;

      // ✅ normalize table name
      const normalizedTable = tableName;

      // const isCdcTable = TABLES.map((t) => t).includes(normalizedTable);

      const idColumn = TABLE_ID_MAP[tableName] || 'rule_id';

      // ✅ check record exists
      const rule = await this.getPrismaClient().rule_setup.findUnique({
        where: { rule_id: id },
      });

      if (!rule) {
        throw new NotFoundException('Rule not found');
      }

      // ✅ clean data (BigInt safe)
      const cleanData = JSON.parse(
        JSON.stringify(data, (_, v) =>
          typeof v === 'bigint' ? v.toString() : v,
        ),
      );

      // =========================
      // ✅ CDC FLOW
      // =========================
      if (isCdcTable) {
        const role = await this.usersService.getUserAccess(token);

        const access = this.cdcApprovalCheckService.getAccessType(
          role,
          'rule_setup',
          tableName,
        );

        if (!access?.isMaker) {
          throw new CustomException('Only MAKER can perform this action', 403);
        }

        const result = await this.getPrismaClient().$queryRaw<any>`
        SELECT ${Prisma.raw(schemaName)}.request_change(
          p_table_name       := ${normalizedTable},
          p_operation_type   := ${'UPDATE'},
          p_record_id        := ${String(id)},
          p_record_id_column := ${idColumn},
          p_changes          := ${cleanData}::jsonb,
          p_maker_id         := ${username},
          p_maker_remarks    := ${remarks || null},
          p_schema           := ${schemaName}
        )
      `;

        return {
          success: true,
          message: 'Update sent for approval',
          requestId: result?.[0]?.request_change ?? null,
        };
      }

      // =========================
      // ✅ NORMAL UPDATE
      // =========================
      const updatedRule = await this.getPrismaClient().rule_setup.update({
        where: { rule_id: id },
        data: cleanData,
      });

      // ✅ update rule in torus_amd_registry if it exist create if not exist 
      const isRuleExistInAmdRegistry = await this.getPrismaClient().torus_amd_registry.findFirst({
        where: {
          full_key: updatedRule.rule_key
        },
      })
      if (isRuleExistInAmdRegistry) {
        await this.getPrismaClient().torus_amd_registry.update({
          where: {
            full_key: updatedRule.rule_key
          },
          data: {
            data: cleanData.rule_json.data,
          },
        })
      } else {
        const { CK, FNGK, FNK, CATK, AFGK, AFK, AFVK, AFSK } = parseCompositeKey(updatedRule.rule_key)
        await this.getPrismaClient().torus_amd_registry.create({
          data: {
            full_key: updatedRule.rule_key,
            ck_code: CK,
            fngk_code: FNGK,
            fnk_code: FNK,
            catk_code: CATK,
            afgk_code: AFGK,
            afk_code: AFK,
            afvk_code: AFVK,
            afsk_code: AFSK,
            data: cleanData.rule_json?.data,
          },
        })
      }

      return {
        success: true,
        message: 'Rule updated successfully',
        data: updatedRule,
      };
    } catch (error: any) {
      console.error('ERROR:', error);

      if (
        error instanceof CustomException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }

      throw new BadRequestException(error.message || 'Unexpected error');
    }
  }

  /* DELETE RULE */

  async deleteRuleSetup(id: number, token: string) {
    if (!token) {
      throw new UnauthorizedException('Token missing');
    }

    const rule = await this.getPrismaClient().rule_setup.findUnique({
      where: { rule_id: id },
    });

    if (!rule) {
      throw new NotFoundException('Rule not found');
    }

    await this.getPrismaClient().rule_setup.delete({
      where: { rule_id: id },
    });

    return {
      success: true,
      message: 'Rule deleted successfully',
    };
  }

  /* CREATE RULE */

  async createRuleSetup(data: any, token: string, tableName: any) {
    try {
      const schemaName = this.tenantContextService.getSchema(); //POSTGRES_SCHEMANAME

      if (!schemaName) {
        throw new Error('POSTGRES_SCHEMANAME is not defined in .env');
      }
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_rule_setup',
        },
      });
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
      // const isCdcTable = TABLES.includes(tableName);
      const idColumn = TABLE_ID_MAP[tableName] || 'id';

      const decoded: any = this.jwtService.decode(token);
      const username = decoded?.loginId;
      const serializeData = (obj: any) =>
        JSON.parse(
          JSON.stringify(obj, (_, v) =>
            typeof v === 'bigint' ? v.toString() : v,
          ),
        );
      const payload = {
        rule_name: data.rule_name ?? 'Rule',
        rule_version: data.rule_version ?? '1.0',
        rule_type: data.rule_type ?? 'SYSTEM RULE TYPE',
        rule_key: data.rule_key,
        rule_json: data.data ?? data.rule_json,
      };
      const serializedPayload = JSON.stringify(serializeData(payload));
      const escapedPayload = serializedPayload.replace(/'/g, "''");
      // 🔥 Check CDC enabled or not

      // ─────────────────────────────
      // ✅ CDC FLOW
      // ─────────────────────────────
      if (isCdcTable) {
        const role = await this.usersService.getUserAccess(token);
        const access = this.cdcApprovalCheckService.getAccessType(
          role,
          'rule_setup',
          tableName,
        );
        if (!access?.isMaker) {
          throw new CustomException('Only MAKER can perform this action', 403);
        }
        const result = await this.getPrismaClient().$queryRaw<any>`
        SELECT ${Prisma.raw(schemaName)}.request_change(
            p_table_name       := ${tableName},
            p_operation_type   := ${'INSERT'},
            p_record_id        := ${null},
            p_record_id_column := ${Prisma.raw(`'${idColumn}'`)},
            p_changes          := ${Prisma.raw(`'${escapedPayload}'::JSONB`)},
            p_maker_id         := ${username},
            p_maker_remarks    := ${null},
            p_schema           := ${schemaName}
        )
        `;
        return {
          success: true,
          message: 'Sent for approval',
          requestId: result?.[0]?.request_change ?? null,
        };
      } else {
        // ─────────────────────────────
        // ✅ NORMAL CREATE (Fallback)
        // ─────────────────────────────
        const createdRule = await this.getPrismaClient().rule_setup.create({
          data: payload,
        });

        return {
          success: true,
          message: 'Rule created successfully',
          data: createdRule,
          mode: 'DIRECT',
        };
      }
    } catch (error) {
      console.error('ERROR', error);

      let message;
      if (error instanceof Error) {
        message = error.message;
      }

      throw new BadRequestException(message);
    }
  }

  async createRule(data: any, token: string, table: any) {
    try {
      const schemaName = this.tenantContextService.getSchema(); //POSTGRES_SCHEMANAME

      if (!schemaName) {
        throw new Error('POSTGRES_SCHEMANAME is not defined in REQUEST');
      }
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_rule_setup',
        },
      });
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
      let tableName: any = "tam_rule_setup"
      // const isCdcTable = TABLES.includes(tableName);
      const idColumn = TABLE_ID_MAP[tableName] || 'rule_id';
      let decoded: any = {};
      if (token) {
        decoded = this.jwtService.decode(token);
      }
      const username = decoded?.loginId ?? 'anonymous';
      const serializeData = (obj: any) =>
        JSON.parse(
          JSON.stringify(obj, (_, v) =>
            typeof v === 'bigint' ? v.toString() : v,
          ),
        );

      let ruleJson;
      const responseFromRedis = await this.redisService.getJsonData(
        data.rule_key,
      );
      let parsedResponse = JSON.parse(responseFromRedis);
      ruleJson = {
        data: parsedResponse,
      };

      const payload = {
        rule_name: data.rule_name ?? 'Rule',
        rule_version: data.rule_version ?? '1.0',
        rule_type: data.rule_type ?? 'SYSTEM RULE TYPE',
        rule_key: data.rule_key,
        rule_json: ruleJson,
      };
      if (data.trs_app_code) {
        payload['trs_app_code'] = data.trs_app_code;
      }
      const serializedPayload = JSON.stringify(serializeData(payload));
      const escapedPayload = serializedPayload.replace(/'/g, "''");
      // 🔥 Check CDC enabled or not

      const isExistInDB = await this.getPrismaClient().rule_setup.findFirst({
        where: {
          rule_key: data.rule_key,
        },
      });

      // ─────────────────────────────
      // ✅ CDC FLOW
      // ─────────────────────────────
      if (isCdcTable) {
        const result = await this.getPrismaClient().$queryRaw<any>`
              SELECT ${Prisma.raw(schemaName)}.request_change(
                p_table_name       := ${Prisma.raw(`'${tableName}'::text`)},
                p_operation_type   := ${Prisma.raw(`'${isExistInDB ? 'UPDATE' : 'INSERT'}'::text`)},
                p_record_id        := ${Prisma.raw(isExistInDB ? `'${isExistInDB.rule_id}'::text` : 'NULL::text')},
                p_record_id_column := ${Prisma.raw(`'${idColumn}'::text`)},
                p_changes          := ${Prisma.raw(`'${escapedPayload}'::jsonb`)},
                p_maker_id         := ${Prisma.raw(`'${username}'::text`)},
                p_maker_remarks    := ${Prisma.raw('NULL::text')},
                p_schema           := ${Prisma.raw(`'${schemaName}'::text`)}
              )
            `;
        return {
          success: true,
          message: 'Sent for approval',
          requestId: result?.[0]?.request_change ?? null,
        };
      }

      // ─────────────────────────────
      // ✅ NORMAL CREATE (Fallback)
      // ─────────────────────────────

      let createOrUpdateRule;

      if (isExistInDB) {
        createOrUpdateRule = await this.getPrismaClient().rule_setup.update({
          where: {
            rule_id: isExistInDB.rule_id,
          },
          data: {
            rule_name: data.rule_name ?? 'Rule',
            rule_version: data.rule_version ?? '1.0',
            rule_type: data.rule_type ?? 'SYSTEM RULE TYPE',
            rule_json: ruleJson,
          },
        });
      } else {
        createOrUpdateRule = await this.getPrismaClient().rule_setup.create({
          data: payload,
        });
      }


      const isRuleExistInAmdRegistry = await this.getPrismaClient().torus_amd_registry.findFirst({
        where: {
          full_key: createOrUpdateRule.rule_key
        },
      })
      if (isRuleExistInAmdRegistry) {
        await this.getPrismaClient().torus_amd_registry.update({
          where: {
            full_key: createOrUpdateRule.rule_key
          },
          data: {
            data: ruleJson.data,
          },
        })
      } else {
        const { CK, FNGK, FNK, CATK, AFGK, AFK, AFVK, AFSK } = parseCompositeKey(createOrUpdateRule.rule_key)
        await this.getPrismaClient().torus_amd_registry.create({
          data: {
            full_key: createOrUpdateRule.rule_key,
            ck_code: CK,
            fngk_code: FNGK,
            fnk_code: FNK,
            catk_code: CATK,
            afgk_code: AFGK,
            afk_code: AFK,
            afvk_code: AFVK,
            afsk_code: AFSK,
            data: ruleJson?.data,
          },
        })
      }

      return {
        success: true,
        message: 'Rule created successfully',
        data: createOrUpdateRule,
        mode: 'DIRECT',
      };
    } catch (error) {
      console.error('ERROR', error);

      let message;
      if (error instanceof Error) {
        message = error.message;
      }

      throw new BadRequestException(message);
    }
  }
}
