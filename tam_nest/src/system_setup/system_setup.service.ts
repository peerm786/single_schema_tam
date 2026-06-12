import { Injectable } from '@nestjs/common';
import { Create_system_setupDto } from './dto/Createvgph_system_setup.dto';
import { Update_system_setupDto } from './dto/Updatevgph_system_setup.dto';
import { RedisService } from 'src/redisService';
import { BadRequestException, CustomException, NotFoundException, UnauthorizedException } from 'src/customException';
import { Prisma } from '@prisma/client';
import { TABLE_ID_MAP, TableName, TABLES } from 'src/utility/utility';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from 'src/tam_user_management/usersTable/users.service';
import { CdcApprovalAccessCheckService } from 'src/cdcApprovalAccessCheck';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';

@Injectable()
export class VgphSystemSetupService {
  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
    private readonly usersService: UsersService,
    private readonly cdcApprovalCheckService: CdcApprovalAccessCheckService,
    private readonly redisService: RedisService,
    private readonly jwtService: JwtService
  ) { }

  getPrismaClient() {
    return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
  }

  // ✅ CREATE
  async create(
    data: Create_system_setupDto,
    token: string,
    tableName: any
  ) {
    try {
      if (!token) {
        throw new UnauthorizedException("Token missing");
      }

      const schemaName = this.tenantContextService.getSchema();
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_system_setup',
        },
      });
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
      // const isCdcTable = TABLES.includes(tableName);
      const idColumn = TABLE_ID_MAP[tableName] || "id";

      const decoded: any = await this.jwtService.decode(token);
      const username = decoded?.loginId;

      // ✅ Strip ALL trs_ audit fields from DTO — backend always controls these
      const {
        // trs_created_date,
        trs_created_by,
        // trs_modified_date,
        trs_modified_by,
        trs_locked_by,
        trs_locked_time,
        ...cleanData  // ✅ only business fields remain
      } = data;

      const now = new Date();


      // ✅ Build finalData from clean DTO + backend-controlled audit fields
      const finalData = {
        ...cleanData,
        trs_created_by: username,
      };

      // ✅ Serialize bigint + Date for CDC jsonb
      const serializeData = (obj: any) =>
        JSON.parse(
          JSON.stringify(obj, (_, v) => {
            if (typeof v === "bigint") return v.toString();
            if (v instanceof Date) return v.toISOString();
            return v;
          })
        );

      // =========================
      // ✅ CDC TABLE FLOW
      // =========================
      if (isCdcTable) {
        const role = await this.usersService.getUserAccess(token);

        const access = this.cdcApprovalCheckService.getAccessType(
          role,
          "system_setup",
          tableName
        );

        if (!access?.isMaker) {
          throw new CustomException("Only MAKER can perform this action", 403);
        }

        const serializedData = serializeData(finalData);

        const result = await this.getPrismaClient().$queryRaw<any>`
          SELECT ${Prisma.raw(schemaName)}.request_change(
            p_table_name       := ${tableName},
            p_operation_type   := ${"INSERT"},
            p_record_id        := ${null},
            p_record_id_column := ${Prisma.raw(`'${idColumn}'`)},
            p_changes          := ${Prisma.sql`${serializedData}`}::jsonb,
            p_maker_id         := ${username},
            p_maker_remarks    := ${null},
            p_schema           := ${schemaName}
          )
        `;

        return {
          success: true,
          message: "Sent for approval",
          recordId: result?.[0]?.request_change ?? null,
        };
      }

      // =========================
      // ✅ NORMAL TABLE FLOW
      // =========================
      else {
        const newRecord = await this.getPrismaClient().system_setup.create({
          data: finalData as any, // ✅ clean data with proper audit fields
        });

        return {
          success: true,
          message: "System Setup created successfully",
          data: newRecord.ss_id,
        };
      }
    } catch (error) {
      console.log("ERROR", error);

      let message = "Something went wrong";
      if (error instanceof Error) {
        message = error.message;
      }

      throw new BadRequestException(message);
    }
  }

  async findAll(
    token: string,
    tableName,
    search?: string,
    page: number = 1,
    limit: number = 10,
    app?: string,
    product?: string
  ) {
    try {
      page = Number(page) || 1;
      limit = Number(limit) || 10;
      const skip = (page - 1) * limit;
      const whereCondition: any = {};

      const schemaName = this.tenantContextService.getSchema();
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_system_setup',
        },
      });
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
      // const isCdcTable = TABLES.includes(tableName);

      // =========================
      // ✅ CDC TABLE (RAW QUERY)
      // =========================
      if (isCdcTable) {
        const role = await this.usersService.getUserAccess(token);
        const access = this.cdcApprovalCheckService.getAccessType(
          role,
          "system_setup",
          tableName
        );

        const idColumn = TABLE_ID_MAP[tableName] || "id";
        if (!access?.isMaker && !access?.isChecker) {
          throw new CustomException("Access denied", 403);
        }

        const searchCondition = search
          ? Prisma.sql`AND (
          CAST(o.setup_code AS TEXT) ILIKE ${'%' + search + '%'}
          OR CAST(o.interface_product AS TEXT) ILIKE ${'%' + search + '%'}
          OR CAST(o.category AS TEXT) ILIKE ${'%' + search + '%'}
          OR CAST(o.sub_category AS TEXT) ILIKE ${'%' + search + '%'}
          OR CAST(o.purpose AS TEXT) ILIKE ${'%' + search + '%'}
          OR CAST(o.parent_setup_code AS TEXT) ILIKE ${'%' + search + '%'}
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
            ${searchCondition}
            ${appCondition}
            ${productCondition}
            ORDER BY o.${Prisma.raw(idColumn)} DESC
            LIMIT ${limit}
            OFFSET ${skip}
        `
        );

        const countResult = await this.getPrismaClient().$queryRaw<any[]>(
          Prisma.sql`
            SELECT COUNT(*) as total
            FROM ${Prisma.raw(`${schemaName}.${tableName}`)} o
            WHERE 1=1
            ${searchCondition}
            ${appCondition}
            ${productCondition}
          `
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

      // =========================
      // ✅ NORMAL TABLE (PRISMA)
      // =========================

      if (search?.trim()) {
        whereCondition.OR = [
          {
            setup_code: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            interface_product: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            category: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            sub_category: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            purpose: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            parent_setup_code: {
              contains: search,
              mode: "insensitive",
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

      const [getSysSetup, totalCount] = await Promise.all([
        this.getPrismaClient().system_setup.findMany({
          where: whereCondition,
          skip,
          take: limit,
          orderBy: { ss_id: 'desc' },
        }),
        this.getPrismaClient().system_setup.count({
          where: whereCondition,
        }),
      ]);

      return {
        success: true,
        message: "System Setup fetched successfully",
        data: getSysSetup,
        count: totalCount,
        totalPages: Math.ceil(totalCount / limit),
        page,
        limit,
      };
    } catch (error) {
      console.log('ERROR', error);

      let message
      if (error instanceof Error) {
        message = error.message;
      }

      throw new BadRequestException(message);
    }

  }

  // ✅ GET ONE
  async findOne(id: bigint, token: string) {
    // if(token){
    return await this.getPrismaClient().system_setup.findUnique({
      where: { ss_id: id },
    });
    // }
  }

  // ✅ UPDATE
  async update(id: bigint, data: Update_system_setupDto, token: string, tableName: TableName, username: string, remarks?: string) {
    try {
      const schemaName = this.tenantContextService.getSchema();
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_system_setup',
        },
      });
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
      // const isCdcTable = TABLES.includes(tableName);
      const idColumn = TABLE_ID_MAP[tableName] || "ss_id";

      const { trs_created_date, trs_created_by, trs_modified_date, trs_modified_by, ...safeData } = data as any;
      const cleanData = {
        ...safeData,
        // trs_modified_date: new Date(), trs_modified_by: trs_modified_by ?? null 
      };

      const serializeData = (obj: any) =>
        JSON.parse(JSON.stringify(obj, (_, v) =>
          typeof v === "bigint" ? v.toString() : v
        ));

      // ✅ CDC UPDATE
      if (isCdcTable) {
        const role = await this.usersService.getUserAccess(token);
        const access = this.cdcApprovalCheckService.getAccessType(
          role,
          "system_setup",
          tableName
        );
        if (!access?.isMaker) throw new CustomException("Only MAKER can perform this action", 403);

        const result = await this.getPrismaClient().$queryRaw<any>`
          SELECT ${Prisma.raw(schemaName)}.request_change(
            p_table_name       := ${tableName},
            p_operation_type   := ${'UPDATE'},
            p_record_id        := ${String(id)},
            p_record_id_column := ${idColumn},
            p_changes          := ${JSON.stringify(serializeData(cleanData))}::jsonb,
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

      // ✅ Normal UPDATE
      const exists = await this.getPrismaClient().system_setup.findUnique({
        where: { ss_id: id },
      });
      if (!exists) throw new NotFoundException("System Setup not found");

      const sysSetup = await this.getPrismaClient().system_setup.update({
        where: { ss_id: id },
        data: cleanData,
      });

      return {
        success: true,
        message: "System Setup updated successfully",
        data: sysSetup,
      };

    } catch (error: any) {
      console.log('ERROR', error);

      let message = 'Something went wrong';

      if (error instanceof Error) {
        message = error.message;
      } else if (typeof error === 'string') {
        message = error;
      }

      throw new BadRequestException(message);
    }
  }

  // ✅ DELETE
  async remove(id: bigint, token) {
    // if(token){
    let del = await this.getPrismaClient().system_setup.delete({
      where: { ss_id: id },
    });
    return {
      success: true,
      message: "System Setup deleted successfully"
    }
    // }
  }

  async getSytemSetupDataSet(key: string) {
    const raw = await this.redisService.getJsonData(key);

    if (!raw) {
      throw new NotFoundException(`No data found for key: ${key}`);
    }
    const data = typeof raw === "string" ? JSON.parse(raw) : raw;
    const nodeKey = Object.keys(data)[0];

    if (!nodeKey) {
      throw new NotFoundException("Invalid dataset structure");
    }

    const node = data[nodeKey];

    return {
      success: true,
      message: "System Setup Dataset retrieved successfully",
      data: {
        nodeId: node.nodeId,
        nodeName: node.nodeName,
        nodeType: node.nodeType,
        dataset: node.dataset,
      },
    };
  }

  async getSetupCode(id: string, page: number = 1, limit: number = 20) {
    try {
      const ruleId = Number(id);

      const result = await this.getPrismaClient().$queryRaw`
    SELECT *
    FROM tam_rule_setup
    WHERE rule_id = ${ruleId}
  `;

      const raw = result?.[0] ?? null;

      if (!raw) {
        throw new NotFoundException(`No data found for rule id: ${id}`);
      }


      const ruleJson =
        typeof raw.rule_json === "string"
          ? JSON.parse(raw.rule_json)
          : raw.rule_json;


      const dataBlock = ruleJson?.data;

      if (!dataBlock || typeof dataBlock !== "object") {
        throw new NotFoundException("Invalid rule_json: missing 'data' block");
      }


      const nodeId = Object.keys(dataBlock)[0];

      if (!nodeId) {
        throw new NotFoundException("No node found in rule_json.data");
      }

      const rootNode = dataBlock[nodeId];

      if (!rootNode || rootNode.nodeType !== "rulenode") {
        throw new NotFoundException(
          `Expected nodeType 'rulenode', got '${rootNode?.nodeType}'`
        );
      }


      const rule = rootNode.rule;

      if (!rule?.nodes?.length) {
        throw new NotFoundException("Rule nodes missing");
      }

      const decisionNode = rule.nodes.find(
        (n: any) => n.type === "decisionTableNode"
      );

      if (!decisionNode) {
        throw new NotFoundException("Decision table node not found");
      }

      const content = decisionNode.content;

      if (!content) {
        throw new NotFoundException("Decision table content missing");
      }

      const inputField = content.inputs[0]?.field;
      if (!inputField) {
        throw new NotFoundException("Decision table input is missing 'field' property");
      }

      if (inputField !== "setup_code") {
        throw new NotFoundException(
          `Invalid decision table: expected field 'setup_code', got '${inputField}'`
        );
      }


      const inputs: any[] = content.inputs ?? [];
      const outputs: any[] = content.outputs ?? [];
      const rules: any[] = content.rules ?? [];

      if (!inputs.length || !outputs.length || !rules.length) {
        throw new NotFoundException("Invalid decision table configuration");
      }


      const inputId = inputs[0].id;
      const outputId = outputs[0].id;

      if (!inputId) {
        throw new NotFoundException("Decision table input is missing 'id' property");
      }


      const allData = rules
        .map((row) => {
          try {
            const inputVal = JSON.parse(row[inputId]);
            const outputVal = JSON.parse(row[outputId]);
            return { [inputVal]: outputVal };
          } catch {
            return null;
          }
        })
        .filter(Boolean);

      const total = allData.length;
      const start = (page - 1) * limit;
      const end = start + limit;
      const data = allData.slice(start, end);

      return {
        success: true,
        message: "System Setup Codes retrieved successfully",
        data,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
          hasNextPage: end < total,
        },
      };
    } catch (error) {
      console.log("error", error)
    }

  }
}
