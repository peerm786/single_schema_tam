import { ApiProperty } from "@nestjs/swagger";
import { IsEnum } from "class-validator";

export enum job_type_sch_job_template{
  HTTP="HTTP",
  GRPC="GRPC",
  EVENT="EVENT",
}

export class  Createsch_job_templateDto {

    @ApiProperty()
    name: string;
    @ApiProperty()
    description?: string;
    @ApiProperty({enum:job_type_sch_job_template})
    @IsEnum(job_type_sch_job_template)
    job_type: job_type_sch_job_template;
    @ApiProperty()
    is_active?: boolean;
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
    trs_sub_org_grp_code?: string;
    @ApiProperty()
    trs_sub_org_code?: string;
    @ApiProperty()
    trs_app_code?:  string;
    @ApiProperty()
    trs_locked_by?:  string;
    @ApiProperty({
        type: `string`,
        format: `date-time`,
    })
    trs_locked_time?:  Date;
        
}