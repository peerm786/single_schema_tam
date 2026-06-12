import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsOptional, IsString, Min } from "class-validator";

export class QueryMsgSchemaRegistryDto {
  @ApiPropertyOptional({ description: 'Filter by short name (partial match)', example: 'UserCreated' })
  @IsOptional()
  @IsString()
  short_name?: string;

  @ApiPropertyOptional({ description: 'Filter by full name (partial match)', example: 'com.torus.events.UserCreated' })
  @IsOptional()
  @IsString()
  full_name?: string;
  
  @ApiPropertyOptional({ description: 'Filter by Torus App Code', example: 'APP001' })
  @IsString()
  app!: string;

  @ApiPropertyOptional({ description: 'Filter by Torus Product Code', example: 'PROD001' })
  @IsOptional()
  @IsString()
  product?: string;

  @ApiPropertyOptional({ description: 'Filter by Tenant ID', example: 'tenant_123' })
  @IsOptional()
  @IsString()
  trs_tenant_id?: string;

  @ApiPropertyOptional({ description: 'Page number for pagination', default: 1, minimum: 1, example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Number of records per page', default: 20, minimum: 1, example: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 20;
}