import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { RedisService } from 'src/redisService';
// import { CommonService } from 'src/common.Service';
// import { RuleService } from 'src/ruleService';
// import { CodeService } from 'src/codeService';
//  import { MongoService } from 'src/logsDetails/mongoClient';
import { ExportClientController } from './export.controller';
// import { ExportClientservice } from './export.service';
// import { EnvData } from 'src/envData/envData.service';
import { ExportClientservice } from './export.service';

@Module({
  controllers: [ExportClientController],
  providers: [RedisService, JwtService, ConfigService, ExportClientservice],
  exports: [ExportClientservice],
})
export class ExportClientModule {}
