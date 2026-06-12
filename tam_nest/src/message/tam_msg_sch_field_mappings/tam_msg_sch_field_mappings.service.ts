import { HttpException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateTamMsgSchFieldMappingDto } from './dto/create-tam-msg-sch-field-mapping.dto';
import { UpdateTamMsgSchFieldMappingDto } from './dto/update-tam-msg-sch-field-mapping.dto';
import { BadRequestException, UnauthorizedException } from 'src/customException';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';

@Injectable()
export class TamMsgSchFieldMappingService {
  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
  ) { }

  getPrismaClient() {
    return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
  }

  // CREATE
  async create(token: string, dto: CreateTamMsgSchFieldMappingDto) {
    try {

      if (!token) {
        throw new UnauthorizedException("Token missing");
      }
      // ✅ Check if field_id exists first
      const fieldExists = await this.getPrismaClient().tam_message_schema_field.findUnique({
        where: { tammsf_id: BigInt(dto.msg_sch_field_id), },
      });

      if (!fieldExists) {
        throw new BadRequestException(
          `field_id ${dto.msg_sch_field_id} does not exist in tam_message_schema_field`
        );
      }

      // ✅ check product data schema exists
      const schemaExists =
        await this.getPrismaClient().tam_product_data_schema.findUnique({
          where: {
            tampds_id: BigInt(dto.data_schema_id),
          },
        });

      if (!schemaExists) {
        throw new BadRequestException(
          `data_schema_id ${dto.data_schema_id} does not exist`,
        );
      }

      const result = await this.getPrismaClient().tam_msg_sch_field_mapping.create({
        data: {
          msg_sch_field_id: BigInt(dto.msg_sch_field_id),

          data_schema_id: BigInt(dto.data_schema_id),

          direction: dto.direction,

          schema_code: dto.schema_code,

          mapping: dto.mapping,

          trs_app_code:
            dto.trs_app_code ?? '00000',

          trs_product_code:
            dto.trs_product_code ??
            '00000_00000',

          trs_tenant_id:
            dto.trs_tenant_id ?? '00000',
        },
      });

      return {
        success: true,
        message:
          'Field mapping created successfully',
        data: JSON.parse(
          JSON.stringify(result, (_, value) =>
            typeof value === 'bigint'
              ? value.toString()
              : value,
          ),
        ),
      };

    } catch (error) {
      console.error('ERROR', error);
      const message = error instanceof Error ? error.message : 'Something went wrong';
      throw new BadRequestException(message);
    }
  }

  // READ ALL
  async findAll(token: string, app: string, product: string, fieldId: bigint[], schemaId: bigint | undefined, direction: string) {
    try {
      if (!token) {
        throw new UnauthorizedException("Token missing");
      }

      const whereCondition: any = {};

      // APP FILTER
      if (app.trim()) {
        whereCondition.trs_app_code =
          app.trim();
      }

      // PRODUCT FILTER
      if (product?.trim()) {
        whereCondition.trs_product_code =
          product.trim();
      }

      if (fieldId) {
        whereCondition.msg_sch_field_id = fieldId;
      }

      if (fieldId?.length) {
        whereCondition.msg_sch_field_id = {
          in: fieldId,  // Prisma in filter
        };
      }

      if (schemaId) {
        whereCondition.data_schema_id = schemaId;
      }

      const [schemaMapping, totalCount] =
        await Promise.all([
          this.getPrismaClient().tam_msg_sch_field_mapping.findMany(
            {
              where: whereCondition,
              orderBy: {
                tammsfm_id: 'desc',
              },
              include: {
                tam_message_schema_field: {
                  select: {
                    name: true,
                    xml_tag: true,
                    data_type_id: true,
                    min_occurs: true,
                    max_occurs: true,
                    is_attribute: true,
                    attribute_use: true,
                    is_choice: true,
                    choice_group: true,
                    sequence_order: true,
                    description: true,
                  },
                },
                tam_product_data_schema: {
                  select: {
                    schema_code: true,
                    schema_name: true,
                    schema_json: true,
                    schema_condition: true
                  }
                },
              },
            },
          ),
          this.getPrismaClient().tam_msg_sch_field_mapping.count(
            {
              where: whereCondition,
            },
          ),
        ]);

      return {
        success: true,
        message: 'Mappings fetched successfully',
        data: schemaMapping,
        count: totalCount
      };
    } catch (error) {
      console.error('ERROR', error);

      const message =
        error instanceof Error
          ? error.message
          : 'Something went wrong';

      throw new BadRequestException(message);
    }
  }


  // UPDATE
  async update(id: number, dto: UpdateTamMsgSchFieldMappingDto,
    token: string,) {
    try {
      // await this.findOne(id); // existence check

      if (!token) {
        throw new UnauthorizedException("Token missing");
      }

      const exists = await this.getPrismaClient().tam_msg_sch_field_mapping.findUnique({ where: { tammsfm_id: BigInt(id) } });
      if (!exists) throw new NotFoundException("Message schema mapping field not found");
      await this.getPrismaClient().tam_msg_sch_field_mapping.update({
        where: { tammsfm_id: BigInt(id) },
        data: {
          ...dto,
          msg_sch_field_id: dto.msg_sch_field_id ? BigInt(dto.msg_sch_field_id) : undefined,
          data_schema_id: dto.data_schema_id ? BigInt(dto.data_schema_id) : undefined,
        },
      });
      return { success: true, message: "Message schema mapping field updated successfully" };
    } catch (error) {
      console.error('ERROR', error);
      const message = error instanceof Error ? error.message : 'Something went wrong';
      throw new BadRequestException(message);
    }

  }

  // DELETE
  async remove(id: number) {
    try {
      const existing =
        await this.getPrismaClient().tam_msg_sch_field_mapping.findUnique(
          {
            where: {
              tammsfm_id: BigInt(id),
            },
          },
        );

      if (!existing) {
        throw new NotFoundException(
          `Mapping with id ${id} not found`,
        );
      }

      await this.getPrismaClient().tam_msg_sch_field_mapping.delete(
        {
          where: {
            tammsfm_id: BigInt(id),
          },
        },
      );

      return {
        success: true,
        message: 'Deleted successfully',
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