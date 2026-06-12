import {
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  OnModuleInit,
  Scope,
} from '@nestjs/common';
// import { PrismaService } from 'src/prisma.service';
import {
  Createsch_job_logDto,
  Createsch_job_thread_logDto,
  Createsch_scheduled_jobDto,
  status_sch_job_log,
  status_sch_job_thread_log,
  status_sch_scheduled_job,
} from './dto/Createsch_scheduled_job.dto';
import {
  BadRequestException,
  ConflictException,
  CustomException,
  NotFoundException,
  UnauthorizedException,
} from 'src/customException';
import {
  sch_job_logEntity,
  sch_job_thread_logEntity,
  sch_scheduled_jobEntity,
} from './entity/sch_scheduled_job.entity';
import { Prisma } from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import { Queue, QueueOptions } from 'bullmq';
import { JobProcessor } from './processors/job.processor';
import axios, { AxiosRequestConfig } from 'axios';
import {
  serializeRawResult,
  TABLE_ID_MAP,
  TableName,
  TABLES,
} from 'src/utility/utility';
import { JwtService } from '@nestjs/jwt';
import { CdcApprovalAccessCheckService } from 'src/cdcApprovalAccessCheck';
import { UsersService } from 'src/tam_user_management/usersTable/users.service';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';

@Injectable({ scope : Scope.REQUEST})
export class SchedulerJobService{
  private readonly logger = new Logger(SchedulerJobService.name);
  private queues: Map<string, Queue> = new Map();
  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
    private readonly processor: JobProcessor,
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
    private readonly cdcApprovalCheckService: CdcApprovalAccessCheckService,
  ) {}

  getPrismaClient() {
    return this.tenantPrismaService.getClient(
      this.tenantContextService.getSchema(),
    );
  }

  async createScheduledJob(
    token: string,
    data: Createsch_scheduled_jobDto,
    tableName: any,
  ) {
    try {
      if (!token) {
        throw new UnauthorizedException('Token missing');
      }

      const schemaName = this.tenantContextService.getSchema();
      const cdcTableConfigEntry =
        await this.getPrismaClient().cdcTableConfig.findUnique({
          where: {
            table_name: 'tam_sch_scheduled_job',
          },
        });
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
      // const isCdcTable = TABLES.includes(tableName);
      const idColumn = TABLE_ID_MAP[tableName]; //|| "id";

      const decoded = await this.jwtService.decode(token);
      const username = decoded.loginId;

      // ✅ Validate enum (extra safety)
      if (!Object.values(status_sch_scheduled_job).includes(data.status)) {
        throw new BadRequestException('Invalid job status');
      }

      const serializeData = (obj: any) =>
        JSON.parse(
          JSON.stringify(obj, (_, v) =>
            typeof v === 'bigint' ? v.toString() : v,
          ),
        );

      if (isCdcTable) {
        // ✅ Permission check
        const role = await this.usersService.getUserAccess(token);
        const access = this.cdcApprovalCheckService.getAccessType(
          role,
          'schedular',
          tableName,
        );
        if (!access?.isMaker) {
          throw new CustomException('Only MAKER can perform this action', 403);
        }

        // ✅ request_change function call — INSERT
        const result = await this.getPrismaClient().$queryRaw<any>`
              SELECT ${Prisma.raw(schemaName)}.request_change(
                p_table_name       := 'tam_sch_scheduled_job',
                p_operation_type   := ${'INSERT'},
                p_record_id        := ${null},
                p_record_id_column := ${Prisma.raw(`'${idColumn}'`)},
                p_changes          := ${JSON.stringify(serializeData(data))}::JSONB,
                p_maker_id         := ${username},
                p_maker_remarks    := ${null},
                p_schema           := ${schemaName}
              )
            `;

        return {
          success: true,
          message: 'Sent for approval',
          recordId: result?.[0]?.request_change ?? null,
        };
      }

      // ✅ Check template exists
      const template = await this.getPrismaClient().sch_job_template.findUnique(
        {
           where: { schjt_id: BigInt(data.schjt_id) }
        },
      );

      if (!template) {
        throw new NotFoundException('Template not found');
      }
      
      const job = await this.getPrismaClient().sch_scheduled_job.create({
        data: {
          ...data,
          trs_created_by: data.trs_created_by ?? 'system',
          // trs_status: data.trs_status ?? "CREATED"
        },
      });

      return {
        success: true,
        message: 'Scheduled job created successfully',
        data: job as sch_scheduled_jobEntity,
      };
    } catch (error: any) {
      if (error instanceof CustomException) throw error;

      // 🔥 Prisma errors
      if (error.code === 'P2002') {
        throw new ConflictException('Duplicate job');
      }

      if (error.code === 'P2003') {
        throw new BadRequestException('Invalid template reference');
      }

      throw new CustomException(
        error.message || 'Job creation failed',
        500,
        // HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async getAllScheduledJobs(
    token: string,
    tableName : TableName,
    search?: string,
    page: number = 1,
    limit: number = 10,
    app?: string,
    product?: string,
  ) {

    
    // if (tableName) {
      return this.findScheduledJobsWithCdcFilter(
        token,
        tableName,
        search,
        page,
        limit,
        app,
        product,
      );
    // }
    // return this.findScheduledJobsStandard(
    //   token,
    //   search,
    //   page,
    //   limit,
    //   app,
    //   product,
    // );
  }

  //Normal method
  async findScheduledJobsStandard(
    token: string,
    search?: string,
    page: number = 1,
    limit: number = 10,
    app?: string,
    product?: string,
  ) {
    try {
      if (!token) {
        throw new CustomException('Unauthorized', 401);
      }

      page = Number(page) || 1;
      limit = Number(limit) || 10;

      const skip = (page - 1) * limit;

      const schemaName = this.tenantContextService.getSchema(); //process.env.POSTGRES_SCHEMANAME!;

      /* ---------------- SEARCH CONDITION ---------------- */

      const searchCondition = search
        ? Prisma.sql`
        AND (
          CAST(o.job_name AS TEXT) ILIKE ${'%' + search + '%'}
          OR CAST(o.status AS TEXT) ILIKE ${'%' + search + '%'}
          OR CAST(t.name AS TEXT) ILIKE ${'%' + search + '%'}
        )
      `
        : Prisma.empty;

      /* ---------------- APP FILTER ---------------- */

      const appCondition = app
        ? Prisma.sql`AND o.trs_app_code = ${app}`
        : Prisma.empty;

      /* ---------------- PRODUCT FILTER ---------------- */

      const productCondition = product
        ? Prisma.sql`AND o.trs_product_code = ${product}`
        : Prisma.empty;

      /* ---------------- DATA QUERY ---------------- */

      const data = await this.getPrismaClient().$queryRaw<any[]>(
        Prisma.sql`
    SELECT
      o.*,

      json_build_object(
        'schjt_id', t.schjt_id,
        'name', t.name
      ) AS tam_sch_job_template,

      (
        SELECT json_agg(
          json_build_object(
            'schjl_id', l.schjl_id,
            'status', l.status,
            'thread_logs',
            (
              SELECT json_agg(
                json_build_object(
                  'status', tl.status
                )
              )
              FROM ${Prisma.raw(`"${schemaName}"."tam_sch_job_thread_log"`)} tl
              WHERE tl.schjl_id = l.schjl_id
            )
          )
          ORDER BY l.schjl_id DESC
        )
        FROM ${Prisma.raw(`"${schemaName}"."tam_sch_job_log"`)} l
        WHERE l.schsj_id = o.schsj_id
      ) AS sch_job_log

    FROM ${Prisma.raw(`"${schemaName}"."tam_sch_scheduled_job"`)} o

    LEFT JOIN ${Prisma.raw(`"${schemaName}"."tam_sch_job_template"`)} t
      ON t.schjt_id = o.schjt_id

    WHERE 1=1
    ${searchCondition}
    ${appCondition}
    ${productCondition}

    ORDER BY o.schsj_id DESC
    LIMIT ${limit}
    OFFSET ${skip}
  `,
      );

      /* ---------------- COUNT QUERY ---------------- */

      const countResult = await this.getPrismaClient().$queryRaw<any[]>(
        Prisma.sql`
    SELECT COUNT(*) AS total
    FROM ${Prisma.raw(`"${schemaName}"."tam_sch_scheduled_job"`)} o
    LEFT JOIN ${Prisma.raw(`"${schemaName}"."tam_sch_job_template"`)} t
      ON t.schjt_id = o.schjt_id
    WHERE 1=1
    ${searchCondition}
    ${appCondition}
    ${productCondition}
  `,
      );

      const totalCount = Number(countResult[0]?.total || 0);

      /* ---------------- RESPONSE ---------------- */

      return {
        success: true,
        message: 'Scheduled jobs fetched successfully',
        data: serializeRawResult(data),
        count: totalCount,
        totalPages: Math.ceil(totalCount / limit),
        page,
        limit,
      };
    } catch (error: any) {
      console.error('GET SCHEDULED JOB ERROR:', error);

      throw new CustomException(
        error.message || 'Fetch scheduled jobs failed',
        500,
      );
    }
  }

  //CDC Method
  async findScheduledJobsWithCdcFilter(
    token: string,
    tableName: TableName,
    search?: string,
    page: number = 1,
    limit: number = 10,
    app?: string,
    product?: string,
  ) {
    if (!token) throw new CustomException('Unauthorized', 401);
    
    try {
      page = Number(page) || 1;
      limit = Number(limit) || 10;
      const skip = (page - 1) * limit;
      const schemaName = this.tenantContextService.getSchema(); //process.env.POSTGRES_SCHEMANAME!;
      
      const cdcTableConfigEntry = await this.getPrismaClient().cdcTableConfig.findUnique({
          where: {
            table_name: 'tam_sch_scheduled_job',
          },
        });

      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;
      if(isCdcTable){
        const idColumn = TABLE_ID_MAP[tableName]; // ?? "schsj_id";

      const searchCondition = search
        ? Prisma.sql`AND (
            CAST(o.job_name AS TEXT) ILIKE ${'%' + search + '%'}
            OR CAST(o.status  AS TEXT) ILIKE ${'%' + search + '%'}
            OR CAST(t.name    AS TEXT) ILIKE ${'%' + search + '%'}
          )`
        : Prisma.empty;

      const appCondition = app
        ? Prisma.sql`AND o.trs_app_code = ${app}`
        : Prisma.empty;

      const productCondition = product
        ? Prisma.sql`AND o.trs_product_code = ${product}`
        : Prisma.empty;

      const scheduledJobTable = Prisma.raw(
        `"${schemaName}"."tam_sch_scheduled_job"`,
      );
      const jobTemplateTable = Prisma.raw(
        `"${schemaName}"."tam_sch_job_template"`,
      );
      const jobLogTable = Prisma.raw(`"${schemaName}"."tam_sch_job_log"`);
      const jobThreadLogTable = Prisma.raw(
        `"${schemaName}"."tam_sch_job_thread_log"`,
      );
      const cdcApprovalTable = Prisma.raw(
        `"${schemaName}"."tam_cdc_approval_process"`,
      );
      const idCol = Prisma.raw(idColumn);

      const data = await this.getPrismaClient().$queryRaw<any[]>(Prisma.sql`
        SELECT
          o.*,
          json_build_object(
            'schjt_id', t.schjt_id,
            'name',     t.name
          ) AS tam_sch_job_template,
          (
            SELECT json_agg(
              json_build_object(
                'schjl_id', l.schjl_id,
                'status',   l.status,
                'thread_logs', (
                  SELECT json_agg(json_build_object('status', tl.status))
                  FROM ${jobThreadLogTable} tl
                  WHERE tl.schjl_id = l.schjl_id
                )
              )
              ORDER BY l.schjl_id DESC
            )
            FROM ${jobLogTable} l
            WHERE l.schsj_id = o.schsj_id
          ) AS sch_job_log
        FROM ${scheduledJobTable} o
        LEFT JOIN ${jobTemplateTable} t ON t.schjt_id = o.schjt_id
        WHERE NOT EXISTS (
          SELECT 1
          FROM ${cdcApprovalTable} a
          WHERE a.parent_table      = ${tableName}
            AND a.parent_record_id::int = o.${idCol}
            AND a.operation_type    = 'UPDATE'
            AND a.status            = 'CREATED'
        )
          ${searchCondition}
          ${appCondition}
          ${productCondition}
        ORDER BY o.schsj_id DESC
        LIMIT  ${limit}
        OFFSET ${skip}
      `);

      const countResult = await this.getPrismaClient().$queryRaw<
        any[]
      >(Prisma.sql`
        SELECT COUNT(*) AS total
        FROM ${scheduledJobTable} o
        LEFT JOIN ${jobTemplateTable} t ON t.schjt_id = o.schjt_id
        WHERE NOT EXISTS (
          SELECT 1
          FROM ${cdcApprovalTable} a
          WHERE a.parent_table         = ${tableName}
            AND a.parent_record_id::int = o.${idCol}
            AND a.operation_type        = 'UPDATE'
            AND a.status                = 'CREATED'
        )
          ${searchCondition}
          ${appCondition}
          ${productCondition}
      `);

      const totalCount = Number(countResult[0]?.total ?? 0);

      return {
        success: true,
        message: 'Scheduled jobs fetched successfully',
        data: serializeRawResult(data),
        count: totalCount,
        totalPages: Math.ceil(totalCount / limit),
        page,
        limit,
      };
      }
      else{
        return this.findScheduledJobsStandard(
        token,
        search,
        page,
        limit,
        app,
        product,
      );
      }

      
    } catch (error: any) {
      console.error('GET SCHEDULED JOB ERROR:', error);
      throw new CustomException(
        error.message || 'Fetch scheduled jobs failed',
        500,
      );
    }
  }

  async startJob(scheduledJobId: number) {
    try {
      const job = await this.getPrismaClient().sch_scheduled_job.findUnique({
        where: { schsj_id: scheduledJobId },
      });

      if (!job) {
        throw new NotFoundException('Scheduled job not found');
      }

      const activeLog = await this.getPrismaClient().sch_job_log.findFirst({
        where: {
          schsj_id: scheduledJobId,
          status: status_sch_job_log.ACTIVE,
        },
      });

      if (activeLog) {
        throw new ConflictException('Job already running');
      }

      // ✅ Create Job Log using DTO style
      const jobLogData: Createsch_job_logDto = {
        status: status_sch_job_log.ACTIVE,
        last_run_at: new Date(),
        trs_created_by: 'system',
      };

      const jobLog = await this.getPrismaClient().sch_job_log.create({
        data: {
          ...jobLogData,
          schsj_id: scheduledJobId,
        },
      });

      // ✅ Create Thread Log using DTO
      const threadLogData: Createsch_job_thread_logDto = {
        bullmq_job_id: `job-${Date.now()}`,
        status: status_sch_job_thread_log.RUNNING,
        started_at: new Date(),
        attempt_number: 1,
        schjl_id: jobLog.schjl_id,
      };

      const threadLog = await this.getPrismaClient().sch_job_thread_log.create({
        data: threadLogData,
      });

      return {
        success: true,
        message: 'Job started successfully',
        data: {
          jobLog: jobLog as sch_job_logEntity,
          threadLog: threadLog as sch_job_thread_logEntity,
        },
      };
    } catch (error: any) {
      if (error instanceof CustomException) throw error;

      throw new CustomException(error.message || 'Start job failed', 500);
    }
  }

  async stopJob(scheduledJobId: number) {
    try {
      const jobLog = await this.getPrismaClient().sch_job_log.findFirst({
        where: {
          schsj_id: scheduledJobId,
          status: status_sch_job_log.ACTIVE,
        },
        orderBy: { schjl_id: 'desc' },
      });

      if (!jobLog) {
        throw new NotFoundException('No active job found');
      }

      // ✅ Update Job Log
      const updatedJobLog = await this.getPrismaClient().sch_job_log.update({
        where: { schjl_id: jobLog.schjl_id },
        data: {
          status: status_sch_job_log.STOPPED,
          // trs_status: "RequestCompleted"
        },
      });

      // ✅ Update Thread Logs
      const updatedThreads =
        await this.getPrismaClient().sch_job_thread_log.updateMany({
          where: { schjl_id: jobLog.schjl_id },
          data: {
            status: status_sch_job_thread_log.COMPLETED,
            completed_at: new Date(),
          },
        });

      return {
        success: true,
        message: 'Job stopped successfully',
        data: {
          // jobLog: updatedJobLog as sch_job_logEntity,
          threadsUpdated: updatedThreads.count,
        },
      };
    } catch (error: any) {
      if (error instanceof CustomException) throw error;

      throw new CustomException(error.message || 'Stop job failed', 500);
    }
  }

  async getJobAction() {
    try {
      const logs = await this.getPrismaClient().sch_job_log.findMany({
        include: {
          sch_job_thread_log: {
            select: {
              schjtl_id: true,
              bullmq_job_id: true,
              status: true,
              started_at: true,
              completed_at: true,
              duration_ms: true,
              attempt_number: true,
              result: true,
              error: true,
              worker_id: true,
            },
          },
        },
        orderBy: { schjl_id: 'desc' },
      });

      if (!logs.length) {
        throw new NotFoundException('No job logs found');
      }

      const jobIds = [...new Set(logs.map((log) => log.schsj_id))];

      const jobs = await this.getPrismaClient().sch_scheduled_job.findMany({
        where: { schsj_id: { in: jobIds } },
        select: { schsj_id: true, name: true },
      });

      const jobMap = new Map(jobs.map((j) => [j.schsj_id, j.name]));

      // 4. Serialize
      const serialized = logs.map((log) => ({
        ...log,
        job_name: jobMap.get(log.schsj_id) ?? null,
        sch_job_thread_log: log.sch_job_thread_log.map((thread) => ({
          ...thread,
          started_at:
            thread.started_at instanceof Date
              ? thread.started_at.toISOString()
              : (thread.started_at ?? null),
          completed_at:
            thread.completed_at instanceof Date
              ? thread.completed_at.toISOString()
              : (thread.completed_at ?? null),
        })),
      }));

      return {
        success: true,
        message: 'Get All Logs Successfully',
        data: plainToInstance(sch_job_logEntity, serialized, {
          excludeExtraneousValues: false,
        }),
      };
    } catch (error: any) {
      if (error instanceof NotFoundException) throw error;
      if (error instanceof CustomException) throw error;
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        throw new CustomException(error.message, 400);
      }
      if (error instanceof Prisma.PrismaClientValidationError) {
        throw new BadRequestException('Invalid query');
      }
      throw new CustomException(
        error.message || 'Failed to fetch job logs',
        500,
      );
    }
  }

  async getAll_ScheduledJobsByIds(token: string, status?: status_sch_job_log, ids?: bigint | bigint[], schema?: string, ) {
    try {
      if (token) {
        const idFilter = ids ? { schsj_id: Array.isArray(ids) ? { in: ids } : ids } : {};

        const prisma = schema
        ? this.tenantPrismaService.getClient(schema)
        : this.getPrismaClient();

        const jobs = await prisma.sch_scheduled_job.findMany({
          where: idFilter,
          include: {
            sch_job_template: {
              select: {
                schjt_id: true,
                name: true
              }
            },
            sch_job_log: {
              select: {
                schjl_id: true,
                status: true,
                sch_job_thread_log: {
                  select: { status: true }
                }
              },
              // where: status ? { status } : undefined,
              orderBy: { schjl_id: "desc" },
              take: 1
            }
          },
          orderBy: { schsj_id: "desc" }
        });

        if (!jobs.length) {
          throw new NotFoundException("No scheduled jobs found");
        }

        return {
          success: true,
          message: "Scheduled jobs fetched successfully",
          data: jobs
        };
      }
    } catch (error: any) {
      if (error instanceof CustomException) throw error;
      throw new CustomException(error.message || "Fetch jobs failed", 500);
    }
  }

  async getScheduledJob(id: number) {
    return await this.getPrismaClient().sch_scheduled_job.findUnique({
      where: {
        schsj_id: id,
      },
      include: {
        sch_job_template: true,
      },
    });
  }

  async updateScheduledJob(
    token: string,
    id: bigint,
    tableName: TableName | undefined,
    data: any,
    username: string,
    remarks?: string,
  ) {
    try {
      if (!token) throw new CustomException('Unauthorized', 401);
      const schemaName = this.tenantContextService.getSchema(); //process.env.POSTGRES_SCHEMANAME!;

      const cdcTableConfigEntry =
        await this.getPrismaClient().cdcTableConfig.findUnique({
          where: { table_name: 'tam_sch_scheduled_job' },
        });
      const isCdcTable = cdcTableConfigEntry?.cdc_enabled ?? false;

      // const idColumn = TABLE_ID_MAP[tableName] || "id";

      const idColumn = tableName ? TABLE_ID_MAP[tableName] || 'id' : 'id';

      const {
        schsj_id: _schsj_id,
        sch_job_template: _template,
        sch_job_log: _log,
        trs_modified_date: _modDate,
        trs_modified_by: _modBy,
        trs_created_date: _crtDate,
        trs_created_by: _crtBy,
        ...cleanPayload
      } = JSON.parse(
        JSON.stringify(data?.data ?? data, (_, v) =>
          typeof v === 'bigint' ? v.toString() : v,
        ),
      );

      // ✅ JSONB columns & Prisma relations handle பண்றது
      const JSONB_COLUMNS = [
        'scheduler_info',
        'job_data',
        'job_config',
        'retry_config',
      ];

      const serializeData = (obj: any) => {
        const cleaned: any = {};
        for (const [key, value] of Object.entries(obj)) {
          if (Array.isArray(value)) continue; // Prisma relation arrays skip

          if (
            value !== null &&
            typeof value === 'object' &&
            !(value instanceof Date) &&
            !JSONB_COLUMNS.includes(key)
          ) {
            continue; // Prisma relation objects skip
          }
          cleaned[key] = typeof value === 'bigint' ? value.toString() : value;
        }
        return JSON.parse(JSON.stringify(cleaned));
      };

      if (isCdcTable) {
        const role = await this.usersService.getUserAccess(token);
        const access = this.cdcApprovalCheckService.getAccessType(
          role,
          'schedular',
          tableName!,
        );
        if (!access?.isMaker)
          throw new CustomException('Only MAKER can perform this action', 403);

        const cdcPayload = serializeData(cleanPayload);

        const result = await this.getPrismaClient().$queryRaw<any[]>`
          SELECT ${Prisma.raw(schemaName)}.request_change(
            p_table_name       := 'tam_sch_scheduled_job',
            p_operation_type   := ${'UPDATE'},
            p_record_id        := ${String(id)},
            p_record_id_column := ${idColumn},
            p_changes          := ${JSON.stringify(cdcPayload)}::jsonb,
            p_maker_id         := ${username},
            p_maker_remarks    := ${remarks ?? null},
            p_schema           := ${schemaName}
          )
        `;

        return {
          success: true,
          message: 'Sent for approval',
          recordId: result?.[0]?.request_change ?? null,
        };
      }

      // ✅ Non-CDC direct update
      const serializedPayload = serializeData(cleanPayload);

      const updatedJob = await this.getPrismaClient().sch_scheduled_job.update({
        where: { schsj_id: id },
        data: {
          ...serializedPayload,
          trs_modified_by: username,
          trs_modified_date: new Date(),
        },
      });

      return {
        success: true,
        message: 'Scheduled job updated successfully',
        data: updatedJob,
      };
    } catch (error) {
      console.log('updateScheduledJob error:', error);

      if (error instanceof CustomException) throw error;

      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025')
          throw new NotFoundException(`Scheduled job ${id} not found`);
        if (error.code === 'P2003')
          throw new BadRequestException('Invalid reference data');
        if (error.code === 'P2002')
          throw new BadRequestException('Duplicate value');
      }

      throw new InternalServerErrorException('Update failed');
    }
  }

  async deleteScheduledJob(id: number) {
    try {
      // Fetch log IDs first — needed to cascade-delete thread logs
      const logs = await this.getPrismaClient().sch_job_log.findMany({
        where: { schsj_id: id },
        select: { schjl_id: true },
      });

      // Delete thread logs (FK: sch_job_thread_log.schjl_id → sch_job_log.schjl_id)
      if (logs.length > 0) {
        await this.getPrismaClient().sch_job_thread_log.deleteMany({
          where: { schjl_id: { in: logs.map((l) => l.schjl_id) } },
        });
      }

      // Delete job logs
      await this.getPrismaClient().sch_job_log.deleteMany({
        where: { schsj_id: id },
      });

      // Delete the scheduled job itself
      await this.getPrismaClient().sch_scheduled_job.delete({
        where: { schsj_id: id },
      });

      return {
        success: true,
        message: 'Scheduled job deleted successfully',
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new BadRequestException(
          'Cannot delete scheduled job: related records still exist.',
        );
      }
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Scheduled job not found.');
      }

      throw error;
    }
  }

  async stopAllRunningJobs(token: string) {
    try {
      // Find all active job logs
      const activeLogs = await this.getPrismaClient().sch_job_log.findMany({
        where: { status: status_sch_job_log.ACTIVE },
        select: { schjl_id: true, schsj_id: true },
        orderBy: { schjl_id: 'desc' },
        // Take the latest log per job via a distinct workaround
      });

      if (activeLogs.length === 0) {
        return {
          success: true,
          message: 'No running jobs found',
          data: { stopped: 0 },
        };
      }

      // Deduplicate — keep only the latest active log per scheduled job
      const seen = new Set<bigint>();
      const uniqueLogs = activeLogs.filter((log) => {
        if (seen.has(log.schsj_id)) return false;
        seen.add(log.schsj_id);
        return true;
      });

      const results: any[] = [];
      const errors: { id: bigint; error: string }[] = [];

      for (const log of uniqueLogs) {
        try {
          await this.stopBullJob(log.schsj_id);

          await this.getPrismaClient().sch_job_log.update({
            where: { schjl_id: log.schjl_id },
            data: {
              status: status_sch_job_log.STOPPED,
              last_run_at: new Date(),
            },
          });

          results.push({ id: log.schsj_id, success: true });
        } catch (err: any) {
          errors.push({ id: log.schsj_id, error: err.message });
        }
      }

      return {
        success: true,
        message: `Stopped ${results.length} job(s)`,
        data: {
          stopped: results.length,
          errors: errors.length > 0 ? errors : undefined,
        },
      };
    } catch (error: any) {
      if (error instanceof CustomException) throw error;
      throw new CustomException(error.message || 'Stop all jobs failed', 500);
    }
  }

 async jobAction(data: { scheduledJobId: bigint | bigint[]; action: string }, token: string) {
    try {
      
      const schema = this.tenantContextService.getSchema();
      const { action } = data;     

      const rawIds = Array.isArray(data.scheduledJobId) 
      ? data.scheduledJobId 
      : [data.scheduledJobId];

      const jobIds: bigint[] = rawIds.map(id => BigInt(id)); 
      if (!jobIds.length) throw new BadRequestException("scheduledJobId is required");
      if (!action) throw new BadRequestException("action is required");

      if (!["START", "STOP"].includes(action)) {
        throw new BadRequestException("Invalid action");
      }

      const isBatch = jobIds.length > 1;
      const results: any[] = [];
      const errors: { id: bigint; error: string }[] = [];  // ✅ bigint

      for (const id of jobIds) {
        try {
          const latestLog = await this.getPrismaClient().sch_job_log.findFirst({
            where: { schsj_id: id },  // ✅ bigint directly
            orderBy: { schjl_id: "desc" }
          });

          if (action === "START") {
            if (latestLog?.status === status_sch_job_log.ACTIVE) {
              throw new ConflictException(`Job ${id} is already running`);
            }
            await this.startScheduler(id, token, schema);

            const newLog = await this.getPrismaClient().sch_job_log.findFirst({
                where: { schsj_id: id },
                orderBy: { schjl_id: "desc" }
            });
            console.log("After START - latest log:", newLog?.status);
            results.push({ id: id.toString(), success: true });  // ✅ serialize for response
          }

          else if (action === "STOP") {
            if (!latestLog || latestLog.status !== status_sch_job_log.ACTIVE) {
              throw new ConflictException(`Job ${id} is not running`);
            }

            const jobDetails = await this.getPrismaClient().sch_scheduled_job.findUnique({
              where: { schsj_id: id }
            });

            const res = await this.stopBullJob({ 
              id: id,           // ✅ bigint
              name: jobDetails?.name  // ✅ job name
            });

            await this.getPrismaClient().sch_job_log.update({
              where: { schjl_id: latestLog.schjl_id },
              data: {
                status: status_sch_job_log.STOPPED,
                last_run_at: new Date()
              }
            });

            results.push({ id: id.toString(), ...res, success: true });  // ✅ serialize
          }

        } catch (err: any) {
          if (isBatch) {
            errors.push({ id, error: err.message || "Unknown error" });
          } else {
            throw err;
          }
        }
      }

      if (results.length === 0 && errors.length > 0) {
        throw new ConflictException(errors[0].error);
      }

      return {
        success: true,
        message: `Action ${action} executed`,
        data: { 
          results, 
          errors: errors.length > 0 
            ? errors.map(e => ({ ...e, id: e.id.toString() }))  // ✅ serialize bigint
            : undefined 
        }
      };

    } catch (error: any) {
      console.log("err", error)
      if (error instanceof CustomException) throw error;
      throw new CustomException(error.message || "Job action failed", 500);
    }
  }

   async startScheduler(input: any, token: string, schema: string) {
      const jobIds: bigint[] = Array.isArray(input)
        ? input.map((i) => 
            typeof i === "bigint" ? i : 
            typeof i === "number" ? BigInt(i) : 
            i?.id ? BigInt(i.id) : null
          ).filter((id): id is bigint => id !== null) 
        : typeof input === "bigint"
        ? [input]
        : typeof input === "number"
        ? [BigInt(input)]
        : input?.id
        ? [BigInt(input.id)]
        : [];

      if (jobIds.length === 0) throw new BadRequestException("No valid job IDs provided to startScheduler");

      const scheduledJobsRes = await this.getAll_ScheduledJobsByIds(
        token,
        undefined,
        jobIds.length === 1 ? jobIds[0] : jobIds,
        schema
      );
      const scheduledJobs: any[] = Array.isArray(scheduledJobsRes?.data)
        ? scheduledJobsRes.data
        : scheduledJobsRes?.data
        ? [scheduledJobsRes.data]
        : [];

      for (const schedule of scheduledJobs) {
        await this.checkAndExecute(token, schedule, "scheduler-" + schedule.schsj_id, schema);
      }
   }

  async checkAndExecute(token, Job, id, schema) {
    try {
      this.logger.log('checkAndExecute Started');

      if (!Job.scheduler_info) {
        throw new Error(`Job ${Job.schsj_id} has no scheduler_info configured`);
      }

      let run_category = Job.scheduler_info.run_category;
      let j_start_date = Job.scheduler_info.job_start_date;
      let j_end_date = Job.scheduler_info.job_end_date;
      let isRepeat = false;

      if (Job.status == 'ACTIVE') {
        if (run_category == 'Multiple') {
          isRepeat = true;
        }

        let isCurrentTime;
        if (run_category != 'OnDemand') {
          isCurrentTime = await this.checkWindowAndCurrent(
            'current',
            j_start_date,
            j_end_date,
          );
        }

        await this.addBullJob(Job, isRepeat, isCurrentTime?.delayMs, token, id, schema);
      } else {
        throw new BadRequestException(
          `Job ${Job.schsj_id} status is "${Job.status}" — only ACTIVE jobs can be started`,
        );
      }
    } catch (error: any) {
      this.logger.error(
        `checkAndExecute error for job ${Job?.schsj_id}: ${error.message}`,
      );
      throw error;
    }
  }

  async addBullJob(sch_job_data: any, isRepeat, delayMs, token, id, schema) {
    try {
      let scheduler_info = sch_job_data.scheduler_info;
      const opts: any = {
        jobId: sch_job_data.trs_process_id
      };
      if (isRepeat) {
        let cronExpression = await this.buildCron(scheduler_info.frequency_type, scheduler_info.frequency);
        opts.repeat = {
          pattern: cronExpression,
          tz: sch_job_data.timezone || 'UTC',
          startDate: new Date(scheduler_info.job_start_date),
          endDate: new Date(scheduler_info.job_end_date)
        };
      }

      if (delayMs) {
      opts.delay = delayMs;
      } else if (scheduler_info.delay_time && scheduler_info.delay_type) {
      opts.delay = await this.delayToMs(scheduler_info.delay_time, scheduler_info.delay_type);
      }

      const sch_job_log_res = await this.getPrismaClient().sch_job_log.create({
        data: {
          schsj_id: BigInt(sch_job_data.schsj_id), // ✅ bigint ensure
          status: "ACTIVE"
        }
      });

      const queue = this.getQueue(id);
      const serializeBigInt = (obj: any): any =>
      JSON.parse(JSON.stringify(obj, (_, v) =>
        typeof v === 'bigint' ? v.toString() : v
      ));
      const bullJob = await queue.add(
        sch_job_data.name,
        serializeBigInt({                              // ✅ wrap payload too
          schjt_id: sch_job_data.schjt_id,
          schsj_id: sch_job_data.schsj_id.toString(),
          schjl_id: sch_job_log_res.schjl_id.toString(),
          token: token,
          schema,
          data: sch_job_data.job_data,                 // ← BigInt is hiding in here
        }),
        serializeBigInt(opts),
      );
      sch_job_data.bullmqJobId = bullJob.repeatJobKey;
      this.logger.log(`Created scheduled job: ${sch_job_data.name} [${sch_job_data.trs_process_id}]`);
    } catch (error: any) {
      console.log("error", error)
      this.logger.error(`addBullJob error for job ${sch_job_data?.schsj_id}: ${error.message}`);
      throw error;
    }
  }

  getQueue(queueName: string): Queue {
    try {
      if (this.queues.has(queueName)) {
        // ✅ But check if worker exists too
        if (!this.processor.hasWorker(queueName)) {
          this.logger.log(
            `Worker missing for existing queue, recreating: ${queueName}`,
          );
          this.processor.createWorker(queueName);
        }

        return this.queues.get(queueName)!;
      }

      // Create new queue
      const queueOptions: QueueOptions = {
        connection: {
          host: process.env.REDIS_HOST,
          port: parseInt(process.env.REDIS_PORT!),
          maxRetriesPerRequest: null,
        },
        defaultJobOptions: {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
          removeOnComplete: 100,
          removeOnFail: false,
        },
      };

      const newQueue = new Queue(queueName, queueOptions);
      this.queues.set(queueName, newQueue);
      this.logger.log(`Created new queue: ${queueName}`);

      // Create worker for this queue
      this.processor.createWorker(queueName);
      return newQueue;
    } catch (error) {
      this.logger.error(`Failed to get/create queue: ${queueName}`, error);
      throw error;
    }
    // ✅ Queue already exists
  }

  async delayToMs(delay_time: number, delay_type: string) {
    if (delay_time <= 0) return 0;

    switch (delay_type) {
      case 'SECS':
        return delay_time * 1000;
      case 'MINS':
        return delay_time * 60 * 1000;
      case 'HOURS':
        return delay_time * 60 * 60 * 1000;
      case 'DAYS':
        return delay_time * 24 * 60 * 60 * 1000;
      default:
        return 0;
    }
  }

  async checkWindowAndCurrent(
    Flg: string,
    StartTime: string,
    EndTime: string,
    nows = new Date(),
  ) {
    // Ensure now is a Date object
    let now = new Date(nows);

    // Default result
    let result = {
      shouldRunNow: false,
      delayMs: 0,
    };

    if (!StartTime || !EndTime) {
      return result;
    }

    // ---------------- CURRENT MODE ----------------
    if (Flg === 'current') {
      if (StartTime && EndTime) {
        const startDate = new Date(StartTime);
        const endDate = new Date(EndTime);

        // Run now if inside the window
        if (now >= startDate && now <= endDate) {
          return { shouldRunNow: true, delayMs: 0 };
        }

        // Delay until start
        if (now < startDate) {
          const delayMs = Math.max(0, startDate.getTime() - now.getTime());
          return { shouldRunNow: false, delayMs };
        }

        // After end → schedule for next day's start
        const nextStart = new Date(startDate);
        nextStart.setUTCDate(nextStart.getUTCDate() + 1); // UTC-safe
        const delayMs = Math.max(0, nextStart.getTime() - now.getTime());
        return { shouldRunNow: false, delayMs };
      }

      // Only StartTime provided
      if (StartTime) {
        const startDate = new Date(StartTime);

        if (now >= startDate) {
          return { shouldRunNow: true, delayMs: 0 };
        }

        const delayMs = Math.max(0, startDate.getTime() - now.getTime());
        return { shouldRunNow: false, delayMs };
      }
    }

    return result;
  }

  async getDataFromTable(
    token,
    method,
    tableName,
    data,
    params?,
  ): Promise<any> {
    try {
      const requestConfig: AxiosRequestConfig = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };
      let response;
      // let url = this.APIURL + tableName //"sch_scheduled_job" //sch_job_template;
      let url = process.env.DATABASE_URL + '/' + tableName; //this.envData.getBeUrl()+ '/' +tableName//process.env.BE_URL + '/' +tableName

      if (params?.path) {
        url = url + '/' + params.path;
      }
      if (method == 'GET') {
        response = await axios.get(url, requestConfig);
      } else if (method == 'POST' && data) {
        response = await axios.post(url, data, requestConfig);
      } else if (method == 'PATCH' && data) {
        response = await axios.patch(url, data, requestConfig);
      }
      if ([200, 201].includes(response?.status) && response?.data) {
        return response.data;
      }
    } catch (error) {
      throw error;
    }
  }

  async buildCron(frequency_type, frequency) {
    switch (frequency_type) {
      case 'SECS':
        return `*/${frequency} * * * * *`;
      case 'MINS':
        return `0 */${frequency} * * * *`;
      case 'HOURS':
        return `0 0 */${frequency} * * *`;
      case 'DAYS':
        return `0 0 0 */${frequency} * *`;
      default:
        throw new Error('Unsupported frequency_type');
    }
  }

  async stopBullJob(input: bigint | number | any) {
    const results: {
      removed: Array<{ name: string; key: string } | string>;
      failed: Array<{ name?: string; reason: string }>;
    } = { removed: [], failed: [] };

    const jobId =
      typeof input === 'bigint'
        ? input
        : typeof input === 'number'
          ? BigInt(input)
          : input?.id
            ? BigInt(input.id)
            : input?.scheduledJobId
              ? BigInt(input.scheduledJobId)
              : null;

      if (!jobId) {
        throw new BadRequestException('Invalid job ID');
      }

      const jobName = typeof input === 'object' ? input?.name : undefined;
      
      const queueName = 'scheduler-' + jobId.toString();
      const queue = this.getQueue(queueName);

      // Stop by job name
      if (jobName) {
        try {
          const repeatableJobs = await queue.getRepeatableJobs();
          for (const repJob of repeatableJobs) {
            if (repJob.name === jobName) {
              await queue.removeRepeatableByKey(repJob.key);
              results.removed.push({ name: repJob.name, key: repJob.key });
              this.logger.log(`Removed repeatable job by name: ${repJob.name}`);
            }
          }
          if (results.removed.length === 0) {
            results.failed.push({
              name: jobName,
              reason: 'No repeatable job found with this name',
            });
          }
        } catch (error: any) {
          results.failed.push({ name: jobName, reason: error.message });
        }
        return results;
      }

      // Stop ALL BullMQ jobs
      try {
        const repeatableJobs = await queue.getRepeatableJobs();
        for (const repJob of repeatableJobs) {
          await queue.removeRepeatableByKey(repJob.key);
          results.removed.push({ name: repJob.name, key: repJob.key });
          this.logger.log(`Removed repeatable job: ${repJob.name}`);
        }

        const pendingJobs = await queue.getJobs(['waiting', 'delayed']);
        for (const job of pendingJobs) {
          await job.remove();
          results.removed.push(job.id ?? 'unknown');
          this.logger.log(`Removed job: ${job.id}`);
        }
      } catch (error: any) {
        results.failed.push({ reason: error.message });
      }

      return { message: 'All BullMQ jobs stopped', ...results };
  }
}
