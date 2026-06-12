import {
  HttpException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { Prisma, type_communication_template } from '@prisma/client';
import { Create_communication_templateDto } from './dto/Createvgph_communication_template.dto';
import { Update_communication_templateDto } from './dto/Updatevgph_communication_template.dto';
import {
  BadRequestException,
  ConflictException,
  CustomException,
  NotFoundException,
  UnauthorizedException,
} from 'src/customException';
import { TABLE_ID_MAP, TableName, TABLES } from 'src/utility/utility';
import { JwtService } from '@nestjs/jwt';
import { CdcApprovalAccessCheckService } from 'src/cdcApprovalAccessCheck';
import { UsersService } from 'src/tam_user_management/usersTable/users.service';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';

@Injectable()
export class CommunicationTemplateService {
  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
    private readonly usersService: UsersService,
    private readonly cdcApprovalCheckService: CdcApprovalAccessCheckService,
    private readonly jwtService: JwtService,
  ) { }

  getPrismaClient() {
    return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
  }

  async create(
    dto: Create_communication_templateDto,
    token: string,
    tableName: any,
  ) {
    try {
      const schemaName = this.tenantContextService.getSchema();
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_communication_template',
        },
      });

      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
      const idColumn = TABLE_ID_MAP[tableName] || 'id';
      const decoded = await this.jwtService.decode(token);
      const username = decoded.loginId;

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
          'communication',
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
              p_changes          := ${JSON.stringify(serializeData(dto))}::JSONB,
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

      // optional: duplicate check
      const exists = await this.getPrismaClient().communication_template.findFirst({
        where: { code: dto.code },
      });

      if (exists) {
        throw new ConflictException(`Code "${dto.code}" already exists`);
      }

      const result = await this.getPrismaClient().communication_template.create({
        data: {
          ...dto,
          trs_created_date: new Date(),
          trs_modified_date: new Date(),
        },
      });

      return {
        success: true,
        message: 'Communication Template created successfully',
        data: result,
      };
    } catch (error) {
      console.log('error', error);
      this.handleError(error);
    }
  }

  //   async findAll(
  //   token: string,
  //   search?: string,
  //   type?: string,
  //   page: number = 1,
  //   limit: number = 10,
  //   app?: string,
  //   product?: string
  // ) {
  //   try {
  //     if (!token) {
  //       throw new UnauthorizedException("Token missing");
  //     }

  //     const typeFilter = type
  //       ? (type.toLowerCase() as type_communication_template)
  //       : undefined;

  //     const whereCondition: any = {
  //       AND: [
  //         typeFilter ? { type: { equals: typeFilter } } : {},
  //         search ? { code: { contains: search, mode: "insensitive" } } : {},
  //         app ? { trs_app_code: app } : {},
  //         product ? { trs_product_code: product } : {},
  //       ],
  //     };

  //     const [data, totalCount] = await Promise.all([
  //       this.getPrismaClient().communication_template.findMany({
  //         where: whereCondition,
  //         skip: (page - 1) * limit,
  //         take: limit,
  //         orderBy: { ct_id: "desc" },
  //       }),
  //       this.getPrismaClient().communication_template.count({
  //         where: whereCondition,
  //       }),
  //     ]);

  //     return {
  //       success: true,
  //       message: "Communication Template fetched successfully",
  //       data,
  //       count: totalCount,
  //       totalPages: Math.ceil(totalCount / limit),
  //       page,
  //       limit,
  //     };
  //   } catch (error) {
  //     this.handleError(error);
  //   }
  // }

  async findAll(
    token: string,
    tableName: TableName,
    search?: string,
    type?: string,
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

      const typeFilter = type
        ? (type.toLowerCase() as type_communication_template)
        : undefined;

      const schemaName = this.tenantContextService.getSchema();
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_communication_template',
        },
      });
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;

      if (isCdcTable) {
        const role = await this.usersService.getUserAccess(token);

        const access = this.cdcApprovalCheckService.getAccessType(
          role,
          'communication',
          tableName,
        );

        if (!access?.isMaker && !access?.isChecker) {
          throw new CustomException('Access denied', 403);
        }

        const idColumn = TABLE_ID_MAP[tableName] || 'id';

        const searchCondition = search
          ? Prisma.sql`AND CAST(o.code AS TEXT) ILIKE ${'%' + search + '%'}`
          : Prisma.empty;

        const appCondition = app
          ? Prisma.sql`AND o.trs_app_code = ${app.trim()}`
          : Prisma.empty;

        const productCondition = product
          ? Prisma.sql`AND o.trs_product_code = ${product.trim()}`
          : Prisma.empty;

        const typeCondition = typeFilter
          ? Prisma.sql`AND o.type = ${typeFilter}::type_communication_template`
          : Prisma.empty;

        // ✅ COMMON WHERE (reuse)
        const baseWhere = Prisma.sql`
        WHERE NOT EXISTS (
          SELECT 1
          FROM ${Prisma.raw(`"${schemaName}"."tam_cdc_approval_process"`)} a
          WHERE a.parent_table = ${tableName}
          AND a.parent_record_id::int = o.${Prisma.raw(idColumn)}
          AND a.operation_type = 'UPDATE'
          AND a.status = 'CREATED'
        )
        ${typeCondition} 
        ${searchCondition}
        ${appCondition}
        ${productCondition}
      `;

        const data = await this.getPrismaClient().$queryRaw<any[]>(
          Prisma.sql`
          SELECT *
          FROM ${Prisma.raw(`"${schemaName}"."${tableName}"`)} o
          ${baseWhere}
          ORDER BY o.${Prisma.raw(idColumn)} DESC
          LIMIT ${limit}
          OFFSET ${skip}
        `,
        );

        const countResult = await this.getPrismaClient().$queryRaw<any[]>(
          Prisma.sql`
          SELECT COUNT(*) as total
          FROM ${Prisma.raw(`"${schemaName}"."${tableName}"`)} o
          ${baseWhere}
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

      // ✅ CLEAN PRISMA WHERE
      const whereCondition: any = {};

      if (typeFilter) {
        whereCondition.type = typeFilter;
      }

      if (search) {
        whereCondition.code = {
          contains: search,
          mode: 'insensitive',
        };
      }

      if (app) {
        whereCondition.trs_app_code = app.trim();
      }

      if (product) {
        whereCondition.trs_product_code = product.trim();
      }

      const [data, totalCount] = await Promise.all([
        this.getPrismaClient().communication_template.findMany({
          where: whereCondition,
          skip,
          take: limit,
          orderBy: { ct_id: 'desc' },
        }),
        this.getPrismaClient().communication_template.count({
          where: whereCondition,
        }),
      ]);

      return {
        success: true,
        message: 'Communication Template fetched successfully',
        data,
        count: totalCount,
        totalPages: Math.ceil(totalCount / limit),
        page,
        limit,
      };
    } catch (error) {
      this.handleError(error);
    }
  }

  // ✅ GET ONE
  async findOne(id: bigint, token: string) {
    try {
      const data = await this.getPrismaClient().communication_template.findUnique({
        where: { ct_id: id },
      });

      if (!data) {
        throw new NotFoundException('Communication template not found');
      }

      return data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // ✅ UPDATE
  // async update(
  //   id: bigint,
  //   dto: Update_communication_templateDto,
  //   token: string,
  // ) {
  //   try {
  //     if (!token) {
  //     throw new UnauthorizedException("Token missing");
  //   }
  //     const exists = await this.getPrismaClient().communication_template.findUnique({
  //       where: { ct_id: id },
  //     });

  //     if (!exists) {
  //       throw new NotFoundException('Communication template not found');
  //     }

  //     return await this.getPrismaClient().communication_template.update({
  //       where: { ct_id: id },
  //       data: {
  //         ...dto,
  //         trs_modified_date: new Date(),
  //       },
  //     });
  //   } catch (error) {
  //     throw this.handleError(error);
  //   }
  // }

  async update(
    id: bigint,
    dto: Update_communication_templateDto,
    token: string,
    tableName: TableName,
    username: string,
    remarks?: string,
  ) {
    try {
      if (!token) {
        throw new UnauthorizedException('Token missing');
      }

      const schemaName = this.tenantContextService.getSchema();
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: 'tam_communication_template',
        },
      });
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
      const idColumn = TABLE_ID_MAP[tableName] || 'id';

      const parentId = id; // ✅ FIXED

      const {
        trs_created_date,
        trs_created_by,
        trs_modified_date,
        trs_modified_by,
        ...safeData
      } = dto as any;

      const cleanData = { ...safeData };

      const serializeData = (obj: any) =>
        JSON.parse(
          JSON.stringify(obj, (_, v) =>
            typeof v === 'bigint' ? v.toString() : v,
          ),
        );

      // ✅ CDC FLOW
      if (isCdcTable) {
        const role = await this.usersService.getUserAccess(token);

        const access = this.cdcApprovalCheckService.getAccessType(
          role,
          'communication', // ✅ FIXED
          tableName,
        );

        if (!access?.isMaker) {
          throw new CustomException('Only MAKER can perform this action', 403);
        }

        const result = await this.getPrismaClient().$queryRaw<any>`
        SELECT ${Prisma.raw(schemaName)}.request_change(
          p_table_name       := ${tableName},
          p_operation_type   := ${'UPDATE'},
          p_record_id        := ${String(parentId)},
          p_record_id_column := ${idColumn},
          p_changes          := ${JSON.stringify(
          serializeData(cleanData),
        )}::jsonb,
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

      // ✅ NORMAL FLOW
      const exists = await this.getPrismaClient().communication_template.findUnique({
        where: { ct_id: id },
      });

      if (!exists) {
        throw new NotFoundException('Communication template not found');
      }

      return await this.getPrismaClient().communication_template.update({
        where: { ct_id: id },
        data: {
          ...cleanData, // ✅ safer than spreading dto
          trs_modified_date: new Date(),
        },
      });
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // ✅ DELETE
  async remove(id: bigint, token: string) {
    try {
      const exists = await this.getPrismaClient().communication_template.findUnique({
        where: { ct_id: id },
      });

      if (!exists) {
        throw new NotFoundException('Communication template not found');
      }

      await this.getPrismaClient().communication_template.delete({
        where: { ct_id: id },
      });

      return { message: 'Deleted successfully' };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // 🔥 COMMON ERROR HANDLER

  private handleError(error: any): never {
    console.error('Prisma Error:', error);

    // ✅ Allow all NestJS exceptions (Conflict, BadRequest, NotFound, etc.)
    if (error instanceof HttpException) {
      throw error;
    }

    // Prisma Known Errors
    if (error.code) {
      switch (error.code) {
        case 'P2002':
          throw new ConflictException('Duplicate entry (unique constraint)');

        case 'P2025':
          throw new NotFoundException('Record not found');

        case 'P2003':
          throw new BadRequestException('Foreign key constraint failed');

        case 'P2000':
          throw new BadRequestException('Value too long for column');

        default:
          throw new InternalServerErrorException(error.message);
      }
    }

    throw new InternalServerErrorException('Something went wrong');
  }
}
