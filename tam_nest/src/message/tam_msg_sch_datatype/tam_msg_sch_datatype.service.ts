import {
  Injectable,
  NotFoundException,
  ConflictException,
  UnauthorizedException,
  HttpException,
  InternalServerErrorException,
} from '@nestjs/common';
import { CreateDataTypeDto } from './dto/create-data-type.dto';
import { UpdateDataTypeDto } from './dto/update-data-type.dto';
import { Prisma } from '@prisma/client';
import { QueryDataTypeDto } from './dto/query-data-type.dto';
import { BadRequestException } from 'src/customException';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';

@Injectable()
export class DataTypeService {
  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
  ) { }


  getPrismaClient() {
    return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
  }
  // ─── CREATE ────────────────────────────────────────────────────────────────

  async create(dto: CreateDataTypeDto) {
    try {
      // Check uniqueness manually for a cleaner error
      const existing = await this.getPrismaClient().tam_msg_sch_datatype.findUnique({
        where: { name: dto.name },
      });
      if (existing) {
        throw new ConflictException(`Data type with name "${dto.name}" already exists`);
      }

      return this.getPrismaClient().tam_msg_sch_datatype.create({
        data: {
          ...dto,
          trs_created_date: new Date(),
        },
      });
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

  // ─── READ ALL (with pagination + filters) ──────────────────────────────────

  async findAll(token:string, query: QueryDataTypeDto) {
    try {
      if(!token) return 'Authorization token not found';
      const { page = 1, limit = 20, name, base_type, is_system, trs_tenant_id, app, product } = query;
      const pageNum = Number(page);
      const limitNum = Number(limit);
      const skip = (pageNum - 1) * limitNum;

      const where: Prisma.tam_msg_sch_datatypeWhereInput = {
        ...(name && { name: { contains: name, mode: 'insensitive' } }),
        ...(base_type && { base_type }),
        ...(is_system !== undefined && { is_system }),
        ...(trs_tenant_id && { trs_tenant_id }),
        ...(app && { trs_app_code: app }),
        ...(product && { trs_product_code: product }),

      };
      
      const [data, total] = await this.getPrismaClient().$transaction([
        this.getPrismaClient().tam_msg_sch_datatype.findMany({
          where,
          skip,
          take: limitNum,
          orderBy: { tammsdt_id: 'asc' },
        }),
        this.getPrismaClient().tam_msg_sch_datatype.count({ where }),
      ]);

      return {
        data,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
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

  // ─── READ ONE ──────────────────────────────────────────────────────────────

  async findOne(id: bigint) {
    try {

      const record = await this.getPrismaClient().tam_msg_sch_datatype.findUnique({
        where: { tammsdt_id: id },
      });
      if (!record) {
        throw new NotFoundException(`DataType #${id} not found`);
      }
      return record;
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

  // ─── FIND BY NAME ──────────────────────────────────────────────────────────

  async findByName(name: string) {
    try {

      const record = await this.getPrismaClient().tam_msg_sch_datatype.findUnique({
        where: { name },
      });
      if (!record) {
        throw new NotFoundException(`DataType "${name}" not found`);
      }
      return record;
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

  // ─── UPDATE ────────────────────────────────────────────────────────────────

  async update(id: bigint, dto: UpdateDataTypeDto) {
    try {

      // Ensure record exists
      await this.findOne(id);

      // If name is being changed, check uniqueness
      if (dto.name) {
        const conflict = await this.getPrismaClient().tam_msg_sch_datatype.findFirst({
          where: { name: dto.name, NOT: { tammsdt_id: id } },
        });
        if (conflict) {
          throw new ConflictException(`Data type with name "${dto.name}" already exists`);
        }
      }

      return this.getPrismaClient().tam_msg_sch_datatype.update({
        where: { tammsdt_id: id },
        data: {
          ...dto,
          trs_modified_date: new Date(),
        },
      });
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

  // ─── DELETE ────────────────────────────────────────────────────────────────
  async remove(id: number) {
    try {

      const result = await this.getPrismaClient().tam_msg_sch_datatype.deleteMany({
        where: { tammsdt_id: id },
      });

      if (result.count === 0) {
        throw new NotFoundException(`DataType #${id} not found`);
      }

      return {
        message: `DataType #${id} deleted successfully`,
      };
    } catch (error) {
      console.error('ERROR:', error);

      throw new BadRequestException(
        error instanceof Error ? error.message : String(error),
      );
    }
  }

  // ─── BULK CREATE ───────────────────────────────────────────────────────────

  async bulkCreate(dtos: CreateDataTypeDto[]) {
    return this.getPrismaClient().tam_msg_sch_datatype.createMany({
      data: dtos.map((dto) => ({
        ...dto,
        trs_created_date: new Date(),
      })),
      skipDuplicates: true,
    });
  }


  //--------SEARCH--------------------------------------------------------------

  async searchSchema(
    token: string,
    app: string,
    product?: string,
    search?: string,
    limit: number = 20
  ) {
    try {
      if (!token) {
        throw new UnauthorizedException('Token missing');
      }

      const whereCondition: any = {};

      if (search?.trim()) {
        whereCondition.OR = [
          { name: { contains: search.trim(), mode: 'insensitive' } },
        ];
      }
      // APP FILTER
      if (app.trim()) {
        whereCondition.trs_app_code = app.trim();
      }

      // PRODUCT FILTER
      if (product?.trim()) {
        whereCondition.trs_product_code = product.trim();
      }

      const data = await this.getPrismaClient().tam_msg_sch_datatype.findMany({
        where: whereCondition,
        orderBy: { tammsdt_id: 'desc' },
        select: {
          tammsdt_id: true,
          name: true
        },
        take: limit,
      });

      return {
        success: true,
        data,
      };
    } catch (error) {
      console.error('DELETE ERROR', error);
      console.log("error", error)
      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to delete mapping',
      );
    }

  }

}