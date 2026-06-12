import { Controller, Get, Post, Body, Param, Patch, Delete, Req, Query, DefaultValuePipe, ParseIntPipe, Headers, UnauthorizedException } from '@nestjs/common';
import { SchedulerJobService } from './sch_scheduled_job.service';
import { Createsch_scheduled_jobDto } from './dto/Createsch_scheduled_job.dto';
import type { TableName } from 'src/utility/utility';

@Controller('sJob')
export class SchedulerJobController {

  constructor(private readonly schedulerService: SchedulerJobService) { }

  //TOKEN EXTRACTOR (COMMON METHOD)

  private extractToken(auth?: string): string {
    if (!auth) {
      throw new UnauthorizedException('Authorization header missing');
    }

    const token = auth.split(' ')[1];

    if (!token) {
      throw new UnauthorizedException('Invalid token');
    }

    return token;
  }

  @Post("post-scheduled-job")
  createScheduledJob(@Body() body: Createsch_scheduled_jobDto, @Req() req: any, @Query('tableName') tableName: any) {
    const token = req.headers.authorization.split(' ')[1];
    return this.schedulerService.createScheduledJob(token, body, tableName);
  }

  @Get("get-scheduled-job")
  getAllScheduledJobs(
    @Headers("authorization") auth: string,
    @Query('tableName') tableName: TableName,
    @Query('search') search?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number,
    @Query('tenant') tenant?: string,
    @Query('ag') ag?: string,
    @Query('app') app?: string,
    @Query('product') product?: string
  ) {
    const token = this.extractToken(auth);
    return this.schedulerService.getAllScheduledJobs(
      token,
      tableName,
      search,
      page,
      limit,
      app,
      product);
  }

  @Post('jobAction')
  async jobAction(@Body() data: any, @Req() req: any) {
    const token = req.headers.authorization.split(' ')[1];
    return this.schedulerService.jobAction(data, token)
  }

  @Post('stopAll')
  async stopAllRunningJobs(@Headers('authorization') auth: string) {
    const token = this.extractToken(auth);
    return this.schedulerService.stopAllRunningJobs(token);
  }

  @Get('get-jobAction')
  async getJobAction() {
    return this.schedulerService.getJobAction()
  }

  @Get("scheduled-job/:id")
  getScheduledJob(@Param("id") id: string) {
    return this.schedulerService.getScheduledJob(Number(id));
  }

  @Patch("scheduled-job/:id")
  updateScheduledJob(@Headers('authorization') auth: string, @Param("id") id: string, @Query("tableName") tableName: TableName, @Body() body) {
    const token = auth?.replace('Bearer ', '').trim(); 
    const {  username, remarks, ...data } = body;
    
    return this.schedulerService.updateScheduledJob(token, BigInt(id), tableName, data, username, remarks);
  }

  @Delete("scheduled-job/:id")
  deleteScheduledJob(@Param("id") id: string) {
    return this.schedulerService.deleteScheduledJob(Number(id));
  }
}