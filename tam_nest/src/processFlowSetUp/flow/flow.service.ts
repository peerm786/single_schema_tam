import { HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { BadRequestException, ConflictException, CustomException, NotFoundException, UnauthorizedException } from 'src/customException';
import { Create_flowDto } from './dto/Createvgph_flow.dto';
import { Update_flowDto } from './dto/Updatevgph_flow.dto';
import { TABLE_ID_MAP, TableName } from 'src/utility/utility';
import { CdcApprovalAccessCheckService } from 'src/cdcApprovalAccessCheck';
import { Prisma } from '@prisma/client';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from 'src/tam_user_management/usersTable/users.service';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';

@Injectable()
export class FlowService {
  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
    private readonly usersService: UsersService,
    private readonly cdcApprovalCheckService: CdcApprovalAccessCheckService,
    private readonly jwtService: JwtService) { }

  getPrismaClient() {
    return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
  }

  //CREATE
  async create(token: string, tableName: any, data: Create_flowDto) {
    try {
      const schemaName = this.tenantContextService.getSchema();
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_flow',
        },
      });
      // const isCdcTable = TABLES.includes(tableName);
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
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
          message: "Sent for approval",
          recordId: result?.[0]?.request_change ?? null,
        };

      } else {
        // ✅ Direct insert
        // const newRecord = await this.getPrismaClient().flow.create({ data });
        // optional: duplicate check
        const exists = await this.getPrismaClient().flow.findFirst({
          where: { code: data.code },
        });

        if (exists) {
          throw new ConflictException(`Code "${data.code}" already exists`);
        }

        const result = await this.getPrismaClient().flow.create({
          data: {
            ...data,
            trs_created_date: new Date(),
            trs_modified_date: new Date(),
          },
        });

        return {
          success: true,
          message: "Flow created successfully",
          recordId: result.f_id,
          data: result
        };
      }

    } catch (error) {
      console.log("error", error);
      throw new InternalServerErrorException(error);
    }
  }

  //GET ALL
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
          table_name: 'tam_flow',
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
      `
        );

        const countResult = await this.getPrismaClient().$queryRaw<any[]>(
          Prisma.sql`
        SELECT COUNT(*) as total
        FROM ${Prisma.raw(`"${schemaName}"."${tableName}"`)} o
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

      const whereCondition: any = {};

      if (search?.trim()) {
        whereCondition.OR = [
          {
            code: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            type: {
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

      const [data, totalCount] = await Promise.all([
        this.getPrismaClient().flow.findMany({
          where: whereCondition,
          skip,
          take: limit,
          orderBy: { f_id: "desc" },
        }),

        this.getPrismaClient().flow.count({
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

      if (error instanceof Error) message = error.message;
      else if (typeof error === "string") message = error;

      throw new BadRequestException(message);
    }
  }

  async findOne(id: number) {
    try {
      const data = await this.getPrismaClient().flow.findUnique({
        where: { f_id: BigInt(id) },
      });

      if (!data) {
        throw new NotFoundException("Flow not found");
      }

      return {
        success: true,
        message: "Flow fetched successfully",
      }

      return data;
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }

  //UPDATE
  async update(token: string, tableName: any, data: Update_flowDto, username: string, remarks?: string) {
    try {
      const schemaName = this.tenantContextService.getSchema();
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_flow',
        },
      });
      // const isCdcTable = TABLES.includes(tableName);
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
      const idColumn = TABLE_ID_MAP[tableName] || "id";

      // if (!recordId) {
      //   throw new CustomException("recordId is required for update", 400);
      // }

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
      }

      // ✅ Normal UPDATE
      const exists = await this.getPrismaClient().flow.findUnique({ where: { f_id: BigInt(parentId) } });
      if (!exists) throw new NotFoundException("Flow not found");
      await this.getPrismaClient().flow.update({ where: { f_id: BigInt(parentId) }, data: cleanData });
      return { success: true, message: "Flow updated successfully" };

    } catch (error: any) {
      console.log("error", error)
      throw new InternalServerErrorException(error);
    }
  }

  //DELETE
  async remove(id: number) {
    try {
      const exists = await this.getPrismaClient().flow.findUnique({
        where: { f_id: BigInt(id) },
      });

      if (!exists) {
        throw new NotFoundException("Flow not found");
      }

      await this.getPrismaClient().flow.delete({
        where: { f_id: BigInt(id) },
      });

      return { sucess: true, message: "Deleted successfully" };
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }

  async search(
        token: string,
        app: string,
        product?: string,
        search?: string,
        limit: number = 10
      ) {
        try {
          if (!token) {
            throw new UnauthorizedException('Token missing');
          }
          const whereCondition: any = {};
    
          if (search?.trim()) {
            whereCondition.OR = [
              { code: { contains: search.trim(), mode: 'insensitive' } }
            ];
          }
    
          if (app.trim()) {
            whereCondition.trs_app_code = app.trim();
          }
    
          // PRODUCT FILTER
          if (product?.trim()) {
            whereCondition.trs_product_code = product.trim();
          }
    
          const data = await this.getPrismaClient().flow.findMany({
            where: whereCondition,
            orderBy: { f_id: 'desc' },
            select: {
              code: true,            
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