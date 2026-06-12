import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { RedisService } from 'src/redisService';

// import { MongoService } from 'src/logsDetails/mongoService';
import { ImportClientController } from './import.controller';
// import { ImportClientService } from './import.service';
// import { EnvData } from 'src/envData/envData.service';
import { ImportClientService } from './import.service';

@Module({
  controllers: [ImportClientController],
  providers: [RedisService, JwtService, ConfigService, ImportClientService],
  exports: [ImportClientService],
})
export class ImportClientModule {}
