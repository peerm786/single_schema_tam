import { sch_job_log, sch_job_thread_log, sch_scheduled_job } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { TrsEntity } from 'src/utility/trs.entity';


export enum status_sch_scheduled_job {
    ACTIVE = "ACTIVE",
    PAUSED = "PAUSED",
    STOPPED = "STOPPED",
}

// export class sch_scheduled_jobEntity implements sch_scheduled_job 
export class sch_scheduled_jobEntity extends TrsEntity implements sch_scheduled_job{
    @ApiProperty({ example: "number" })
    schsj_id!: bigint;
    @ApiProperty({ example: "string" })
    name!: string;
    @ApiProperty({ example: "any" })
    scheduler_info: any;
    @ApiProperty({ example: "string" })
    timezone!: string;
    @ApiProperty({ example: "any" })
    job_data: any;
    @ApiProperty({ enum: status_sch_scheduled_job, enumName: "status", type: "string" })
    status!: status_sch_scheduled_job;
    @ApiProperty({ example: "any" })
    notification_info: any;
    @ApiProperty({ example: "any" })
    job_config: any;
    @ApiProperty({ example: "any" })
    retry_config: any;
    @ApiProperty({ example: "number" })
    timeout_ms!: number;
    @ApiProperty({ example: "number" })
    schjt_id!: bigint;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_version!: string;
    // @Transform(({ value }) => value?.toISOString())
    // @ApiProperty({ example: "datetime" })
    // trs_created_date: Date;
    // @ApiProperty({ example: "string" })
    // trs_created_by: string;
    // @Transform(({ value }) => value?.toISOString())
    // @ApiProperty({ example: "datetime" })
    // trs_modified_date: Date;
    // @ApiProperty({ example: "string" })
    // trs_modified_by: string;
    // @ApiProperty({ example: "string" })
    // trs_status: string;
    // @ApiProperty({ example: "string" })
    // trs_next_status: string;
    // @ApiProperty({ example: "string" })
    // trs_process_id: string;
    // @ApiProperty({ example: "string" })
    // trs_access_profile: string;
    // @ApiProperty({ example: "string" })
    // trs_org_grp_code: string;
    // @ApiProperty({ example: "string" })
    // trs_org_code: string;
    // @ApiProperty({ example: "string" })
    // trs_role_grp_code: string;
    // @ApiProperty({ example: "string" })
    // trs_role_code: string;
    // @ApiProperty({ example: "string" })
    // trs_ps_grp_code: string;
    // @ApiProperty({ example: "string" })
    // trs_ps_code: string;
    // @ApiProperty({ example: "string" })
    // trs_sub_org_code: string;
    // @ApiProperty({ example: "string" })
    // trs_sub_org_grp_code: string;
    // @ApiProperty({ example: "string" })
    // trs_app_code: string;
    // @ApiProperty({ example: "string" })
    // trs_locked_by: string;
    // @Transform(({ value }) => value?.toISOString())
    // @ApiProperty({ example: "datetime" })
    // trs_locked_time: Date;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_event_process_status: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_event_status: string;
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
    // trs_prev_process_code: string;
    // @ApiPropertyOptional({ example: "string" })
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
}

export type { sch_scheduled_job };

export enum status_sch_job_log {
    ACTIVE = "ACTIVE",
    PAUSED = "PAUSED",
    STOPPED = "STOPPED",
}

