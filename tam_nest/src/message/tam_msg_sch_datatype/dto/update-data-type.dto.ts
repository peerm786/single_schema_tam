// src/data-type/dto/update-data-type.dto.ts

import { PartialType } from '@nestjs/swagger';
import { CreateDataTypeDto } from './create-data-type.dto';
import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateDataTypeDto extends PartialType(CreateDataTypeDto) {
  @ApiPropertyOptional({ example: 'user_002' })
  @IsOptional()
  @IsString()
  trs_modified_by?: string;
}
