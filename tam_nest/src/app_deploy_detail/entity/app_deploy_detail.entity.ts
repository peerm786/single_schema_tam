import { app_deploy_detail } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { TrsEntity } from 'src/utility/trs.entity';

// loy_id' export class app_deploy_detailEntity implements app_deploy_detail {
export class app_deploy_detailEntity extends TrsEntity implements app_deploy_detail{
    @ApiProperty({ example: "number" })
    deploy_id!: bigint;
    @ApiProperty({ example: "string" })
    client_code!: string;
    @ApiProperty({ example: "string" })
    ag_code!: string;
    @ApiProperty({ example: "string" })
    app_code!: string;
    @ApiProperty({ example: "any" })
    webartifacts: any;
    @ApiProperty({ example: "any" })
    mobileartifacts: any;
    @ApiProperty({ example: "any" })
    apikeys: any;
    @ApiProperty({ example: "any" })
    mobileonboarding: any;
    @ApiProperty({ example: "any" })
    webonboarding: any;
    @ApiProperty({ example: "any" })
    docs: any;
    @ApiProperty({ example: "string" })
    setupappereancekey!: string;
    @ApiProperty({ example: "string" })
    setupappereancekeytag!: string;
    @ApiProperty({ example: "string" })
    tenantkey!: string;
    @ApiProperty({ example: "string" })
    comments!: string;
    @ApiProperty({ example: "string" })
    deploymentartifactkey!: string;
    @ApiProperty({ example: "any" })
    app_info: any;
    @ApiProperty({ example: "string" })
    log_type!: string;
    @ApiProperty({ example: "string" })
    build_key!: string;
    @ApiProperty({ example: "string" })
    ddl_changes!: string;
    @ApiProperty({ example: "string" })
    tenant_code!: string;
    @ApiProperty({ example: "string" })
    build_version!: string;
    @ApiProperty({ example: "any" })
    deploymentartifactkeyvalue: any;
    @ApiProperty({ example: "any" })
    setupkeyprefix: any;
    @ApiProperty({ example: "string" })
    db_name!: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_version!: string;
    // @Transform(({ value }) => value?.toISOString())
    // @ApiProperty({ example: "datetime" })
    // trs_created_date: Date;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_created_by: string;
    // @Transform(({ value }) => value?.toISOString())
    // @ApiProperty({ example: "datetime" })
    // trs_modified_date: Date;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_modified_by: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_process_id: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_access_profile: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_org_grp_code: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_org_code: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_role_grp_code: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_role_code: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_ps_grp_code: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_ps_code: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_sub_org_code: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_sub_org_grp_code: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_app_code: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_event_process_status: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_event_status: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_locked_by: string;
    // @Transform(({ value }) => value?.toISOString())
    // @ApiProperty({ example: "datetime" })
    // trs_locked_time: Date;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_product_code: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_tenant_id: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_token_id: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_next_process_code: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_next_process_status: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_next_status: string;@ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_prev_process_code: string;@ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_prev_process_status: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_prev_status: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_process_code: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_process_status: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_status: string;

}
