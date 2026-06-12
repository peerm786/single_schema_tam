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
  JSON.parse(
    JSON.stringify(data, (_, v) => (typeof v === 'bigint' ? v.toString() : v)),
  );

@Injectable()
export class TamMessageSchemaService {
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
      const result = await this.getPrismaClient().tam_message_schema.create({ data });
      return {
        success: true,
        message: 'Message schema created successfully',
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
  ) {
    try {
      if (!token) throw new UnauthorizedException('Token missing');
      const skip = (page - 1) * limit;
      const where: any = {};

      if (search) {
        where.OR = [
          { short_name: { contains: search, mode: 'insensitive' } },
          { full_name: { contains: search, mode: 'insensitive' } },
          { schema_type: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ];
      }
      if (app) where.trs_app_code = app;
      if (product) where.trs_product_code = product;

      const [data, count] = await Promise.all([
        this.getPrismaClient().tam_message_schema.findMany({
          where,
          skip,
          take: limit,
          orderBy: { tamms_id: 'desc' },
        }),
        this.getPrismaClient().tam_message_schema.count({ where }),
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
      const data = await this.getPrismaClient().tam_message_schema.findUnique({
        where: { tamms_id: id },
      });
      if (!data) throw new NotFoundException('Message schema not found');
      return { success: true, data: serialize(data) };
    } catch (error) {
      this.handleError(error);
    }
  }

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
          { short_name: { contains: search.trim(), mode: 'insensitive' } },
          { full_name: { contains: search.trim(), mode: 'insensitive' } },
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

      const data = await this.getPrismaClient().tam_message_schema.findMany({
        where: whereCondition,
        orderBy: { tamms_id: 'desc' },
        select: {
          tamms_id: true,
          short_name: true,
          full_name: true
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

  async update(id: bigint, body: any, token: string) {
    try {
      if (!token) throw new UnauthorizedException('Token missing');
      const exists = await this.getPrismaClient().tam_message_schema.findUnique({
        where: { tamms_id: id },
      });
      if (!exists) throw new NotFoundException('Message schema not found');

      const {
        trs_created_date,
        trs_modified_date,
        trs_created_by,
        trs_modified_by,
        ...safeData
      } = body;
      const result = await this.getPrismaClient().tam_message_schema.update({
        where: { tamms_id: id },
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
      const exists = await this.getPrismaClient().tam_message_schema.findUnique({
        where: { tamms_id: id },
      });
      if (!exists) throw new NotFoundException('Message schema not found');
      await this.getPrismaClient().tam_message_schema.delete({ where: { tamms_id: id } });
      return { success: true, message: 'Deleted successfully' };
    } catch (error) {
      this.handleError(error);
    }
  }

  async getALLDataForXml(id: bigint, token: string) {
    try {
      const schemaData = await this.findOne(id, token);
      const schema = schemaData.data || schemaData;

      const fieldData = await this.getPrismaClient().tam_message_schema_field.findMany({
        where: { tamms_id: id },
        orderBy: { sequence_order: 'asc' },
      });

      // trs_ remove helper
      const cleanFields = (obj: any) => {
        const cleaned: any = {};
        for (const key in obj) {
          if (!key.startsWith('trs_')) cleaned[key] = obj[key];
        }
        return cleaned;
      };

      // Recursive hierarchy builder
      const buildTree = async (
        fields: any[],
        visitedSchemas: Set<any>,
      ): Promise<any[]> => {
        const fieldMap = new Map<any, any>();
        fields.forEach((field: any) => {
          const cleaned = cleanFields(field);
          cleaned.children = [];
          fieldMap.set(field.tammsf_id, cleaned);
        });

        // parent-child hierarchy
        const roots: any[] = [];
        fields.forEach((field: any) => {
          const node = fieldMap.get(field.tammsf_id);
          if (field.parent_field_id) {
            const parent = fieldMap.get(field.parent_field_id);
            if (parent) parent.children.push(node);
            else roots.push(node);
          } else {
            roots.push(node);
          }
        });

        // sub_schema_id collect
        const subSchemaIds = fields
          .map((f: any) => f.sub_schema_id)
          .filter((sid: any) => sid != null && !visitedSchemas.has(sid));

        if (subSchemaIds.length > 0) {
          // Sub schemas full details fetch pannu (just existence illa, full object)
          const subSchemas = await this.getPrismaClient().tam_message_schema.findMany({
            where: { tamms_id: { in: subSchemaIds } },
          });
          const subSchemaMap = new Map<any, any>();
          subSchemas.forEach((s: any) => subSchemaMap.set(s.tamms_id, s));

          // Valid ids ku fields batch fetch
          const validSchemaIds = Array.from(subSchemaMap.keys());
          const allSubFields =
            validSchemaIds.length > 0
              ? await this.getPrismaClient().tam_message_schema_field.findMany({
                where: { tamms_id: { in: validSchemaIds } },
                orderBy: { sequence_order: 'asc' },
              })
              : [];

          // Schema id wise group
          const subFieldsBySchema = new Map<any, any[]>();
          allSubFields.forEach((f: any) => {
            if (!subFieldsBySchema.has(f.tamms_id)) {
              subFieldsBySchema.set(f.tamms_id, []);
            }
            subFieldsBySchema.get(f.tamms_id)!.push(f);
          });

          // Each field ku sub_schema wrapper add pannu
          for (const field of fields) {
            if (field.sub_schema_id && subSchemaMap.has(field.sub_schema_id)) {
              const subSchema = subSchemaMap.get(field.sub_schema_id);
              const subFields =
                subFieldsBySchema.get(field.sub_schema_id) || [];

              const newVisited = new Set(visitedSchemas).add(
                field.sub_schema_id,
              );
              const subTree = await buildTree(subFields, newVisited);

              // Sub-schema details + its fields ah wrapper ah build pannu
              const subSchemaNode = {
                ...cleanFields(subSchema),
                children: subTree,
              };

              const currentNode = fieldMap.get(field.tammsf_id);
              if (currentNode) currentNode.children.push(subSchemaNode);
            }
            // Schema illana silently skip
          }
        }

        return roots;
      };

      const rootFields = await buildTree(fieldData, new Set([id]));

      const cleanedSchema = cleanFields(schema);
      const result = {
        ...cleanedSchema,
        children: rootFields,
      };

      return result;
    } catch (error) {
      this.handleError(error);
    }
  }

  private handleError(error: any): never {
    if (error instanceof HttpException) throw error;
    if (error?.code === 'P2002')
      throw new ConflictException('Duplicate entry (unique constraint)');
    if (error?.code === 'P2025')
      throw new NotFoundException('Record not found');
    if (error?.code === 'P2003')
      throw new BadRequestException('Foreign key constraint failed');
    throw new InternalServerErrorException('Something went wrong');
  }
}
