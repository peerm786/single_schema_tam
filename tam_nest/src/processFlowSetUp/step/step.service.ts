
import { HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BadRequestException, ConflictException, CustomException, NotFoundException, UnauthorizedException } from 'src/customException';
import { Create_stepDto } from './dto/Createvgph_step.dto';
import { Update_stepDto } from './dto/Updatevgph_step.dto';
import { TABLE_ID_MAP, TableName } from 'src/utility/utility';
import { CdcApprovalAccessCheckService } from 'src/cdcApprovalAccessCheck';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from 'src/tam_user_management/usersTable/users.service';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';

@Injectable()
export class StepService {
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

  async create(token: string, tableName: any, dto: Create_stepDto) {
    try {
      const schemaName = this.tenantContextService.getSchema();
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_step',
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

        // ✅ CDC path — request_change call
        const data = { ...dto, trs_created_date: new Date() };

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
        const result = await this.getPrismaClient().step.create({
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
      page = Number(page) || 1;
      limit = Number(limit) || 10;
      const skip = (page - 1) * limit;

      const schemaName = this.tenantContextService.getSchema();
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_step',
        },
      });
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
      // const isCdcTable = TABLES.includes(tableName);

      if (isCdcTable) {

        const role = await this.usersService.getUserAccess(token);
        const access = this.cdcApprovalCheckService.getAccessType(
          role,
          "process_flow_setup",
          tableName
        );

        const idColumn = TABLE_ID_MAP[tableName] || "id";

        if (!access?.isMaker && !access?.isChecker) {
          throw new CustomException("Access denied", 403);
        }

        // ✅ SEARCH FILTER
        const searchCondition = search
          ? Prisma.sql`
          AND (
            o.code ILIKE ${'%' + search + '%'}
            OR o.flow_code ILIKE ${'%' + search + '%'}
            OR o.destination_process_code ILIKE ${'%' + search + '%'}
          )
        `
          : Prisma.empty;

        // ✅ APP FILTER
        const appFilter = app
          ? Prisma.sql`AND o.trs_app_code = ${app}`
          : Prisma.empty;

        // ✅ PRODUCT FILTER
        const productFilter = product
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
          ${appFilter}
          ${productFilter}
          ORDER BY o.${Prisma.raw(idColumn)} DESC
          LIMIT ${limit}
          OFFSET ${skip}
        `
        );

        const countResult = await this.getPrismaClient().$queryRaw<any[]>(
          Prisma.sql`
          SELECT COUNT(*) AS total
          FROM ${Prisma.raw(`${schemaName}.${tableName}`)} o
          WHERE 1=1
          ${searchCondition}
          ${appFilter}
          ${productFilter}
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

      // ✅ SEARCH FILTER (ONLY REQUIRED FIELDS)
      if (search) {
        whereCondition.OR = [
          {
            code: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            flow_code: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            destination_process_code: {
              contains: search,
              mode: "insensitive",
            },
          },
        ];
      }

      // ✅ APP FILTER
      if (app) {
        whereCondition.trs_app_code = app;
      }

      // ✅ PRODUCT FILTER
      if (product) {
        whereCondition.trs_product_code = product;
      }

      const [data, totalCount] = await Promise.all([
        this.getPrismaClient().step.findMany({
          where: whereCondition,
          skip,
          take: limit,
          orderBy: { s_id: "desc" },
        }),
        this.getPrismaClient().step.count({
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
      } else if (typeof error === "string") {
        message = error;
      }

      throw new BadRequestException(message);
    }
  }

  // ✅ GET ONE
  async findOne(id: number) {
    try {
      const data = await this.getPrismaClient().step.findUnique({
        where: { s_id: BigInt(id) },
      });

      if (!data) {
        throw new NotFoundException("Step not found");
      }

      return data;
    } catch (error) {
      this.handleError(error);
    }
  }

  // ✅ UPDATE
  async update(token: string, tableName: any, data: Update_stepDto, username: string, remarks?: string) { //recordId:number,
    try {
      const schemaName = this.tenantContextService.getSchema();
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_step',
        },
      });
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
      // const isCdcTable = TABLES.includes(tableName);
      const idColumn = TABLE_ID_MAP[tableName] || "id";

      // ✅ data
      const parentId = (data as any)[idColumn];
      if (!parentId) throw new CustomException(`${idColumn} is required`, 400);

      const { trs_created_date, trs_created_by, trs_modified_date, trs_modified_by, ...safeData } = data as any;
      const cleanData = {
        ...safeData,
        // trs_modified_date: new Date(), trs_modified_by: trs_modified_by ?? null 
      };
      const serializeData = (obj: any) => JSON.parse(JSON.stringify(obj, (_, v) => typeof v === "bigint" ? v.toString() : v));

      // ✅ CDC UPDATE
      if (isCdcTable) {
        const role = await this.usersService.getUserAccess(token);
        const access = this.cdcApprovalCheckService.getAccessType(role, "process_flow_setup", tableName);
        if (!access?.isMaker) throw new CustomException("Only MAKER can perform this action", 403);

        const result = await this.getPrismaClient().$queryRaw<any>`
          SELECT ${Prisma.raw(schemaName)}.request_change(
            p_table_name       := ${tableName},
            p_operation_type   := ${'UPDATE'},
            p_record_id        := ${String(parentId)},
            p_record_id_column := ${idColumn},
            p_changes          := ${JSON.stringify(serializeData(cleanData))}::jsonb,
            p_maker_id         := ${username},
            p_maker_remarks    := ${remarks || null},
            p_schema           := ${schemaName}
          )
        `;
        return { success: true, message: "Sent for approval", recordId: result?.[0]?.request_change ?? null };
      } else {

        // ✅ Normal UPDATE
        const exists = await this.getPrismaClient().step.findUnique({ where: { s_id: BigInt(parentId) } });
        if (!exists) throw new NotFoundException("Flow not found");
        await this.getPrismaClient().step.update({ where: { s_id: BigInt(parentId) }, data: cleanData });
        return { success: true, message: "Flow updated successfully" };
      }
    } catch (error: any) {
      console.log("error", error)
      throw new InternalServerErrorException(error.message);
    }
  }

  // ✅ DELETE
  async remove(id: number) {
    try {
      const exists = await this.getPrismaClient().step.findUnique({
        where: { s_id: BigInt(id) },
      });

      if (!exists) {
        throw new NotFoundException("Step not found");
      }

      await this.getPrismaClient().step.delete({
        where: { s_id: BigInt(id) },
      });

      return { message: "Deleted successfully" };
    } catch (error) {
      this.handleError(error);
    }
  }

  // ✅ OPTIONAL: GET BY FLOW (🔥 useful)
  async findByFlow(flow_code: string) {
    try {
      return await this.getPrismaClient().step.findMany({
        where: { flow_code },
        orderBy: { sequence: "asc" },
      });
    } catch (error) {
      this.handleError(error);
    }
  }

  // ✅ COMMON ERROR HANDLER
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
              { source_process_code: { contains: search.trim(), mode: 'insensitive' } },
              { destination_process_code: { contains: search.trim(), mode: 'insensitive' } }
            ];
          }
          
          if (app.trim()) {
            whereCondition.trs_app_code = app.trim();
          }
    
          // PRODUCT FILTER
          if (product?.trim()) {
            whereCondition.trs_product_code = product.trim();
          }
    
          
          const data = await this.getPrismaClient().step.findMany({
            where: whereCondition,
            orderBy: { s_id: 'desc' },
            select: {
              source_process_code: true,
              destination_process_code: true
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
}
