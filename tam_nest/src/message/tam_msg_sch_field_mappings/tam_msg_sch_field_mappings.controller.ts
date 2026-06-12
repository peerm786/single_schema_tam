import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Req,
} from '@nestjs/common';
import { CreateTamMsgSchFieldMappingDto } from './dto/create-tam-msg-sch-field-mapping.dto';
import { UpdateTamMsgSchFieldMappingDto } from './dto/update-tam-msg-sch-field-mapping.dto';
import { TamMsgSchFieldMappingService } from './tam_msg_sch_field_mappings.service';
import { BadRequestException } from 'src/customException';

@Controller('tam_msg_sch_field_mapping')
export class TamMsgSchFieldMappingController {
  constructor(private readonly service: TamMsgSchFieldMappingService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateTamMsgSchFieldMappingDto) {
    const token = req.headers.authorization.split(' ')[1];
    return this.service.create(token, dto);
  }

  @Get()
  findAll(
    @Req() req: any,
    @Query('app') app: string,
    @Query('product') product: string,
    @Query('fieldId') fieldId: string,
    @Query('dataSchemaId') schemaId: string,
    @Query('direction') direction: 'OUTWARD' | 'INWARD' = 'OUTWARD',
  ) {
    const token = req.headers.authorization.split(' ')[1];
    const fieldIds = fieldId
      ? JSON.parse(fieldId).map((id: number) => BigInt(id))
      : [];
    return this.service.findAll(
      token,
      app,
      product,
      fieldIds,
      schemaId ? BigInt(schemaId) : undefined,
      direction,
    );
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTamMsgSchFieldMappingDto,
    @Req() req: any,
  ) {
    const token = req.headers.authorization.split(' ')[1];
    return this.service.update(+id, dto, token);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(+id);
  }
}
