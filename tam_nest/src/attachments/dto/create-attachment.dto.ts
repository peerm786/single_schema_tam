import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber, IsJSON, IsObject } from 'class-validator';

export class CreateAttachmentDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reference_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reference_type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  doc_type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  doc_group?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  doc_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  url?: string;

  // ✅ Better than `any`
  @ApiPropertyOptional({ type: Object })
  @IsOptional()
  @IsObject()
  doc_additional?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  doc_content_text?: string;

  // ✅ IMPORTANT: Swagger + Prisma safe
  @ApiPropertyOptional({
    type: 'string',
    format: 'byte', // base64
    description: 'Base64 encoded file content',
  })
  @IsOptional()
  @IsString()
  doc_content_byte?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  doc_size?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_created_by?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_tenant_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_app_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_product_code?: string;
}

// Response DTO
export class AttachmentResponseDto {
    @ApiProperty()
    id: number;

    @ApiProperty()
    fileName: string;

    @ApiProperty()
    appCode: string;

    @ApiPropertyOptional()
    productCode?: string;

    @ApiPropertyOptional()
    fileUrl?: string;

    @ApiProperty()
    createdAt: Date;

    @ApiProperty()
    updatedAt: Date;
}