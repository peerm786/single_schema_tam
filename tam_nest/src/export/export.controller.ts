import { Controller, Post, Body,Headers } from '@nestjs/common';

import { ApiNotFoundResponse, ApiOkResponse, ApiOperation } from '@nestjs/swagger';
import { ExportClientservice } from './export.service';
// import {  ExportClientservice } from './export.service';
// import { exportdata } from 'src/dto';



@Controller()
export class ExportClientController {
  constructor(private readonly importClientService: ExportClientservice) {}
  
   @Post('export_client')
    @ApiOperation({
      summary: 'Import client and tenant keys',
      description: 'Imports client and tenant keys from a backup file to Redis. All config is read from environment variables. Only fileName is required in payload.',
    })
    @ApiOkResponse({
      description: 'Successfully imported client and tenant keys',
    })
    @ApiNotFoundResponse({
      description: 'No tenant exists'
    })
    
  async exportWithReplacement(@Body() body:any, @Headers('Authorization') auth: any) {
     let token = auth.split(' ')[1]
    return await this.importClientService.exportWithReplacement(body,token);
  }

  @Post('export_allclient')
@ApiOperation({
  summary: 'Export all client data by deploy IDs',
  description: 'Accepts { "bldc": ["74","63","86"] } — deploy_id values from tam_app_deploy_dtl. Resolves tenant_code, ag_code, app_code, and build_key from PostgreSQL, then exports all related Redis keys.',
})
async exportWithallReplacement(
  @Body() body: any,
  @Headers('Authorization') auth: string
) {
  const token = auth?.split(' ')[1];
  return this.importClientService.exportWithallReplacement(body, token);
}

  @Post('insert_org_master')
  async insertOrgMaster(@Body() body: any, @Headers('Authorization') auth: any) {
    const token = auth.split(' ')[1];
    const keys: string[] = body.keys ?? [];
    await this.importClientService.insertOrgDataToPG(keys, token);
    return { message: 'org master, org matrix and security template inserted into PostgreSQL' };
  }


  @Post('insert_amd_keys')
  async insertAmdKeys(@Body() body: any, @Headers('Authorization') auth: any) {
    const token = auth?.split(' ')[1];   
    return await this.importClientService.insertAmdKeys(body,token);    
  }

  @Post('redis_sync')
  async redisSync(@Body() body: any, @Headers('Authorization') auth: any) {
    const token = auth?.split(' ')[1];   
    return await this.importClientService.redisSync(body,token);    
  }

  @Post('sendEmail')
  async sendEmailProcess(@Body() input) {
    // const token = auth?.split(' ')[1];            
    return await this.importClientService.sendEmailProcess(input,input.clientCode);
  }

}
