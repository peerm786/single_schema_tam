import { forwardRef, Inject, Injectable, Logger, Scope } from '@nestjs/common';
// import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq'; 
import { Worker,Job,WorkerOptions } from 'bullmq';
import { EventHandler } from './event.handler';
import axios, { AxiosRequestConfig } from 'axios';
import { HttpHandler } from './http.handler';
import { GrpcHandler } from './grpc.handler';
import * as cronParser from 'cron-parser';
import { SchedulerJobService } from '../sch_scheduled_job.service';
import { status_sch_job_log, status_sch_job_thread_log } from '../dto/Createsch_scheduled_job.dto';
import { SchedulerTemplateService } from 'src/scheduler/sch_job_template/sch_job_template.service';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';
import { JobExecutorService } from './job_executor.service';
// import { EnvData } from 'src/envData/envData.service';


 
// @Processor(`scheduler`) 
@Injectable({scope: Scope.REQUEST})
export class JobProcessor{   
    private readonly logger = new Logger(JobProcessor.name); 
    private workers: Map<string, Worker> = new Map();
    private readonly workerId = `worker-${process.pid}-${Date.now()}`;
  
    constructor( 
        // private readonly httpHandler: HttpHandler, 
        // private readonly grpcHandler: GrpcHandler, 
        // private readonly eventHandler: EventHandler, 
        // private readonly schTemplateService: SchedulerTemplateService,
        // // private readonly prismaService: PrismaService,
        // @Inject(forwardRef(() => SchedulerJobService)) private readonly schdlJobService: SchedulerJobService,
        // private readonly tenantPrismaService: TenantPrismaService,
        // private readonly tenantContextService: TenantContextService,
         private readonly jobExecutorService: JobExecutorService,
    ) {}

    // getPrismaClient() {
    //     return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
    // }

    // createWorker(queueName: string): Worker {
    //     // console.log("queueName8567986", queueName)
    //     // Check if worker already exists
    //     // if (this.workers.has(queueName)) {
    //     //     return this.workers.get(queueName);
    //     // }

    //     if (this.workers.has(queueName)) {
    //         this.logger.log(`Worker already exists for queue: ${queueName}`);
    //         return this.workers.get(queueName)!;
    //     }

    //     const workerOptions: WorkerOptions = {
    //         connection: {
    //             host: process.env.REDIS_HOST,
    //             port: parseInt(process.env.REDIS_PORT!),
    //             maxRetriesPerRequest: 3,
    //         },
    //         concurrency: 10, //50,
    //         lockDuration: 120000, //30000,      // Increased to 120 seconds (2 minutes) to handle longer jobs
    //         lockRenewTime: 30000, //10000,       // Renew lock every 30 seconds
    //         stalledInterval: 60000, //5000,     // Increased to 60 seconds
    //         maxStalledCount: 2,         // Allow 2 stalled attempts before failing
    //         limiter: {
    //             max: 100,      // Max 100 jobs
    //             duration: 1000 // per second
    //         }
    //     };      
    //     const worker = new Worker(
    //         queueName,
    //         async (job: Job<any>) => {
    //             this.logger.log({
    //                 msg: 'Processing job started',
    //                 jobId: job.id,
    //                 name: job.name,
    //                 data: job.data,
    //             }); 

    //             let schjl_id
                
    //             try {     
    //             let { schjt_id, schsj_id, ...payload } = job.data; 
    //             schjl_id = job.data.schjl_id;
    //             const startTime = Date.now();    
                
    //             let execution;         
    //             try {     
    //                 let isWithinWindow = true;

    //                 const JobTemplate = await this.schTemplateService.getAllJobTemplates(job.data.token, job.data.schjt_id);
    //                 console.log("JobTemplate", JobTemplate)
    //                 const templates = Array.isArray(JobTemplate.data) 
    //                     ? JobTemplate.data 
    //                     : [JobTemplate.data];
                    
    //                 const scheduledJob = await this.schdlJobService.getScheduledJob(job.data.schsj_id);
    //                 if (!scheduledJob) throw new Error(`Scheduled job ${job.data.schsj_id} not found`);

    //                 const schedulerInfo = scheduledJob.scheduler_info as any;
    //                 const now = new Date();

