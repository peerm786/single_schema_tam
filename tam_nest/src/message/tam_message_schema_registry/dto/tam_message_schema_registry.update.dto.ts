import { PartialType } from '@nestjs/mapped-types';
import { CreateTamMessageSchemaRegistryDto } from './tam_message_schema_registry.create.dto';

export class UpdateTamMessageSchemaRegistryDto
  extends PartialType(CreateTamMessageSchemaRegistryDto) {}