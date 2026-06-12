import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsOptional } from "class-validator";

export class TrsEntity{

   @Transform(({ value }) => value?.toISOString())
    @ApiProperty({ example: "datetime" })
    trs_created_date: Date;
    @ApiProperty({ example: "string" })
    trs_created_by: string;
    @Transform(({ value }) => value?.toISOString())
    @ApiProperty({ example: "datetime" })
    trs_modified_date: Date;
    @ApiProperty({ example: "string" })
    trs_modified_by: string;
    @ApiProperty({ example: "string" })
    trs_process_id: string;
    @ApiProperty({ example: "string" })
    trs_access_profile: string;
    @ApiProperty({ example: "string" })
    trs_org_grp_code: string;
    @ApiProperty({ example: "string" })
    trs_org_code: string;
    @ApiProperty({ example: "string" })
    trs_role_grp_code: string;
    @ApiProperty({ example: "string" })
    trs_role_code: string;
    @ApiProperty({ example: "string" })
    trs_ps_grp_code: string;
    @ApiProperty({ example: "string" })
    trs_ps_code: string;
    @ApiProperty({ example: "string" })
    trs_sub_org_code: string;
    @ApiProperty({ example: "string" })
    trs_sub_org_grp_code: string;
    @ApiProperty({ example: "string" })
    trs_app_code: string;
    @ApiProperty({ example: "string" })
    trs_locked_by: string;
    @Transform(({ value }) => value?.toISOString())
    @ApiProperty({ example: "datetime" })
    trs_locked_time: Date;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_event_process_status: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_event_status: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_product_code: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_tenant_id: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_token_id: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_next_process_code: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_next_process_status: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_next_status: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_prev_process_code: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_prev_process_status: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_prev_status: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_process_code: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_process_status: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_status: string;
}