    //                 if (schedulerInfo.run_category !== 'OnDemand') {
    //                     const isWithinDateRange = this.isWithinDateRange(
    //                         now, 
    //                         schedulerInfo.job_start_date, 
    //                         schedulerInfo.job_end_date, 
    //                         schedulerInfo.time_zone
    //                     );
    //                     if (!isWithinDateRange) throw new Error("Job is not within date range");

    //                     if (schedulerInfo.run_category === 'Multiple' && schedulerInfo.window_time?.length > 0) {
    //                         isWithinWindow = this.isWithinWindow(now, schedulerInfo.window_time, schedulerInfo.time_zone);
    //                     }
    //                 }                 

    //                 if (isWithinWindow) {
    //                     console.log(653765)
    //                     // ✅ Create thread log
    //                     execution = await this.getPrismaClient().sch_job_thread_log.create({
    //                         data: {
    //                             bullmq_job_id: job.id ?? 'unknown', 
    //                             status: status_sch_job_thread_log.RUNNING, // ✅
    //                             started_at: new Date(),
    //                             attempt_number: job.attemptsMade + 1,
    //                             worker_id: this.workerId,
    //                             schjl_id: schjl_id
    //                         }
    //                     });

    //                           console.log("execution", execution)    

    //                     let result: any; 
    //                     for (const template of templates) {
    //                         const jobType = template?.job_type || 'HTTP';
    //                         console.log("jobType", jobType);

    //                         switch (jobType) {
    //                             case 'HTTP':
    //                                 result = await this.httpHandler.execute(scheduledJob, payload);
    //                                 break;
    //                             case 'GRPC':
    //                                 result = await this.grpcHandler.execute(scheduledJob, payload);
    //                                 break;
    //                             case 'EVENT':
    //                                 result = await this.eventHandler.execute(scheduledJob, payload);
    //                                 break;
    //                             default:
    //                                 throw new Error(`Unknown job type: ${jobType}`);
    //                         }
    //                     } 

    //                     const duration = Date.now() - startTime; 
    //                     console.log('result..', result);

    //                     // ✅ Update thread log COMPLETED
    //                     await this.getPrismaClient().sch_job_thread_log.update({
    //                         where: { schjtl_id: execution.schjtl_id },
    //                         data: {
    //                             status: status_sch_job_thread_log.COMPLETED, // ✅
    //                             duration_ms: duration,
    //                             result: result,
    //                         }
    //                     });

    //                     this.logger.log(`Job completed: ${scheduledJob.name} in ${duration}ms`); 
    //                     return result; 
    //                 }

    //             } catch (error :any ) { 
    //                 console.log('ERROR', error);
    //                 const duration = Date.now() - startTime;  

    //                 // ✅ Update thread log FAILED
    //                 if (execution?.schjtl_id) {
    //                     await this.getPrismaClient().sch_job_thread_log.update({
    //                         where: { schjtl_id: execution.schjtl_id },
    //                         data: {
    //                             status: status_sch_job_thread_log.FAILED, // ✅
    //                             duration_ms: duration,
    //                             error: { message: error.message, stack: error.stack },
    //                         }
    //                     });
    //                 }

    //                 this.logger.error(`Job failed: ${schjt_id} - ${error.message}`); 
    //                 throw error; 
    //             } 
                
    //             } catch (error : any) {
    //                 // ✅ Update job log FAILED
    //                await this.getPrismaClient().sch_job_log.update({
    //                     where: { schjl_id: schjl_id },
    //                     data: {
    //                         status: status_sch_job_log.STOPPED,
    //                         error_msg: JSON.stringify({ message: error.message, stack: error.stack }),
    //                     }
    //                 });
    //                 throw error;
    //             }
    //         },
    //         workerOptions
    //     );
    //     // console.log("worker", worker)
    //     // Event listeners
    //     worker.on('active', (job: Job) => {
    //     this.logger.log(`Job ${job.id} ${job.name} is now active. Priority: ${job.opts.priority || 'default'}`);
    //     });

    //     worker.on('completed', (job: Job, result: any) => {
    //     this.logger.log(`Job ${job.id} completed successfully`);
    //     });

