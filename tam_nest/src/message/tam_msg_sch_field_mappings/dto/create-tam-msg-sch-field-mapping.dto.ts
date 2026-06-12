// dto/create-tam-msg-sch-field-mapping.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, MaxLength } from 'class-validator';

// export class CreateTamMsgSchFieldMappingDto {
//   @IsNumber()
//   field_id: number;

//   @IsOptional()
//   @IsString()
//   table_name?: string;

//   @IsOptional()
//   @IsString()
//   column_name?: string;

//   @IsOptional()
//   @IsString()
//   default_value?: string;

//   @IsOptional()
//   trs_created_date?: Date;
  
//   @ApiPropertyOptional()
//   @IsOptional()
//   trs_created_by?: string;

//   @ApiPropertyOptional({
//       type: `string`,
//       format: `date-time`,
//   })
//   @IsOptional()
//   trs_modified_date?: Date;

//   @ApiPropertyOptional()
//   @IsOptional()
//   trs_modified_by?: string;

//   @ApiPropertyOptional()
//   @IsOptional()
//   trs_process_id?: string;

//   @ApiPropertyOptional()
//   @IsOptional()
//   trs_access_profile?: string;

//   @ApiPropertyOptional()
//   @IsOptional()
//   trs_org_grp_code?: string;

//   @ApiPropertyOptional()
//   @IsOptional()
//   trs_org_code?: string;

//   @ApiPropertyOptional()
//   @IsOptional()
//   trs_role_grp_code?: string;

//   @ApiPropertyOptional()
//   @IsOptional()
//   trs_role_code?: string;

//   @ApiPropertyOptional()
//   @IsOptional()
//   trs_ps_grp_code?: string;

//   @ApiPropertyOptional()
//   @IsOptional()
//   trs_ps_code?: string;

//   @ApiPropertyOptional()
//   @IsOptional()
//   trs_sub_org_grp_code?: string;

//   @ApiPropertyOptional()
//   @IsOptional()
//   trs_sub_org_code?: string;

//   @ApiPropertyOptional()
//   @IsOptional()
//   trs_locked_by?:  string;

//   @ApiPropertyOptional({
//       type: `string`,
//       format: `date-time`,
//   })
//   @IsOptional()
//   trs_locked_time?:  Date;

//   @ApiProperty()
//   trs_tenant_id: string; 

//   @ApiProperty()
//   trs_app_code: string; 

//   @ApiProperty()
//   trs_product_code: string;   

//   @ApiPropertyOptional()
//   @IsOptional()
//   trs_event_process_status?: string; 

//   @ApiPropertyOptional()
//   @IsOptional()
//   trs_event_status?: string;
// }

export class CreateTamMsgSchFieldMappingDto {
  @ApiProperty()
  @IsNumber()
  msg_sch_field_id: number;

  @ApiProperty()
  @IsNumber()
  data_schema_id: number;

  @ApiProperty({
    example: 'INBOUND',
  })
  @IsString()
  @MaxLength(16)
  direction: string;

  @ApiProperty({
    example: 'TRN',
  })
  @IsString()
  @MaxLength(32)
  schema_code: string;

  @ApiProperty({
    example: 'product_basic.cr_building_no',
  })
  @IsString()
  @MaxLength(256)
  mapping: string;

  // AUDIT FIELDS

  @ApiPropertyOptional()
  @IsOptional()
  trs_created_date?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_created_by?: string;

  @ApiPropertyOptional({
    type: 'string',
    format: 'date-time',
  })
  @IsOptional()
  trs_modified_date?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_modified_by?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_process_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_access_profile?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_org_grp_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_org_code?: string;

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
  trs_locked_by?: string;

  @ApiPropertyOptional({
    type: 'string',
    format: 'date-time',
  })
  @IsOptional()
  trs_locked_time?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_event_process_status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_event_status?: string;

  @ApiPropertyOptional({
    example: '00000',
  })
  @IsOptional()
  @IsString()
  trs_tenant_id?: string;

  @ApiPropertyOptional({
    example: '00000',
  })
  @IsOptional()
  @IsString()
  trs_app_code?: string;

  @ApiPropertyOptional({
    example: '00000_00000',
  })
  @IsOptional()
  @IsString()
  trs_product_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trs_token_id?: string;
}