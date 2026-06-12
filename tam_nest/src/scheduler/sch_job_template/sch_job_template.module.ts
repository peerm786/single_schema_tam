import { Module } from '@nestjs/common';
import { SchedulerTemplateController } from './sch_job_template.controller';
import { SchedulerTemplateService } from './sch_job_template.service';
import { JwtService } from '@nestjs/jwt';
// import { PrismaService } from 'src/prisma/prisma.service';
import { CdcApprovalAccessCheckService } from 'src/cdcApprovalAccessCheck';
import { UsersService } from 'src/tam_user_management/usersTable/users.service';
import { PrismaModule } from 'prisma/prisma.module';
import { TenantContextService } from 'prisma/tenant-context.service';
import { AppAgDetailsService } from 'src/app-ag-details/app-ag-details.service';

@Module({
  imports: [PrismaModule],
  controllers: [SchedulerTemplateController],
  providers: [SchedulerTemplateService, JwtService, UsersService, CdcApprovalAccessCheckService, TenantContextService, AppAgDetailsService],
})
export class SchedulerTemplateModule { }