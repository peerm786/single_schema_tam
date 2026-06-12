import { Prisma } from '@prisma/client';
import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum status_sch_scheduled_job{
  ACTIVE="ACTIVE",
  PAUSED="PAUSED",
  STOPPED="STOPPED",
}

export class  Updatesch_scheduled_jobDto {
        @ApiProperty()
        name?: string;
        @ApiProperty()
        scheduler_info?: Prisma.InputJsonValue;
        @ApiProperty()
        timezone?: string;
        @ApiProperty()
        job_data?: Prisma.InputJsonValue;
        @ApiProperty({enum:status_sch_scheduled_job})
        @IsEnum(status_sch_scheduled_job)
        status?: status_sch_scheduled_job;
        @ApiProperty()
        notification_info?: Prisma.InputJsonValue;
        @ApiProperty()
        job_config?: Prisma.InputJsonValue;
        @ApiProperty()
        retry_config?: Prisma.InputJsonValue;
        @ApiProperty({
            type: `integer`,
            format: `int32`,
        })
        timeout_ms?: number;
        @ApiProperty({
            type: `integer`,
            format: `int32`,
        })
        schjt_id: number;
        @ApiProperty({
            type: `string`,
            format: `date-time`,
        })
        trs_created_date?: Date;
        @ApiProperty()
        trs_created_by?: string;
        @ApiProperty({
            type: `string`,
            format: `date-time`,
        })
        trs_modified_date?: Date;
        @ApiProperty()
        trs_modified_by?: string;
        @ApiProperty()
        trs_status?: string;
        @ApiProperty()
        trs_next_status?: string;
        @ApiProperty()
        trs_process_id?: string;
        @ApiProperty()
        trs_access_profile?: string;
        @ApiProperty()
        trs_org_grp_code?: string;
        @ApiProperty()
        trs_org_code?: string;
        @ApiProperty()
        trs_role_grp_code?: string;
        @ApiProperty()
        trs_role_code?: string;
        @ApiProperty()
        trs_ps_grp_code?: string;
        @ApiProperty()
        trs_ps_code?: string;
        @ApiProperty()
        trs_sub_org_code?: string;
        @ApiProperty()
        trs_sub_org_grp_code?: string;
        @ApiProperty()
        trs_app_code?:  string;
        @ApiProperty()
        trs_locked_by?: string;
        @ApiProperty({
            type: `string`,
            format: `date-time`,
        })
        trs_locked_time?:  Date;

}

