import {
    Injectable,
    NotFoundException,
    InternalServerErrorException,
} from '@nestjs/common';
import { CreateAttachmentDto } from './dto/create-attachment.dto';
import { UpdateAttachmentDto } from './dto/update-attachment.dto';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';

@Injectable()
export class AttachmentsService {
    constructor(
        private readonly tenantPrismaService: TenantPrismaService,
        private readonly tenantContextService: TenantContextService,
    ) { }

    getPrismaClient() {
        return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
    }

    async findAll(
        search?: string,
        page: number = 1,
        limit: number = 10,
        appCode?: string,
        productCode?: string,
    ) {
        try {
            const offset = (page - 1) * limit;

            const whereCondition: any = {};

            // ✅ SEARCH FILTER (only if search exists)
            if (search) {
                whereCondition.OR = [
                    {
                        file_name: {
                            contains: search,
                            mode: "insensitive",
                        },
                    },
                ];
            }

            // ✅ APP FILTER
            if (appCode) {
                whereCondition.trs_app_code = appCode;
            }

            // ✅ PRODUCT FILTER
            if (productCode) {
                whereCondition.trs_product_code = productCode;
            }

            const [data, totalCount] = await this.getPrismaClient().$transaction([
                this.getPrismaClient().attachments.findMany({
                    where: whereCondition, // ✅ FIXED
                    orderBy: { attachment_id: "desc" },
                    skip: offset,
                    take: limit,
                }),
                this.getPrismaClient().attachments.count({
                    where: whereCondition, // ✅ FIXED
                }),
            ]);

            return {
                success: true,
                message: "Attachments fetched successfully",
                data,
                count: totalCount,
                page,
                limit,
                totalPages: Math.ceil(totalCount / limit),
            };
        } catch (error) {
            console.error("FIND ALL ATTACHMENTS ERROR:", error);
            throw new InternalServerErrorException(
                "Failed to fetch attachments"
            );
        }
    }

    async findOne(id: bigint) {
        try {
            const data = await this.getPrismaClient().attachments.findUnique({
                where: {
                    attachment_id: BigInt(id),
                },
            });

            if (!data) {
                throw new NotFoundException("Attachment not found");
            }

            return {
                success: true,
                message: "Attachment fetched successfully",
                data,
            };
        } catch (error) {
            console.error("FIND ONE ATTACHMENT ERROR:", error);

            if (error instanceof NotFoundException) throw error;

            throw new InternalServerErrorException(
                "Failed to fetch attachment"
            );
        }
    }

    async create(createDto: CreateAttachmentDto) {
        try {
            const data = await this.getPrismaClient().attachments.create({
                data: {
                    ...createDto,
                    doc_content_byte: createDto.doc_content_byte
                        ? Buffer.from(createDto.doc_content_byte) // ✅ ensures it's a proper Buffer
                        : undefined,
                },
            });

            return data;
        } catch (error) {
            console.error('CREATE ATTACHMENT ERROR:', error);
            throw new InternalServerErrorException('Failed to create attachment');
        }
    }

    async update(id: bigint, updateDto: UpdateAttachmentDto) {
        try {
            const data: any = { ...updateDto };

            // ✅ FIX: base64 → Buffer
            if (updateDto.doc_content_byte) {
                data.doc_content_byte = Buffer.from(
                    updateDto.doc_content_byte,
                    "base64"
                );
            }

            const updated = await this.getPrismaClient().attachments.update({
                where: { attachment_id: BigInt(id) },
                data,
            });

            return {
                success: true,
                message: "Attachment updated successfully",
                data: updated,
            };
        } catch (error: any) {
            console.error("UPDATE ATTACHMENT ERROR:", error);

            if (error.code === "P2025") {
                throw new NotFoundException("Attachment not found");
            }

            throw new InternalServerErrorException(
                "Failed to update attachment"
            );
        }
    }

    async delete(id: bigint) {
        try {
            await this.getPrismaClient().attachments.delete({
                where: { attachment_id: BigInt(id) },
            });

            return {
                success: true,
                message: "Attachment deleted successfully",
            };
        } catch (error: any) {
            if (error.code === "P2025") {
                throw new NotFoundException("Attachment not found");
            }

            throw new InternalServerErrorException(
                "Failed to delete attachment"
            );
        }
    }
}