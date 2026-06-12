import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { AmdKeysService } from './amd_keys.service';

@Controller('amd-keys')
export class AmdKeysController {
    constructor(private readonly amdKeysService: AmdKeysService) { }

@Get()
@Get()
async getByKeys(@Query('key') key: string) {
    return await this.amdKeysService.getByKey(key);
}

// @Get()
// async getByKeys(
//     @Query('columnName') columnName: string,
//     @Query('key') key: string
// ) {
//     return await this.amdKeysService.getByKey(columnName, key);
// }
}
