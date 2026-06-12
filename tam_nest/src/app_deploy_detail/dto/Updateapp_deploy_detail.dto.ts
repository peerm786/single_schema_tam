import { Prisma } from '@prisma/client';
import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';


export class  Updateapp_deploy_detailDto {
        @ApiProperty()
        client_code?: string;
        @ApiProperty()
        ag_code?: string;
        @ApiProperty()
        app_code?: string;
        @ApiProperty()
        webartifacts?: Prisma.InputJsonValue;
        @ApiProperty()
        mobileartifacts?: Prisma.InputJsonValue;
        @ApiProperty()
        apikeys?: Prisma.InputJsonValue;
        @ApiProperty()
        mobileonboarding?: Prisma.InputJsonValue;
        @ApiProperty()
        webonboarding?: Prisma.InputJsonValue;
        @ApiProperty()
        docs?: Prisma.InputJsonValue;
        @ApiProperty()
        setupappereancekey?: string;
        @ApiProperty()
        setupappereancekeytag?: string;
        @ApiProperty()
        tenantkey?: string;
        @ApiProperty()
        comments?: string;
        @ApiProperty()
        deploymentartifactkey?: string;
        @ApiProperty()
        app_info?: Prisma.InputJsonValue;
        @ApiProperty()
        log_type?: string;
        @ApiProperty()
        build_key?: string;
        @ApiProperty()
        ddl_changes?: string;
        @ApiProperty()
        tenant_code?: string;
        @ApiProperty()
        build_version?: string;
        @ApiProperty()
        deploymentartifactkeyvalue?: Prisma.InputJsonValue;
        @ApiProperty()
        setupkeyprefix?: Prisma.InputJsonValue;
        @ApiProperty()
        db_name?: string;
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

}

