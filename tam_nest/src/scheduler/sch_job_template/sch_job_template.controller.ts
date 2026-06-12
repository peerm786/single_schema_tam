import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  Headers,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
  UnauthorizedException,
} from '@nestjs/common';

import { SchedulerTemplateService } from './sch_job_template.service';
import { Createsch_job_templateDto } from './dto/Createsch_job_template.dto';
import type { TableName } from 'src/utility/utility';

@Controller('sTemplateJob')
export class SchedulerTemplateController {
  constructor(
    private readonly schedulerService: SchedulerTemplateService,
  ) { }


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


  //CREATE JOB TEMPLATE

  @Post('post-job-template')
  createJobTemplate(
    @Body() body: Createsch_job_templateDto,
    @Headers('authorization') auth: string, @Query('tableName') tableName: TableName,
  ) {
    const token = this.extractToken(auth);
    return this.schedulerService.createJobTemplate(token, body, tableName);
  }


  // GET ALL TEMPLATES SEARCH + PAGINATION

  @Get('get-job-template')
  getAllJobTemplates(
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

    return this.schedulerService.getAllJobTemplates(
      token,
      tableName,
      search,
      page,
      limit,
      app,
      product 
    );
  }


  //      GET TEMPLATE BY ID

  @Get('get-job-template/:id')
  getJobTemplateById(
    @Headers('authorization') auth: string,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const token = this.extractToken(auth);

    return this.schedulerService.getJobTemplateById(token, id);
  }


  //  UPDATE TEMPLATE
  
  @Patch('update-job-template/:id')
  updateJobTemplate(
    @Headers('authorization') auth: string,
    @Param('id', ParseIntPipe) id: number,
    @Query("tableName") tableName: TableName,
    @Body() body: any,
  ) {
    const token = auth?.replace('Bearer ', '').trim(); 
    const {  username, remarks, ...data } = body;
    return this.schedulerService.updateJobTemplate(token, id, tableName, data, username, remarks);
  }

  //  DELETE TEMPLATE

  @Delete('delete-job-template/:id')
  deleteJobTemplate(
    @Headers('authorization') auth: string,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const token = this.extractToken(auth);

    return this.schedulerService.deleteJobTemplate(token, id);
  }
}