// processors/job-executor.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { TenantPrismaService } from 'prisma/prisma.service';
import { status_sch_job_log, status_sch_job_thread_log } from '../dto/Createsch_scheduled_job.dto';
import { HttpHandler } from './http.handler';
import { GrpcHandler } from './grpc.handler';
import { EventHandler } from './event.handler';
import { SchedulerTemplateService } from 'src/scheduler/sch_job_template/sch_job_template.service';

@Injectable() // ✅ Singleton — no REQUEST scope, no circular dep
export class JobExecutorService {
  private readonly logger = new Logger(JobExecutorService.name);

  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly httpHandler: HttpHandler,
    private readonly grpcHandler: GrpcHandler,
    private readonly eventHandler: EventHandler,
    private readonly schTemplateService: SchedulerTemplateService,
  ) {}

  // ✅ Schema comes from job.data — no HTTP request needed
  getClient(schema: string) {
    return this.tenantPrismaService.getClient(schema);
  }

  async executeJob(jobData: {
    schjt_id: any;
    schsj_id: any;
    schjl_id: any;
    token: string;
    schema: string;
    data: any;
  }) {
    const { schema, token, schjl_id } = jobData;
    const client = this.getClient(schema);
    const startTime = Date.now();
    let execution: any;

    try {
      // Fetch template
      const JobTemplate = await this.schTemplateService.getJobTemplateById(
        token,
        jobData.schjt_id,
      );
      const templates = Array.isArray(JobTemplate.data)
        ? JobTemplate.data
        : [JobTemplate.data];

      // Fetch scheduled job directly — no circular dep
      const scheduledJob = await client.sch_scheduled_job.findUnique({
        where: { schsj_id: BigInt(jobData.schsj_id) },
        include: { sch_job_template: true },
      });

      if (!scheduledJob) {
        throw new Error(`Scheduled job ${jobData.schsj_id} not found`);
      }

      const schedulerInfo = scheduledJob.scheduler_info as any;
      const now = new Date();

      // Window/date range checks
      let isWithinWindow = true;
      if (schedulerInfo.run_category !== 'OnDemand') {
        const inRange = this.isWithinDateRange(
          now,
          schedulerInfo.job_start_date,
          schedulerInfo.job_end_date,
          schedulerInfo.time_zone,
        );
        if (!inRange) throw new Error('Job is not within date range');

        if (
          schedulerInfo.run_category === 'Multiple' &&
          schedulerInfo.window_time?.length > 0
        ) {
          isWithinWindow = this.isWithinWindow(
            now,
            schedulerInfo.window_time,
            schedulerInfo.time_zone,
          );
        }
      }

      if (!isWithinWindow) {
        this.logger.log(`Job ${jobData.schsj_id} skipped — outside window`);
        return null;
      }

      // Create thread log
      execution = await client.sch_job_thread_log.create({
        data: {
          bullmq_job_id: 'pending',
          status: status_sch_job_thread_log.RUNNING,
          started_at: new Date(),
          attempt_number: 1,
          schjl_id: BigInt(schjl_id),
        },
      });

      // Execute by job type
      let result: any;
      for (const template of templates) {
        const jobType = template?.job_type || 'HTTP';
        switch (jobType) {
          case 'HTTP':
            result = await this.httpHandler.execute(scheduledJob, jobData);
            break;
          case 'GRPC':
            result = await this.grpcHandler.execute(scheduledJob, jobData);
            break;
          case 'EVENT':
            result = await this.eventHandler.execute(scheduledJob, jobData);
            break;
          default:
            throw new Error(`Unknown job type: ${jobType}`);
        }
      }

      const duration = Date.now() - startTime;

      // Mark thread log COMPLETED
      await client.sch_job_thread_log.update({
        where: { schjtl_id: execution.schjtl_id },
        data: {
          status: status_sch_job_thread_log.COMPLETED,
          duration_ms: duration,
          result: result,
        },
      });

      this.logger.log(
        `Job ${scheduledJob.name} completed in ${duration}ms`,
      );
      return result;

    } catch (error: any) {
      const duration = Date.now() - startTime;

      if (execution?.schjtl_id) {
        await this.getClient(schema).sch_job_thread_log.update({
          where: { schjtl_id: execution.schjtl_id },
          data: {
            status: status_sch_job_thread_log.FAILED,
            duration_ms: duration,
            error: { message: error.message, stack: error.stack },
          },
        });
      }

      // Mark job log STOPPED
      await this.getClient(schema).sch_job_log.update({
        where: { schjl_id: BigInt(schjl_id) },
        data: {
          status: status_sch_job_log.STOPPED,
          error_msg: JSON.stringify({
            message: error.message,
            stack: error.stack,
          }),
        },
      });

      throw error;
    }
  }

  // Helpers (moved from JobProcessor — no deps needed)
  isWithinDateRange(now: Date, start: string, end: string, tz: string): boolean {
    const current = new Date(now.toLocaleString('en-US', { timeZone: tz }));
    return current >= new Date(start) && current <= new Date(end);
  }

  isWithinWindow(
    now: Date,
    windows: { start: string; end: string }[],
    tz: string,
  ): boolean {
    if (!windows?.length) return true;
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const currentTime = formatter.format(now);
    return windows.some(({ start, end }) =>
      start <= end
        ? currentTime >= start && currentTime <= end
        : currentTime >= start || currentTime <= end,
    );
  }
}