// export class sch_job_logEntity implements sch_job_log 
export class sch_job_logEntity extends TrsEntity implements sch_job_log{
    @ApiProperty({ example: "number" })
    schsj_id!: bigint;
    @ApiProperty({ example: "number" })
    schjl_id!: bigint;
    @ApiProperty({ enum: status_sch_job_log, enumName: "status", type: "string" })
    status!: status_sch_job_log;
    @ApiProperty({ example: "string" })
    error_msg!: string;
    @Transform(({ value }) => value?.toISOString())
    @ApiProperty({ example: "datetime" })
    next_run_at!: Date;
    @Transform(({ value }) => value?.toISOString())
    @ApiProperty({ example: "datetime" })
    last_run_at!: Date;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_version!: string;
    // @Transform(({ value }) => value?.toISOString())
    // @ApiProperty({ example: "datetime" })
    // trs_created_date: Date;
    // @ApiProperty({ example: "string" })
    // trs_created_by: string;
    // @Transform(({ value }) => value?.toISOString())
    // @ApiProperty({ example: "datetime" })
    // trs_modified_date: Date;
    // @ApiProperty({ example: "string" })
    // trs_modified_by: string;
    // @ApiProperty({ example: "string" })
    // trs_status: string;
    // @ApiProperty({ example: "string" })
    // trs_next_status: string;
    // @ApiProperty({ example: "string" })
    // trs_process_id: string;
    // @ApiProperty({ example: "string" })
    // trs_access_profile: string;
    // @ApiProperty({ example: "string" })
    // trs_org_grp_code: string;
    // @ApiProperty({ example: "string" })
    // trs_org_code: string;
    // @ApiProperty({ example: "string" })
    // trs_role_grp_code: string;
    // @ApiProperty({ example: "string" })
    // trs_role_code: string;
    // @ApiProperty({ example: "string" })
    // trs_ps_grp_code: string;
    // @ApiProperty({ example: "string" })
    // trs_ps_code: string;
    // @ApiProperty({ example: "string" })
    // trs_sub_org_code: string;
    // @ApiProperty({ example: "string" })
    // trs_sub_org_grp_code: string;
    // @ApiProperty({ example: "string" })
    // trs_app_code: string;
    // @ApiProperty({ example: "string" })
    // trs_locked_by: string;
    // @Transform(({ value }) => value?.toISOString())
    // @ApiProperty({ example: "datetime" })
    // trs_locked_time: Date;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_event_process_status: string;
    // @ApiPropertyOptional({ example: "string" })
    // @IsOptional()
    // trs_event_status: string;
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
    // trs_prev_process_code: string;
    // @ApiPropertyOptional({ example: "string" })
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
}

export type { sch_job_log };


export enum status_sch_job_thread_log {
    PENDING = "PENDING",
    RUNNING = "RUNNING",
    COMPLETED = "COMPLETED",
    FAILED = "FAILED",
}

export class sch_job_thread_logEntity implements sch_job_thread_log {
    @ApiProperty({ example: "number" })
    schjtl_id!: bigint;
    @ApiProperty({ example: "string" })
    bullmq_job_id!: string;
    @ApiProperty({ enum: status_sch_job_thread_log, enumName: "status", type: "string" })
    status!: status_sch_job_thread_log;
    // @Transform(({ value }) => value?.toISOString())
    @ApiProperty({ example: "datetime" })
    started_at!: Date;
    // @Transform(({ value }) => value?.toISOString())
    @ApiProperty({ example: "datetime" })
    completed_at!: Date;
    @ApiProperty({ example: "number" })
    duration_ms!: number;
    @ApiProperty({ example: "number" })
    attempt_number!: number;
    @ApiProperty({ example: "any" })
    result: any;
    @ApiProperty({ example: "any" })
    error: any;
    @ApiProperty({ example: "string" })
    worker_id!: string;
    @ApiProperty({ example: "number" })
    schjl_id!: bigint;
    @Transform(({ value }) => value?.toISOString())
    @ApiProperty({ example: "datetime" })
    trs_created_date!: Date;
    @ApiProperty({ example: "string" })
    trs_created_by!: string;
    @Transform(({ value }) => value?.toISOString())
    @ApiProperty({ example: "datetime" })
    trs_modified_date!: Date;
    @ApiProperty({ example: "string" })
    trs_modified_by!: string;
    @ApiProperty({ example: "string" })
    trs_status!: string;
    @ApiProperty({ example: "string" })
    trs_next_status!: string;
    @ApiProperty({ example: "string" })
    trs_process_id!: string;
    @ApiProperty({ example: "string" })
    trs_access_profile!: string;
    @ApiProperty({ example: "string" })
    trs_org_grp_code!: string;
    @ApiProperty({ example: "string" })
    trs_org_code!: string;
    @ApiProperty({ example: "string" })
    trs_role_grp_code!: string;
    @ApiProperty({ example: "string" })
    trs_role_code!: string;
    @ApiProperty({ example: "string" })
    trs_ps_grp_code!: string;
    @ApiProperty({ example: "string" })
    trs_ps_code!: string;
    @ApiProperty({ example: "string" })
    trs_sub_org_code!: string;
    @ApiProperty({ example: "string" })
    trs_sub_org_grp_code!: string;
    @ApiProperty({ example: "string" })
    trs_app_code!: string;
    @ApiProperty({ example: "string" })
    trs_locked_by!: string;
    @Transform(({ value }) => value?.toISOString())
    @ApiProperty({ example: "datetime" })
    trs_locked_time!: Date;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_event_process_status!: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_event_status!: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_product_code!: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_tenant_id!: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_token_id!: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_next_process_code!: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_next_process_status!: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_prev_process_code!: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_prev_process_status!: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_prev_status!: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_process_code!: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_process_status!: string;
    @ApiPropertyOptional({ example: "string" })
    @IsOptional()
    trs_version!: string;
}

export type { sch_job_thread_log };