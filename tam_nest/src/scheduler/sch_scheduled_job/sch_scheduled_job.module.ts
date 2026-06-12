import { Module } from '@nestjs/common';
import { SchedulerJobController } from './sch_scheduled_job.controller';
import { SchedulerJobService } from './sch_scheduled_job.service';
import { JobProcessor } from './processors/job.processor';
import { HttpHandler } from './processors/http.handler';
import { GrpcHandler } from './processors/grpc.handler';
import { EventHandler } from './processors/event.handler';
import { JwtService } from '@nestjs/jwt';
import { CdcApprovalAccessCheckService } from 'src/cdcApprovalAccessCheck';
import { UsersService } from 'src/tam_user_management/usersTable/users.service';
import { SchedulerTemplateService } from '../sch_job_template/sch_job_template.service';
import { JobExecutorService } from './processors/job_executor.service';
import { AppAgDetailsService } from 'src/app-ag-details/app-ag-details.service';

@Module({
  controllers: [SchedulerJobController],
  providers: [
    SchedulerJobService,
    JobProcessor,
    JobExecutorService,
    HttpHandler,
    GrpcHandler,
    EventHandler,
    SchedulerTemplateService,
    JwtService,
    UsersService,
    CdcApprovalAccessCheckService,
    AppAgDetailsService,
  ],
})
export class SchedulerJobModule { }
