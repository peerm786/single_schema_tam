import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateTamMessageSchemaRegistryDto {
  @IsString()
  short_name!: string;

  @IsString()
  full_name!: string;

  @IsString()
  schema_definition!: string;

   @IsOptional()
          trs_created_date?: Date;
  
          @ApiPropertyOptional()
          @IsOptional()
          trs_created_by?: string;
  
          @ApiPropertyOptional({
              type: `string`,
              format: `date-time`,
          })
          @IsOptional()
          trs_modified_date?: Date;
  
          @ApiPropertyOptional()
          @IsOptional()
          trs_modified_by?: string;
  
          @ApiPropertyOptional()
          @IsOptional()
          trs_process_id?: string;
  
          @ApiPropertyOptional()
          @IsOptional()
          trs_access_profile?: string;
  
          @ApiPropertyOptional()
          @IsOptional()
          trs_org_grp_code?: string;
  
          @ApiPropertyOptional()
          @IsOptional()
          trs_org_code?: string;
  
          @ApiPropertyOptional()
          @IsOptional()
          trs_role_grp_code?: string;
  
          @ApiPropertyOptional()
          @IsOptional()
          trs_role_code?: string;
  
          @ApiPropertyOptional()
          @IsOptional()
          trs_ps_grp_code?: string;
  
          @ApiPropertyOptional()
          @IsOptional()
          trs_ps_code?: string;
  
          @ApiPropertyOptional()
          @IsOptional()
          trs_sub_org_grp_code?: string;
  
          @ApiPropertyOptional()
          @IsOptional()
          trs_sub_org_code?: string;
  
          @ApiPropertyOptional()
          @IsOptional()
          trs_locked_by?:  string;
  
          @ApiPropertyOptional({
              type: `string`,
              format: `date-time`,
          })
          @IsOptional()
          trs_locked_time?:  Date;
  
          @ApiProperty()
          trs_tenant_id!: string; 
  
          @ApiProperty()
          trs_app_code!: string; 
  
          @ApiProperty()
          trs_product_code!: string;   
  
          @ApiPropertyOptional()
          @IsOptional()
          trs_event_process_status?: string; 
  
          @ApiPropertyOptional()
          @IsOptional()
          trs_event_status?: string;
}