import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  HttpException,
} from '@nestjs/common';
import { CreateTamProductDataSchemaDto } from './dto/CreateTamProductDataSchemaDto.dto ';
import { UpdateTamProductDataSchemaDto } from './dto/update-tam-product-data-schema.dto';
import { BadRequestException, UnauthorizedException } from 'src/customException';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';

@Injectable()
export class TamProductDataSchemaService {
  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
  ) { }

  getPrismaClient() {
    return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
  }

  async create(token: string, dto: CreateTamProductDataSchemaDto) {
    try {
      if (!token) {
        throw new UnauthorizedException("Token missing");
      }

      const schemaExists =
        await this.getPrismaClient().tam_product_data_schema.findFirst({
          where: {
            schema_code: dto.schema_code,
            trs_app_code: dto.trs_app_code,
            trs_product_code: dto.trs_product_code
          },
        });

      if (schemaExists) {
        throw new BadRequestException(
          `Schema code ${dto.schema_code}, ${dto.trs_app_code}, ${dto.trs_product_code} already exists`,
        );
      }
      //   const { trs_created_by, trs_app_code, trs_product_code,trs_tenant_id,trs_token_id, ...safeData } = dto as any;
      const data = await this.getPrismaClient().tam_product_data_schema.create({
        data: {
          schema_code: dto.schema_code,
          schema_name: dto.schema_name,
          schema_json: dto.schema_json,
          schema_condition: dto.schema_condition,


          trs_app_code: dto.trs_app_code ?? '00000',
          trs_product_code: dto.trs_product_code ?? '00000_00000',
          trs_created_date: new Date(),
        },
      });
      return data
    } catch (error) {
      console.error(error);

      // already thrown NestJS exceptions
      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to create schema',
      );
    }
  }

  async findAll(
    token: string,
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

      const whereCondition: any = {};

      if (search?.trim()) {
        whereCondition.OR = [
          {
            schema_code: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            schema_name: {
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
            schema_condition: {
              contains: search,
              mode: "insensitive",
            },
          }
        ];
      }

      if (app) {
        whereCondition.trs_app_code = app;
      }

      if (product) {
        whereCondition.trs_product_code = product;
      }

      const [data, totalCount] = await Promise.all([
        this.getPrismaClient().tam_product_data_schema.findMany({
          where: whereCondition,
          skip,
          take: limit,
          orderBy: { tampds_id: "desc" },
        }),
        this.getPrismaClient().tam_product_data_schema.count({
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
      console.error('DELETE ERROR', error);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to delete mapping',
      );
    }
  }

  async searchSchema(
    token: string,
    app: string,
    product: string,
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
          // { tampds_id: { contains: search.trim(), mode: 'insensitive' } },
          { schema_name: { contains: search.trim(), mode: 'insensitive' } },
        ];
      }

      if (app.trim()) {
        whereCondition.trs_app_code = app.trim();
      }

      // PRODUCT FILTER
      if (product.trim()) {
        whereCondition.trs_product_code = product.trim();
      }

      const data = await this.getPrismaClient().tam_product_data_schema.findMany({
        where: whereCondition,
        orderBy: { tampds_id: 'desc' },
        select: {
          tampds_id: true,
          schema_name: true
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

  async getById(id: bigint, token: string) {
    try {
      if (!token) {
        throw new UnauthorizedException('Token missing');
      }

      const data = await this.getPrismaClient().tam_product_data_schema.findUnique({
        where: { tampds_id: id },
      });

      if (!data) {
        throw new NotFoundException('Schema not found');
      }

      return {
        success: true,
        data,
      };
    } catch (error) {
      console.error('ERROR', error);
      const message = error instanceof Error ? error.message : 'Something went wrong';
      throw new BadRequestException(message);
    }
  }

  async update(
    id: bigint,
    dto: UpdateTamProductDataSchemaDto,
    token: string,
  ) {
    try {
      if (!token) {
        throw new UnauthorizedException("Token missing");
      }
      const exists = await this.getPrismaClient().tam_product_data_schema.findUnique({ where: { tampds_id: BigInt(id) } });
      if (!exists) throw new NotFoundException("Product data schema not found");
      await this.getPrismaClient().tam_product_data_schema.update({
        where: {
          tampds_id: id,
        },
        data: {
          ...dto,
          trs_modified_date: new Date(),
        },
      });

      return { success: true, message: `Product data schema ${id} updated successfully` };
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

  async remove(id: bigint) {
    try {
      const existing = await this.getPrismaClient().tam_product_data_schema.findUnique({
        where: { tampds_id: BigInt(id) },
      });

      console.log('existing record:', existing);

      if (!existing) {
        throw new NotFoundException(`Product data schema with id ${id} not found`);
      }
      await this.getPrismaClient().tam_product_data_schema.delete({
        where: {
          tampds_id: id,
        },
      });
      return { sucess: true, message: `Product data schema ${id} id deleted successfully` };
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