import { Body, Controller, DefaultValuePipe, Get, Param, ParseIntPipe, Patch, Post, Query, Req } from '@nestjs/common';
import { AppDeployDetailService } from './app_deploy_detail.service';
import { Createapp_deploy_detailDto } from './dto/Createapp_deploy_detail.dto';
import type { TableName } from 'src/utility/utility';
import { ApiOkResponse } from '@nestjs/swagger';
import { app_deploy_detailEntity } from './entity/app_deploy_detail.entity';
import { plainToInstance } from 'class-transformer';

@Controller('app_deploy_detail')
export class AppDeployDetailController {
  constructor(private readonly app_deploy_detailService: AppDeployDetailService) { }

  @Post('createData')
  async createDeployDetails(@Req() req: any, @Body() data: Createapp_deploy_detailDto) {
    const token = req.headers.authorization.split(' ')[1];
    return await this.app_deploy_detailService.createDeployDetails(token, data)
  }

  @Get('getDataList')
  async getDeployDetailList(@Req() req: any) {
    const token = req.headers.authorization.split(' ')[1];
    return await this.app_deploy_detailService.getDeployDetailList(token)
  }


  @Get('getByIdDeployDetails/:id')
  async getByIdDeployDetails(
    @Param('id') id: string   // or number
  ) {
    return await this.app_deploy_detailService.getByIdDeployDetails(Number(id));
  } 

  @Get('')
  @ApiOkResponse({ type: app_deploy_detailEntity, isArray: true })
  async getAllAppDeployDetails(
    @Req() req: any,
    @Query('tableName') tableName: TableName,
    @Query('search') search?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number,
    @Query('app') app?: string,
    @Query('product') product?: string
  ) {
    const token = req.headers.authorization.split(' ')[1];
    const result = await this.app_deploy_detailService.getAllAppDeployDetails(
      token,
      tableName,
      page,
      limit,
      search,
      app, 
      product
    );
    return plainToInstance(app_deploy_detailEntity, result);
  }

  @Post('')
  @ApiOkResponse({ type: app_deploy_detailEntity, isArray: true })
  async create(@Body() body, @Req() req: any) {
    const token = req.headers.authorization.split(' ')[1];
    const { tableName, data, remarks } = body;
    const result = await this.app_deploy_detailService.createAppDeployDetails(token, tableName, data, remarks);
    return plainToInstance(app_deploy_detailEntity, result);
  }

  @Patch('/:id')
  async updateFromCodeGeneration(@Body() body, @Param('id') id: string, @Req() req: any) {
    const token = req.headers?.authorization?.split(' ')[1];
    return await this.app_deploy_detailService.updateFromCodeGeneration(id, body, token);
  }

  @Patch('update')
  async update(@Body() body, @Req() req: any) {
    const token = req.headers?.authorization?.split(' ')[1];
    const { tableName, data, username, recordId, remarks } = body;
    return await this.app_deploy_detailService.updateAppDeployDetails(token, tableName, data, username, recordId, remarks);
  }


  @Post('approve_change')
  async approveData(@Body() body, @Req() req: any) {
    const token = req.headers.authorization.split(' ')[1];
    const { approvalId, approvalStatus, username, remarks } = body;
    return await this.app_deploy_detailService.approveData(token, approvalId, approvalStatus, username, remarks);
  }

  // @Post('approve_change_by_record')
  // async approveUpdateData(@Body() body) {
  //   const { tableName, recordId, checkerId, checker_remarks } = body;
  //   return await this.app_deploy_detailService.approveUpdateData(tableName, recordId, checkerId, checker_remarks);
  // }
}
