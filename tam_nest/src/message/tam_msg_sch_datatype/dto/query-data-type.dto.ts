// src/data-type/dto/query-data-type.dto.ts

import { IsOptional, IsString, IsEnum, IsBoolean, IsInt, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { BaseType } from './create-data-type.dto';

export class QueryDataTypeDto {
  @ApiPropertyOptional({ description: 'Filter by name (partial match)', example: 'Max' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ enum: BaseType })
  @IsOptional()
  @IsEnum(BaseType)
  base_type?: BaseType;

  @ApiPropertyOptional({ description: 'Filter system vs custom types' })
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  is_system?: boolean;

  @ApiPropertyOptional({ description: 'Torus App Code', example: '00000' })
  @IsOptional()
  @IsString()
  app?: string;

  @ApiPropertyOptional({ description: 'Torus Product Code', example: '00000 00000' })
  @IsOptional()
  @IsString()
  product?: string;

  @ApiPropertyOptional({ description: 'Tenant ID filter', example: '00000' })
  @IsOptional()
  @IsString()
  trs_tenant_id?: string;

  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()s
  @Type(() => Number) 
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 20;
}