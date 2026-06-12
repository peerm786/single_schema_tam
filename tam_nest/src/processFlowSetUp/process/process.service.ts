
import { HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Create_processDto } from './dto/Createvgph_process.dto';
import { BadRequestException, ConflictException, CustomException, NotFoundException, UnauthorizedException } from 'src/customException';
import { Update_processDto } from './dto/Updatevgph_process.dto';
import { JwtService } from '@nestjs/jwt';
import { CdcApprovalAccessCheckService } from 'src/cdcApprovalAccessCheck';
import { TABLE_ID_MAP, TableName, TABLES } from 'src/utility/utility';
import { UsersService } from 'src/tam_user_management/usersTable/users.service';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';
@Injectable()
export class ProcessService {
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

  async create(token: string, tableName: any, dto: Create_processDto) {
    try {
      const schemaName = this.tenantContextService.getSchema();
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_process',
        },
      });
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
      // const isCdcTable = TABLES.includes(tableName);
      const idColumn = TABLE_ID_MAP[tableName] || "id";

      const decoded = await this.jwtService.decode(token);
      const username = decoded.loginId;

      const serializeData = (obj: any) =>
        JSON.parse(JSON.stringify(obj, (_, v) =>
          typeof v === "bigint" ? v.toString() : v
        ));

      if (isCdcTable) {
        // ✅ Permission check
        const role = await this.usersService.getUserAccess(token);
        const access = this.cdcApprovalCheckService.getAccessType(
          role,
          "process_flow_setup",
          tableName
        );
        if (!access?.isMaker) {
          throw new CustomException("Only MAKER can perform this action", 403);
        }

        // ✅ CDC path
        const data = {
          ...dto,
          trs_created_date: new Date(),
        };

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
          message: "Sent for approval",
          recordId: result?.[0]?.request_change ?? null,
        };

      } else {
        // ✅ Direct insert
        const { trs_modified_date, trs_modified_by, trs_created_date, ...safeData } = dto as any;
        const result = await this.getPrismaClient().process.create({
          data: {
            ...safeData,
            trs_created_date: new Date(),
          },
        });

        return result;
      }

    } catch (error) {
      this.handleError(error);
    }
  }

  // ✅ GET ALL
  async findAll(
    token: string,
    tableName: TableName,
    search?: string,
    page: number = 1,
    limit: number = 10,
    app?: string,
    product?: string
  ) {
    try {
      if (!token) {
        throw new UnauthorizedException("Token missing");
      }

      page = Number(page) || 1;
      limit = Number(limit) || 10;
      const skip = (page - 1) * limit;

      const schemaName = this.tenantContextService.getSchema();
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_process',
        },
      });
      // const isCdcTable = TABLES.includes(tableName);
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
      if (isCdcTable) {
        const role = await this.usersService.getUserAccess(token);

        const access =
          this.cdcApprovalCheckService.getAccessType(
            role,
            "process_flow_setup",
            tableName
          );

        if (!access?.isMaker && !access?.isChecker) {
          throw new CustomException("Access denied", 403);
        }

        const idColumn = TABLE_ID_MAP[tableName] || "id";

        const searchCondition = search
          ? Prisma.sql`AND (
            CAST(category AS TEXT) ILIKE ${"%" + search + "%"}
            OR CAST(code AS TEXT) ILIKE ${"%" + search + "%"}
            OR CAST(handler_code AS TEXT) ILIKE ${"%" + search + "%"}
          )`
          : Prisma.empty;

        const appCondition = app
          ? Prisma.sql`AND o.trs_app_code = ${app}`
          : Prisma.empty;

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


      const whereCondition: any = {};

      if (search) {
        whereCondition.OR = [
          { category: { contains: search, mode: "insensitive" } },
          { code: { contains: search, mode: "insensitive" } },
          { handler_code: { contains: search, mode: "insensitive" } },
        ];
      }

      if (app) {
        whereCondition.trs_app_code = app;
      }

      if (product) {
        whereCondition.trs_product_code = product;
      }

      const [data, totalCount] = await Promise.all([
        this.getPrismaClient().process.findMany({
          where: whereCondition,
          skip,
          take: limit,
          orderBy: { p_id: "desc" },
        }),
        this.getPrismaClient().process.count({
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
    } catch (error) {
      console.error("ERROR", error);

      let message = "Something went wrong";

      if (error instanceof Error) {
        message = error.message;
      }

      throw new BadRequestException(message);
    }
  }

  // ✅ GET ONE
  async findOne(id: number) {
    try {
      const data = await this.getPrismaClient().process.findUnique({
        where: { p_id: BigInt(id) },
      });

      if (!data) {
        throw new NotFoundException("Process not found");
      }

      return data;
    } catch (error) {
      console.error('ERROR', error);

      let message
      if (error instanceof Error) {
        message = error.message;
      }

      throw new BadRequestException(message);
    }
  }

  async update(token: string, tableName: any, data: Update_processDto, username: string, recordId: number, remarks?: string) {
    try {
      const schemaName = this.tenantContextService.getSchema();
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_process',
        },
      });
      // const isCdcTable = TABLES.includes(tableName);
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
      const idColumn = TABLE_ID_MAP[tableName] || "id";

      if (!recordId) {
        throw new CustomException("recordId is required for update", 400);
      }

      // Strip audit fields from incoming data, then re-apply controlled ones
      const {
        trs_created_date,
        trs_created_by,
        trs_modified_date,
        trs_modified_by,
        ...safeData
      } = data as any;

      const cleanData = {
        ...safeData,
        // trs_modified_date: new Date(),
        // trs_modified_by: username, // ✅ use username, not the incoming value
      };

      const serializeData = (obj: any) =>
        JSON.parse(JSON.stringify(obj, (_, v) => (typeof v === "bigint" ? v.toString() : v)));

      // CDC UPDATE
      if (isCdcTable) {
        const role = await this.usersService.getUserAccess(token);
        const access = this.cdcApprovalCheckService.getAccessType(role, "process_flow_setup", tableName);

        if (!access?.isMaker) {
          throw new CustomException("Only MAKER can perform this action", 403);
        }

        const result = await this.getPrismaClient().$queryRaw<any>`
        SELECT ${Prisma.raw(schemaName)}.request_change(
          p_table_name       := ${tableName},
          p_operation_type   := ${'UPDATE'},
          p_record_id        := ${String(recordId)},
          p_record_id_column := ${idColumn},
          p_changes          := ${JSON.stringify(serializeData(cleanData))}::jsonb,
          p_maker_id         := ${username},
          p_maker_remarks    := ${remarks ?? null},
          p_schema           := ${schemaName}
        )
      `;

        return {
          success: true,
          message: "Sent for approval",
          recordId: result?.[0]?.request_change ?? null,
        };
      }

      // Normal UPDATE
      const exists = await this.getPrismaClient().process.findUnique({
        where: { p_id: BigInt(recordId) },
      });

      if (!exists) throw new NotFoundException("Flow not found");

      await this.getPrismaClient().process.update({
        where: { p_id: BigInt(recordId) },
        data: cleanData,
      });

      return { success: true, message: "Flow updated successfully" };

    } catch (error) {
      console.error("ERROR", error);

      // ✅ Re-throw known exceptions without wrapping them
      if (error instanceof CustomException || error instanceof NotFoundException) {
        throw error;
      }

      const message = error instanceof Error ? error.message : "Unexpected error";
      throw new BadRequestException(message);
    }
  }

  // ✅ DELETE
  async remove(id: number) {
    try {
      const exists = await this.getPrismaClient().process.findUnique({
        where: { p_id: BigInt(id) },
      });

      if (!exists) {
        throw new NotFoundException("Process not found");
      }

      await this.getPrismaClient().process.delete({
        where: { p_id: BigInt(id) },
      });

      return { message: "Deleted successfully" };
    } catch (error) {
      this.handleError(error);
    }
  }

  async searchSchema(
      token: string,
      app: string,
      product?: string,
      search?: string,
      limit: number = 5
    ) {
      try {
        if (!token) {
          throw new UnauthorizedException('Token missing');
        }
        const whereCondition: any = {};
  
        if (search?.trim()) {
          whereCondition.OR = [
            { failure_process_code: { contains: search.trim(), mode: 'insensitive' } },
            { suspicious_process_code: { contains: search.trim(), mode: 'insensitive' } },
            { error_process_code: { contains: search.trim(), mode: 'insensitive' } },
          ];
        }
  
        if (app.trim()) {
          whereCondition.trs_app_code = app.trim();
        }
  
        // PRODUCT FILTER
        if (product?.trim()) {
          whereCondition.trs_product_code = product.trim();
        }  
       
        const data = await this.getPrismaClient().process.findMany({
          where: whereCondition,
          orderBy: { p_id: 'desc' },
          select: {
            failure_process_code: true,
            suspicious_process_code: true,
            error_process_code: true,
            
          },
          take: limit,
        });
       
        return {
          success: true,
          data,
        };
      } catch (error) {
        console.error('DELETE ERROR', error);
  
        if (error instanceof HttpException) {
          throw error;
        }
  
        throw new InternalServerErrorException(
          'Failed to delete mapping',
        );
      }  
  }  

  // ✅ COMMON ERROR HANDLER 🔥
  private handleError(error: any): never {
    console.error(error);

    if (error.code === "P2002") {
      throw new ConflictException("Duplicate entry");
    }

    if (error.code === "P2025") {
      throw new NotFoundException("Record not found");
    }

    throw new InternalServerErrorException(error.message);
  }
}
