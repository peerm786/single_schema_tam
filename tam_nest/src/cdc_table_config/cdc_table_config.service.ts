import { Injectable } from '@nestjs/common';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';

@Injectable()
export class CDCTableConfigService {
  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
  ) { }

  getPrismaClient() {
    return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
  }

  async findAll() {
    try {
      const data = await this.getPrismaClient().cdcTableConfig.findMany();
      return data;
    } catch (error) {
      throw error;
    }
  }

  async findOne(tableName: string) {
    try {
      const data = await this.getPrismaClient().cdcTableConfig.findUnique({
        where: {
          table_name: tableName,
        },
      });
      return data;
    } catch (error) {
      throw error;
    }
  }

  async createOrUpdate(data: any[]) {
    try {
      const result :any = [];

      for (const element of data) {
        const isExist = await this.getPrismaClient().cdcTableConfig.findUnique({
          where: {
            table_name: element.table_name,
          },
        });
        if (isExist) {
          const updatedData = await this.getPrismaClient().cdcTableConfig.update({
            where: {
              table_name: element.table_name,
            },
            data: element,
          });
          result.push(updatedData);
        } else {
          const createdData = await this.getPrismaClient().cdcTableConfig.create({
            data: element,
          });
          result.push(createdData);
        }
      }
      return result;
    } catch (error) {
      throw error;
    }
  }
}
