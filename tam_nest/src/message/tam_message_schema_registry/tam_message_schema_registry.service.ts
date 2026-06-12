import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';
import { BadRequestException, ConflictException, NotFoundException } from 'src/customException';
import { QueryMsgSchemaRegistryDto } from './dto/query-msg-schema-registry.dto';

@Injectable()
export class TamMessageSchemaRegistryService {

constructor(private readonly tenantPrismaService: TenantPrismaService, private readonly tenantContextService: TenantContextService) {}

getPrismaClient() {
    return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
}

async create(token:string, payload: Prisma.tam_message_schema_registryCreateInput) {
try {
    if(!token) return 'Authorization token not found';

   const existing =  await this.getPrismaClient().tam_message_schema_registry.findUnique({
    where: {
      short_name: payload.short_name,
    },
  });

  if (existing) {
    throw new ConflictException(
      `Schema with name "${payload.full_name}" already exists`,
    );
  }

  return this.getPrismaClient().tam_message_schema_registry.create({
    data: {
      ...payload,
      trs_created_date: new Date(),
    },
  }); 
} catch (error) {
    throw error
}

}

async findOne(id: bigint) {
  try {
 
       const record = await this.getPrismaClient().tam_message_schema_registry.findUnique({
         where: { tammsr_id: id },
       });
       if (!record) {
         throw new NotFoundException(`Schema registry #${id} not found`);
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

async findAll(token, query:QueryMsgSchemaRegistryDto) {

  if(!token) return 'Authorization token not found';
  const { page = 1, limit = 20, short_name, full_name, trs_tenant_id, app, product } = query;
  const pageNum = Number(page);
  const limitNum = Number(limit);
  const skip = (pageNum - 1) * limitNum;
  
   const where: Prisma.tam_message_schema_registryWhereInput  = {
    ...(short_name && { short_name: { contains: short_name, mode: 'insensitive' } }),
    ...(full_name && { full_name }),
    ...(trs_tenant_id && { trs_tenant_id }),
    ...(app && { trs_app_code: app }),
    ...(product && { trs_product_code: product }),

    };
  const [data, total] = await this.getPrismaClient().$transaction([
    this.getPrismaClient().tam_message_schema_registry.findMany({
    where,
    skip,
    take: limitNum,
    orderBy: { tammsr_id: 'asc' },
  }),
    this.getPrismaClient().tam_message_schema_registry.count({ where }),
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
}

async update(
  id: bigint,
  data: Prisma.tam_message_schema_registryUpdateInput,
) {
try {    
    await this.findOne(id);
    if(data.short_name){
        const conflict = await this.getPrismaClient().tam_message_schema_registry.findFirst({
            where: { short_name: data.short_name as string, NOT: { tammsr_id: id}}
        });
        if (conflict) {
            throw new ConflictException(`Schema registry with short name "${data.short_name}" already exists`);
        }
    }
    return this.getPrismaClient().tam_message_schema_registry.update({
        where: { tammsr_id: id },
        data: {
            ...data,
            trs_modified_date: new Date(),
        },
    });
} catch (error) {
    
}
}

async remove(id: bigint) {
   try {
    const result = await this.getPrismaClient().tam_message_schema_registry.deleteMany({
        where: { tammsr_id: id },
    });

    if (result.count === 0) {
        throw new NotFoundException(`DataType #${id} not found`);
    }

    return {
        message: `Schema registry #${id} deleted successfully`,
    };
    } catch (error) {
    console.error('ERROR:', error);

    throw new BadRequestException(
        error instanceof Error ? error.message : String(error),
    );
    }
}

}
