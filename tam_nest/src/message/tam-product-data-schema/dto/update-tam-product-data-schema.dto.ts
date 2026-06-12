import { PartialType } from '@nestjs/mapped-types';
import { CreateTamProductDataSchemaDto } from './CreateTamProductDataSchemaDto.dto ';

export class UpdateTamProductDataSchemaDto extends PartialType(
  CreateTamProductDataSchemaDto,
) {}