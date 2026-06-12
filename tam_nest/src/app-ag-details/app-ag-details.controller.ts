import {
  Controller,
  Post,
  Body,
  Get,
  Delete,
  Query,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiBody } from '@nestjs/swagger';
import { AppAgDetailsService } from './app-ag-details.service';

@Controller()
@ApiTags('app-ag-details')
export class AppAgDetailsController {
  constructor(private readonly appAgDetailsService: AppAgDetailsService) {}

  @Post('getappagdetails')
  @ApiBody({
    schema: {
      properties: {
        key: {
          type: 'string',
          example:
            'CK:TGA:FNGK:SETUP:FNK:SF:CATK:TENANT:AFGK:CI003:AFK:PROFILE:AFVK:v1:tpc',
        },
      },
      required: ['key'],
    },
  })
  async getAppAgDetails(@Body() body: { key: string }) {
    return this.appAgDetailsService.getAppAgDetails(body.key);
  }

  @Post('getAllArtifactWithVersion')
  async getAllArtifactWithVersion(@Body() input) {
    return this.appAgDetailsService.getAllArtifactWithVersion(input);
  }

  @Get('getAppearanceData')
  async getAppearanceData(@Query() payload) {
    const { tenant, appGrpCode, appCode, _token } = payload;
    return this.appAgDetailsService.getAppearanceData(
      tenant,
      appGrpCode,
      appCode,
      _token,
    );
  }

  @Delete('delete_asset')
  async deleteAsset(@Body() hdrs) {
    const { url } = hdrs;
    return await this.appAgDetailsService.deleteAsset(url);
  }

  @Get('get-Objects')
  async getObjects(@Req() req) {
    const { bucket, path, type } = req.headers;
    return await this.appAgDetailsService.getObjects(bucket, path, type);
  }

  @Get('getTenantInfo')
  async getTenantProfile(@Query() payload) {
    const { tenant } = payload;
    return await this.appAgDetailsService.getTenantProfile(tenant);
  }
}
