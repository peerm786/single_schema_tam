import { Module } from '@nestjs/common';
import { TamMessageSchemaFieldController } from './tam_message_schema_field.controller';
import { TamMessageSchemaFieldService } from './tam_message_schema_field.service';

@Module({
  controllers: [TamMessageSchemaFieldController],
  providers: [TamMessageSchemaFieldService],
})
export class TamMessageSchemaFieldModule {}
