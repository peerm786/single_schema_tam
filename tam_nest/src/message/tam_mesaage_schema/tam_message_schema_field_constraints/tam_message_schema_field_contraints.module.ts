import { Module } from '@nestjs/common';
import { TamMessageSchemaFieldConstraintController } from './tam_message_schema_field_constraints.controller';
import { TamMessageSchemaFieldConstraintService } from './tam_message_schema_field_constraints.service';

@Module({
  controllers: [TamMessageSchemaFieldConstraintController],
  providers: [TamMessageSchemaFieldConstraintService],
})
export class TamMessageSchemaFieldConstraintModule {}
