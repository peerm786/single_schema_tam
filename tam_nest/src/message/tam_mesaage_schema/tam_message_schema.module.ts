import { Module } from '@nestjs/common';
import { TamMessageSchemaController } from './tam_ message_schema.controller';
import { TamMessageSchemaService } from './tam_message_schema.service';

@Module({
  controllers: [TamMessageSchemaController],
  providers: [TamMessageSchemaService],
})
export class TamMessageSchemaModule {}
