import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ReleaseManagementService } from './release_management.service';

@Controller('releaseMmanagement')
export class ReleaseManagementController {
  constructor(
    private readonly releaseManagementService: ReleaseManagementService,
  ) {}

  @Get('listTable')
  async listTable(
    @Query('tableName') tableName: string,
    @Req() req: any,
    @Query('role') role?: string,
  ) {
    const token = req.headers.authorization.split(' ')[1];
    return await this.releaseManagementService.listTable(tableName, token);
  }

  @Get('showData')
  async showData(
    @Query('tableName') tableName: string,
    @Query('role') role: string,
    @Req() req: any,
  ) {
    const token = req.headers.authorization.split(' ')[1];
    return await this.releaseManagementService.showData(tableName, token);
  }

  @Get('app-tenant')
  async getAppTenant(@Query('tenant') tenant: string) {
    return await this.releaseManagementService.getAppTenant(tenant);
  }

  @Post('app-tenant')
  async postAppTenant(@Body() data: any) {
    const { tenant, appTenantList } = data;
    return await this.releaseManagementService.postAppTenant(
      tenant,
      appTenantList,
    );
  }

  @Delete('app-tenant')
  async deleteAppTenant(@Body() data: any) {
    const { tenant, idList } = data;
    return await this.releaseManagementService.deleteAppTenant(tenant, idList);
  }

  @Get('app-tenant-app')
  async getSelectedApplicationTenantsInfo(
    @Query('tenant') tenant: string,
    @Query('ag') ag: string,
    @Query('app') app: string,
  ) {
    return await this.releaseManagementService.getAppTenantsLinkedWithApp(
      tenant,
      ag,
      app,
    );
  }

  @Post('syncAppTenants')
  async syncAppTenants(@Body() body) {
    const { tenant, ag, app, data } = body;
    return this.releaseManagementService.syncAppTenants(
      tenant,
      ag,
      app,
      data,
    );
  }
}
