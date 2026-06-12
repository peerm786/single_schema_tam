// dto/update-tam-msg-sch-field-mapping.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateTamMsgSchFieldMappingDto } from './create-tam-msg-sch-field-mapping.dto';

export class UpdateTamMsgSchFieldMappingDto extends PartialType(CreateTamMsgSchFieldMappingDto) {}