import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Headers,
  Query,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { OprMatrixService } from './opr_matrix.service';

@Controller('opr')
@ApiTags('opr')
export class OprMatrixController {
  constructor(private readonly oprMatrixService: OprMatrixService) {}

  // GET MASTER
  @Get('master')
  async getMaster(
    @Headers('tenant') tenant: string,
    @Headers('ag') ag: string,
    @Headers('app') app: string,
  ) {
    return this.oprMatrixService.getOprMaster(tenant, ag, app);
  }

  // GET MATRIX
  @Get('matrix')
  async getMatrix(
    @Headers('tenant') tenant: string,
    @Headers('ag') ag: string,
    @Headers('app') app: string,
  ) {
    return this.oprMatrixService.getOprMatrix(tenant, ag, app);
  }

  // CREATE / UPDATE MASTER
  @Post('master')
  async createOrUpdateMaster(
    @Body() body: any,
    @Headers('tenant') tenant: string,
    @Headers('ag') ag: string,
    @Headers('app') app: string,
    @Headers('username') username: string,
  ) {
    return this.oprMatrixService.oprMaster(body, tenant, ag, app, username);
  }

  // CREATE MATRIX
  @Post('matrix')
  async createMatrix(
    @Body() body: any,
    @Headers('tenant') tenant: string,
    @Headers('ag') ag: string,
    @Headers('app') app: string,
    @Headers('username') username: string,
  ) {
    return this.oprMatrixService.oprMatrix(body, tenant, ag, app, username);
  }

  // DELETE MASTER ROWS
  @Delete('master')
  async deleteMaster(@Body() body: { ids: string[] }) {
    return this.oprMatrixService.deleteOprMaster(body.ids);
  }

  // DELETE MATRIX ROWS
  @Delete('matrix')
  async deleteMatrix(@Body() body: { ids: string[] }) {
    return this.oprMatrixService.deleteOprMatrix(body.ids);
  }

  // GET APP SECURITY DATA
  @Get('app-security')
  async getAppSecurity(
    @Headers('tenant') tenant: string,
    @Headers('ag') ag: string,
    @Headers('app') app: string,
  ) {
    return this.oprMatrixService.getAppSecurityData(tenant, ag, app);
  }

  // GET SECURITY TEMPLATE
  @Get('security-template')
  async getSecurityTemplate(
    @Headers('tenant') tenant: string,
    @Headers('ag') ag: string,
    @Headers('app') app: string,
  ) {
    return this.oprMatrixService.getAPPSecurityTemplateData(tenant, ag, app);
  }

  @Get('getAlloprMatrixProducts')
  async getAlloprMatrixProducts(
    @Query('ag_code') ag_code: string,
    @Query('app_code') app_code: string,
  ) {
    return this.oprMatrixService.getOprMatrixProducts(ag_code, app_code);
  }

  @Post('postOrgData')
  async postOrgData(@Body() body: any, @Req() req: any) {
    const token = req?.headers?.authorization?.split(' ')?.[1];
    const { ag, app, masterData, matrixData } = body;
    return this.oprMatrixService.postOrgData(
      ag,
      app,
      masterData,
      matrixData,
      token,
    );
  }
}
