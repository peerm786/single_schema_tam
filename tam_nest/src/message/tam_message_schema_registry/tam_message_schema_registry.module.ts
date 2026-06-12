import { Module } from '@nestjs/common';
import { TamMessageSchemaRegistryService } from './tam_message_schema_registry.service';
import { TamMessageSchemaRegistryController } from './tam_message_schema_registry.controller';

@Module({
  providers: [TamMessageSchemaRegistryService],
  controllers: [TamMessageSchemaRegistryController]
})
export class TamMessageSchemaRegistryModule {}
