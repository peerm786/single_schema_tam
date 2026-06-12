import {
  HttpException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from 'src/customException';

const serialize = (data: any): any =>
  JSON.parse(JSON.stringify(data, (_, v) => (typeof v === 'bigint' ? v.toString() : v)));

@Injectable()
export class TamMessageSchemaFieldConstraintService {
  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
  ) { }

  getPrismaClient() {
    return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
  }

  async create(data: any, token: string) {
    try {
      if (!token) throw new UnauthorizedException('Token missing');
      const { field_id, ...rest } = data;
      const result = await this.getPrismaClient().tam_message_schema_field_constraint.create({
        data: { ...rest, field_id: BigInt(field_id) },
      });
      return { success: true, message: 'Field constraint created successfully', data: serialize(result) };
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
    fieldId?: string,
    schemaId?: string,
  ) {
    try {
      if (!token) throw new UnauthorizedException('Token missing');
      const skip = (page - 1) * limit;
      const where: any = {};

      if (search) {
        where.OR = [
          { type: { contains: search, mode: 'insensitive' } },
          { value: { contains: search, mode: 'insensitive' } },
        ];
      }
      if (app) where.trs_app_code = app;
      if (product) where.trs_product_code = product;
      if (fieldId) {
        where.field_id = BigInt(fieldId);
      } else if (schemaId) {
        const fields = await this.getPrismaClient().tam_message_schema_field.findMany({
          where: { tamms_id: BigInt(schemaId) },
          select: { tammsf_id: true },
        });
        where.field_id = { in: fields.map((f) => f.tammsf_id) };
      }

      const [data, count] = await Promise.all([
        this.getPrismaClient().tam_message_schema_field_constraint.findMany({
          where,
          skip,
          take: limit,
          orderBy: { tammsc_id: 'desc' },
        }),
        this.getPrismaClient().tam_message_schema_field_constraint.count({ where }),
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
      const data = await this.getPrismaClient().tam_message_schema_field_constraint.findUnique({
        where: { tammsc_id: id },
      });
      if (!data) throw new NotFoundException('Field constraint not found');
      return { success: true, data: serialize(data) };
    } catch (error) {
      this.handleError(error);
    }
  }

  async update(id: bigint, body: any, token: string) {
    try {
      if (!token) throw new UnauthorizedException('Token missing');
      const exists = await this.getPrismaClient().tam_message_schema_field_constraint.findUnique({ where: { tammsc_id: id } });
      if (!exists) throw new NotFoundException('Field constraint not found');

      const { trs_created_date, trs_modified_date, trs_created_by, trs_modified_by, ...safeData } = body;
      const result = await this.getPrismaClient().tam_message_schema_field_constraint.update({
        where: { tammsc_id: id },
        data: safeData,
      });
      return { success: true, message: 'Updated successfully', data: serialize(result) };
    } catch (error) {
      this.handleError(error);
    }
  }

  async remove(id: bigint, token: string) {
    try {
      if (!token) throw new UnauthorizedException('Token missing');
      const exists = await this.getPrismaClient().tam_message_schema_field_constraint.findUnique({ where: { tammsc_id: id } });
      if (!exists) throw new NotFoundException('Field constraint not found');
      await this.getPrismaClient().tam_message_schema_field_constraint.delete({ where: { tammsc_id: id } });
      return { success: true, message: 'Deleted successfully' };
    } catch (error) {
      this.handleError(error);
    }
  }

  private handleError(error: any): never {
    console.error('[TamMessageSchemaFieldConstraintService]', error);
    if (error instanceof HttpException) throw error;
    if (error?.code === 'P2000') throw new BadRequestException(`Value too long for column: ${error?.meta?.column_name ?? ''}`);
    if (error?.code === 'P2002') throw new ConflictException('Duplicate entry (unique constraint)');
    if (error?.code === 'P2003') throw new BadRequestException('Foreign key constraint failed');
    if (error?.code === 'P2025') throw new NotFoundException('Record not found');
    throw new InternalServerErrorException(error?.message ?? 'Something went wrong');
  }
}
