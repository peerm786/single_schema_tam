import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Headers,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { TamMessageSchemaFieldConstraintService } from './tam_message_schema_field_constraints.service';

@Controller('tam_msg_sch_field_constraint')
export class TamMessageSchemaFieldConstraintController {
  constructor(private readonly service: TamMessageSchemaFieldConstraintService) {}

  @Post()
  create(@Body() body: any, @Headers('authorization') auth: string) {
    const token = auth?.split(' ')[1];
    return this.service.create(body, token);
  }

  @Get()
  findAll(
    @Headers('authorization') auth: string,
    @Query('search') search?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number,
    @Query('app') app?: string,
    @Query('product') product?: string,
    @Query('field_id') fieldId?: string,
    @Query('schema_id') schemaId?: string,
  ) {
    const token = auth?.split(' ')[1];
    return this.service.findAll(token, search, page, limit, app, product, fieldId, schemaId);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Headers('authorization') auth: string,
  ) {
    const token = auth?.split(' ')[1];
    return this.service.findOne(BigInt(id), token);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: any,
    @Headers('authorization') auth: string,
  ) {
    const token = auth?.split(' ')[1];
    return this.service.update(BigInt(id), body, token);
  }

  @Delete(':id')
  remove(
    @Param('id') id: string,
    @Headers('authorization') auth: string,
  ) {
    const token = auth?.split(' ')[1];
    return this.service.remove(BigInt(id), token);
  }
}
