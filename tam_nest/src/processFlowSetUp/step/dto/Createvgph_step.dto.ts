import { Prisma } from '@prisma/client';
import { IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';


export class  Create_stepDto {
        @ApiProperty()
        flow_code: string;
        @ApiProperty()
        code: string;
        @ApiProperty({
            type: `number`,
            format: `float`,
        })
        sequence: number;
        @ApiProperty()
        description: string;
        @ApiPropertyOptional()
        @IsOptional()
        source_process_code?: string;
        @ApiProperty()
        result: string;
        @ApiPropertyOptional()
        @IsOptional()
        destination_process_code?: string;
        @ApiPropertyOptional()
        @IsOptional()
        need_process_log?: string;
        @ApiPropertyOptional()
        @IsOptional()
        need_exception_log?: string;
        @ApiPropertyOptional()
        @IsOptional()
        is_final_step?: string;
        @ApiPropertyOptional()
        @IsOptional()
        param?: Prisma.InputJsonValue;
        @ApiPropertyOptional()
        @IsOptional()
        version?: string;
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
        trs_tenant_id: string; 

        @ApiProperty()
        trs_app_code: string; 

        @ApiProperty()
        trs_product_code: string;   

        @ApiPropertyOptional()
        @IsOptional()
        trs_event_process_status?: string; 

        @ApiPropertyOptional()
        @IsOptional()
        trs_event_status?: string;


        
}

