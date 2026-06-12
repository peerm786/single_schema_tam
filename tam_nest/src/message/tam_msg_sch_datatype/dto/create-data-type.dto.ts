// src/data-type/dto/create-data-type.dto.ts

import {
  IsString,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsInt,
  MaxLength,
  MinLength,
  Min,
  IsNotEmpty,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum BaseType {
  string   = 'string',
  number   = 'number',
  date     = 'date',
  datetime = 'datetime',
  enum     = 'enum',
}

export class CreateDataTypeDto {
  @ApiProperty({
    description: 'ISO name of the data type — must be unique',
    example: 'Max35Text',
    maxLength: 64,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  name: string;

  @ApiProperty({
    enum: BaseType,
    description: 'Fundamental kind of value',
    example: BaseType.string,
  })
  @IsEnum(BaseType)
  base_type: BaseType;

  @ApiPropertyOptional({
    description: 'Regex pattern the value must match',
    example: '[A-Z]{3}',
    maxLength: 64,
  })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  pattern?: string;

  @ApiPropertyOptional({
    description: 'Minimum character length',
    example: 3,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  min_length?: number;

  @ApiPropertyOptional({
    description: 'Maximum character length',
    example: 35,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  max_length?: number;

  @ApiPropertyOptional({
    description: 'true = ISO standard global type, false = user-defined',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  is_system?: boolean;

  // TRS fields (optional — usually set by system/middleware)
  @ApiPropertyOptional({ example: 'user_001' })
  @IsOptional()
  @IsString()
  trs_created_by?: string;

  @ApiPropertyOptional({ example: 'proc_abc' })
  @IsOptional()
  @IsString()
  trs_process_id?: string;

  @ApiPropertyOptional({ example: 'profile_A' })
  @IsOptional()
  @IsString()
  trs_access_profile?: string;

  @ApiPropertyOptional({ example: 'ORG_GRP_01' })
  @IsOptional()
  @IsString()
  trs_org_grp_code?: string;

  @ApiPropertyOptional({ example: 'ORG_01' })
  @IsOptional()
  @IsString()
  trs_org_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_sub_org_grp_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_sub_org_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_role_grp_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_role_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_ps_grp_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_ps_code?: string;

  @ApiPropertyOptional({ default: '00000_00000' })
  @IsOptional()
  @IsString()
  trs_product_code?: string;

  @ApiPropertyOptional({ default: '00000' })
  @IsOptional()
  @IsString()
  trs_tenant_id?: string;

  @ApiPropertyOptional({ default: '00000' })
  @IsOptional()
  @IsString()
  trs_app_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_event_process_status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_event_status?: string;

  @ApiPropertyOptional({ maxLength: 32 })
  @IsOptional()
  @IsString()
  @MaxLength(32)
  trs_token_id?: string;
}
