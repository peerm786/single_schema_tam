import { Module } from '@nestjs/common';
import { AmdKeysController } from './amd_keys.controller';
import { AmdKeysService } from './amd_keys.service';

@Module({
  controllers: [AmdKeysController],
  providers: [AmdKeysService]
})
export class AmdKeysModule {}
