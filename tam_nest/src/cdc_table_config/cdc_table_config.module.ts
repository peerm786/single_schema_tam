import { Module } from '@nestjs/common';
import { CdcTableConfigController } from './cdc_table_config.controller';
import { CDCTableConfigService } from './cdc_table_config.service';

@Module({
  controllers: [CdcTableConfigController],
  providers: [CDCTableConfigService],
})
export class CDCTableConfigModule { }
