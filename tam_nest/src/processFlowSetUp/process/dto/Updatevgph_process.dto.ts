import { Prisma } from '@prisma/client';
import { IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';


export class  Update_processDto {
        @ApiPropertyOptional()
        @IsOptional()
        category?: string;
        @ApiPropertyOptional()
        @IsOptional()
        code?: string;
        @ApiPropertyOptional()
        @IsOptional()
        description?: string;
        @ApiPropertyOptional()
        @IsOptional()
        type?: string;
        @ApiPropertyOptional()
        @IsOptional()
        mode?: string;
        @ApiPropertyOptional()
        @IsOptional()
        handler_code?: string;
        @ApiPropertyOptional()
        @IsOptional()
        routing_rule?: string;
        @ApiPropertyOptional()
        @IsOptional()
        decision_rule?: string;
        @ApiPropertyOptional()
        @IsOptional()
        override_rule?: string;
        @ApiPropertyOptional()
        @IsOptional()
        failure_process_code?: string;
        @ApiPropertyOptional()
        @IsOptional()
        suspicious_process_code?: string;
        @ApiPropertyOptional()
        @IsOptional()
        error_process_code?: string;
        @ApiPropertyOptional()
        @IsOptional()
        param?: Prisma.InputJsonValue;
        @ApiPropertyOptional()
        @IsOptional()
        version?: string;
        @ApiPropertyOptional()
        @IsOptional()
        need_duplicate_check?: string;
        @ApiPropertyOptional({
            type: `string`,
            format: `date-time`,
        })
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
        trs_sub_org_code?: string;
        @ApiPropertyOptional()
        @IsOptional()
        trs_sub_org_grp_code?: string;
        @ApiPropertyOptional()
        @IsOptional()
        trs_locked_by?: string;
        @ApiPropertyOptional({
            type: `string`,
            format: `date-time`,
        })
        @IsOptional()
        trs_locked_time?:  Date;
        @ApiPropertyOptional()
        @IsOptional()
        trs_tenant_id?: string;      
        @ApiPropertyOptional()
        @IsOptional()
        trs_app_code?: string;      
        @ApiPropertyOptional()
        @IsOptional()
        trs_product_code?: string;      
        @ApiPropertyOptional()
        @IsOptional()
        trs_event_process_status?: string;      
        @ApiPropertyOptional()
        @IsOptional()
        trs_event_status?: string;

}

