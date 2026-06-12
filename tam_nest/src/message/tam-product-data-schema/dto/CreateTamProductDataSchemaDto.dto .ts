import { IsJSON, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateTamProductDataSchemaDto {
  @IsString()
  @MaxLength(32)
  schema_code: string;

  @IsString()
  @MaxLength(64)
  schema_name: string;

  schema_json: any;

  @IsString()
  @MaxLength(256)
  schema_condition: string;

  @IsOptional()
  @IsString()
  trs_created_by?: string;

  @IsOptional()
  @IsString()
  trs_app_code?: string;

  @IsOptional()
  @IsString()
  trs_product_code?: string;

  @IsOptional()
  @IsString()
  trs_tenant_id?: string;

  @IsOptional()
  @IsString()
  trs_token_id?: string;
}