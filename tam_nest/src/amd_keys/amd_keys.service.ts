import { HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';
import { BadRequestException, ConflictException, NotFoundException } from 'src/customException';

@Injectable()
export class AmdKeysService {
    constructor(
        private readonly tenantPrismaService: TenantPrismaService,
        private readonly tenantContextService: TenantContextService,
    ) { }

    getPrismaClient() {
        return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
    }

    async getByKey(key: string) {
        try {
            const schemaName = this.tenantContextService.getSchema()
            const columns = await this.getPrismaClient().$queryRaw<{ column_name: string, data_type: string }[]>`
            SELECT DISTINCT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'tam_amd_registry'
            AND table_schema = ${schemaName} 
        `;

            const stringColumns = columns.filter(col =>
                ['character varying', 'text', 'varchar', 'char'].includes(col.data_type)
            );

            // const whereCondition = stringColumns.map(col => ({
            //     [col.column_name]: key
            // }));
            const whereCondition = [{
                full_key: key
            }]


            const allResults :any = [];

            for (let keysList of whereCondition) {
                const colNames = Object.keys(keysList);    // ['full_key']
                const colValues = Object.values(keysList); // ['CK:CT003...']

                // Loop all keys inside each object
                for (let i = 0; i < colNames.length; i++) {
                    const colName = colNames[i];
                    console.log("colName", colName)
                    const colValue = colValues[i];
                    console.log("colValue", colValue)
                    const rows = await this.getPrismaClient().torus_amd_registry.findMany({
                        where: {
                            [colName]: colValue
                        }
                    });

                    if (rows.length > 0) {
                        allResults.push(...rows);
                    }
                }
            }

            const uniqueResults = [
                ...new Map(allResults.map(item => [item.id, item])).values()
            ];

            return uniqueResults;

        } catch (error) {
            throw this.handleError(error);
        }
    }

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
