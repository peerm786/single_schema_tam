// =============================================================================
// src/cdc-table-config/cdc-table-config.controller.ts
// =============================================================================

import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { CDCTableConfigService } from './cdc_table_config.service';

@Controller('cdc-table-config')
export class CdcTableConfigController {
  constructor(private readonly cdcTableConfigService: CDCTableConfigService) {}

  // ---------------------------------------------------------------------------
  // GET /cdc-table-config
  // Returns all table CDC configurations
  // ---------------------------------------------------------------------------
  @Get()
  getAllCdcTableConfig() {
    return this.cdcTableConfigService.findAll();
  }

  // ---------------------------------------------------------------------------
  // GET /cdc-table-config/:tableName
  // Returns CDC config for a specific table
  // ---------------------------------------------------------------------------
  @Get(':tableName')
  getCdcTableConfig(@Param('tableName') tableName: string) {
    return this.cdcTableConfigService.findOne(tableName);
  }

  // ---------------------------------------------------------------------------
  // POST /cdc-table-config
  // Creates or updates CDC config for a table (upsert by table_name)
  // ---------------------------------------------------------------------------
  @Post()
  saveCdcTableConfig(@Body() data: any) {
    return this.cdcTableConfigService.createOrUpdate(data);
  }
}
