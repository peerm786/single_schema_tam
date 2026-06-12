import {
  HttpException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from 'src/customException';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';

const serialize = (data: any): any =>
  JSON.parse(
    JSON.stringify(data, (_, v) => (typeof v === 'bigint' ? v.toString() : v)),
  );

@Injectable()
export class TamMessageSchemaFieldService {
  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
  ) {}

  getPrismaClient() {
    return this.tenantPrismaService.getClient(
      this.tenantContextService.getSchema(),
    );
  }

  async create(data: any, token: string) {
    try {
      if (!token) throw new UnauthorizedException('Token missing');
      const {
        tamms_id,
        parent_field_id,
        sub_schema_id,
        data_type_id,
        ...rest
      } = data;

      rest.min_occurs =
        rest.min_occurs === '' ? null : Number(rest.min_occurs);

      rest.max_occurs =
        rest.max_occurs === '' ? null : Number(rest.max_occurs);

      const result =
        await this.getPrismaClient().tam_message_schema_field.create({
          data: {
            ...rest,
            tamms_id: BigInt(tamms_id),
            ...(parent_field_id != null && {
              parent_field_id: BigInt(parent_field_id),
            }),
            ...(sub_schema_id != null && {
              sub_schema_id: BigInt(sub_schema_id),
            }),
            ...(data_type_id != null && { data_type_id: BigInt(data_type_id) }),
          },
        });
      return {
        success: true,
        message: 'Message schema field created successfully',
        data: serialize(result),
      };
    } catch (error) {
      this.handleError(error);
    }
  }

  async findAll(
    token: string,
    search?: string,
    page: number = 1,
    limit: number = 10,
    app?: string,
    product?: string,
    schemaId?: string,
  ) {
    try {
      if (!token) throw new UnauthorizedException('Token missing');
      const skip = (page - 1) * limit;
      const where: any = {};

      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { xml_tag: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ];
      }
      if (app) where.trs_app_code = app;
      if (product) where.trs_product_code = product;
      if (schemaId) where.tamms_id = BigInt(schemaId);

      const [data, count] = await Promise.all([
        this.getPrismaClient().tam_message_schema_field.findMany({
          where,
          skip,
          take: limit,
          orderBy: { tammsf_id: 'desc' },
        }),
        this.getPrismaClient().tam_message_schema_field.count({ where }),
      ]);

      return {
        success: true,
        data: serialize(data),
        count,
        totalPages: Math.ceil(count / limit),
        page,
        limit,
      };
    } catch (error) {
      this.handleError(error);
    }
  }

  async findOne(id: bigint, token: string) {
    try {
      if (!token) throw new UnauthorizedException('Token missing');
      const data =
        await this.getPrismaClient().tam_message_schema_field.findUnique({
          where: { tammsf_id: id },
        });
      if (!data) throw new NotFoundException('Message schema field not found');
      return { success: true, data: serialize(data) };
    } catch (error) {
      this.handleError(error);
    }
  }

  async update(id: bigint, body: any, token: string) {
    try {
      if (!token) throw new UnauthorizedException('Token missing');
      const exists =
        await this.getPrismaClient().tam_message_schema_field.findUnique({
          where: { tammsf_id: id },
        });
      if (!exists)
        throw new NotFoundException('Message schema field not found');

      const {
        trs_created_date,
        trs_modified_date,
        trs_created_by,
        trs_modified_by,
        ...safeData
      } = body;
      safeData.min_occurs =
        safeData.min_occurs === '' ? null : Number(safeData.min_occurs);

      safeData.max_occurs =
        safeData.max_occurs === '' ? null : Number(safeData.max_occurs);

      const result =
        await this.getPrismaClient().tam_message_schema_field.update({
          where: { tammsf_id: BigInt(id) },
          data: safeData,
        });
      return {
        success: true,
        message: 'Updated successfully',
        data: serialize(result),
      };
    } catch (error) {
      this.handleError(error);
    }
  }

  async remove(id: bigint, token: string) {
    try {
      if (!token) throw new UnauthorizedException('Token missing');
      const exists =
        await this.getPrismaClient().tam_message_schema_field.findUnique({
          where: { tammsf_id: id },
        });
      if (!exists)
        throw new NotFoundException('Message schema field not found');
      await this.getPrismaClient().tam_message_schema_field.delete({
        where: { tammsf_id: id },
      });
      return { success: true, message: 'Deleted successfully' };
    } catch (error) {
      this.handleError(error);
    }
  }

  async searchSchema(
    token: string,
    app: string,
    product?: string,
    search?: string,
    limit: number = 20,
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

      const data =
        await this.getPrismaClient().tam_message_schema_field.findMany({
          where: whereCondition,
          orderBy: { tammsf_id: 'desc' },
          select: {
            tammsf_id: true,
            name: true,
          },
          take: limit,
        });

      return {
        success: true,
        data,
      };
    } catch (error) {
      console.error('DELETE ERROR', error);
      console.log('error', error);
      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException('Failed to delete mapping');
    }
  }

  private handleError(error: any): never {
    console.error('[TamMessageSchemaFieldService]', error);
    if (error instanceof HttpException) throw error;
    if (error?.code === 'P2000')
      throw new BadRequestException(
        `Value too long for column: ${error?.meta?.column_name ?? ''}`,
      );
    if (error?.code === 'P2002')
      throw new ConflictException('Duplicate entry (unique constraint)');
    if (error?.code === 'P2003')
      throw new BadRequestException('Foreign key constraint failed');
    if (error?.code === 'P2025')
      throw new NotFoundException('Record not found');
    throw new InternalServerErrorException(
      error?.message ?? 'Something went wrong',
    );
  }
}