    //     // worker.on('failed', (job: Job, error: Error) => {
    //     // this.logger.error(`Job ${job.id} failed after ${job.attemptsMade} attempts`);
    //     // this.logger.error(`Error: ${error.message}`);
    //     // });

    //     worker.on('failed', (job: Job | undefined, error: Error, prev: string) => {
    //         if (job) {
    //             this.logger.error(`Job ${job.id} failed after ${job.attemptsMade} attempts`);
    //         } else {
    //             this.logger.error(`A job failed (job reference unavailable)`);
    //         }
    //         this.logger.error(`Error: ${error.message}`);
    //     });

    //     this.workers.set(queueName, worker);
    //     this.logger.log(`Created new worker for queue: ${queueName}`);

    //     return worker;
    // }

    createWorker(queueName: string): Worker {
        if (this.workers.has(queueName)) {
        this.logger.log(`Worker already exists: ${queueName}`);
        return this.workers.get(queueName)!;
        }

        const workerOptions: WorkerOptions =  {
            connection: {
                host: process.env.REDIS_HOST,
                port: parseInt(process.env.REDIS_PORT!),
                maxRetriesPerRequest: null, // ✅ required for BullMQ (must be null, not 3)
            },
            concurrency: 10,
            lockDuration: 120000,
            lockRenewTime: 30000,
            stalledInterval: 60000,
            maxStalledCount: 2,
            limiter: {
                max: 100,
                duration: 1000,
            },
        };

        const worker = new Worker(
        queueName,
        async (job: Job<any>) => {
            this.logger.log(`Processing job: ${job.id} ${job.name}`);

            // ✅ schema comes from job data — no request context needed
            await this.jobExecutorService.executeJob({
            schjt_id: job.data.schjt_id,
            schsj_id: job.data.schsj_id,
            schjl_id: job.data.schjl_id,
            token: job.data.token,
            schema: job.data.schema, // ✅ passed from addBullJob
            data: job.data.data,
            });
        },
        workerOptions,
        );

        // ... worker event listeners same as before

        this.workers.set(queueName, worker);
        return worker;
    }


    hasWorker(queueName: string): boolean {
     return this.workers.has(queueName);
    }

    getNextRun(expression: string, timezone = 'UTC'): Date { 
        const interval = cronParser.parseExpression(expression, { 
        tz: timezone, 
        currentDate: new Date(), 
        }); 
        return interval.next().toDate(); 
    } 

    async getDataFromTable(token,method,tableName,data,params?): Promise<any> {
        try {         
            const requestConfig: AxiosRequestConfig = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }   
            let response
            // let url = this.APIURL + tableName //"sch_scheduled_job" //sch_job_template;
            let url =  process.env.BE_URL + '/' +tableName  //this.envData.getBeUrl()+ '/' +tableName //process.env.BE_URL + '/' +tableName 
            if(params?.path){
                url = url + '/' + params.path
            }
            //console.log('URL',url);
            
            if(method == 'GET'){
                response = await axios.get(url,requestConfig);                   
            }else if(method == 'POST' && data){
                response = await axios.post(url,data,requestConfig);
            }else if(method == 'PATCH' && data){
                response = await axios.patch(url,data,requestConfig);
            }
            if ([200,201].includes(response?.status) && response?.data) {
                return response.data;
            }        
        } catch (error) {
            throw error;
        }    
    }

    isWithinDateRange(now: Date,start: string,end: string,tz: string): boolean {
        const current = new Date(
            now.toLocaleString('en-US', { timeZone: tz })
        );

        return (
            current >= new Date(start) &&
            current <= new Date(end)
        );
    }

    isWithinWindow(now: Date,windows: { start: string; end: string }[],tz: string): boolean {

        if (!windows || windows.length === 0) return true;

        const formatter = new Intl.DateTimeFormat('en-GB', {
            timeZone: tz,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        });

        const currentTime = formatter.format(now); // Guaranteed HH:mm:ss
        //console.log("currentTime",currentTime);
        
        return windows.some(({ start, end }) => {
            if (start <= end) {
            return currentTime >= start && currentTime <= end;
            }

            // Overnight window (e.g. 22:00 → 02:00)
            return currentTime >= start || currentTime <= end;
        });
    }  
 
}