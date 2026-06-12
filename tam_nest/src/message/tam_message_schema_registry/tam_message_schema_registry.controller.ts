import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, Req } from '@nestjs/common';
import { TamMessageSchemaRegistryService } from './tam_message_schema_registry.service';
import { CreateTamMessageSchemaRegistryDto } from './dto/tam_message_schema_registry.create.dto';
import { UpdateTamMessageSchemaRegistryDto } from './dto/tam_message_schema_registry.update.dto';
import { QueryMsgSchemaRegistryDto } from './dto/query-msg-schema-registry.dto';

@Controller('tam_message_schema_registry')
export class TamMessageSchemaRegistryController {

 constructor(private readonly service: TamMessageSchemaRegistryService) {}   

@Post()
create(@Req() req:any, @Body() dto: CreateTamMessageSchemaRegistryDto) {
  const token = req.headers.authorization.split(' ')[1];
  return this.service.create(token, dto);
}

@Get()
findAll(@Req() req:any, @Query() query:QueryMsgSchemaRegistryDto) {
  const token = req.headers.authorization.split(' ')[1]
  return this.service.findAll(token, query);
}

@Patch(':id')
update(
  @Param('id', ParseIntPipe) id: number,
  @Body() dto: UpdateTamMessageSchemaRegistryDto,
) {
  return this.service.update(BigInt(id), dto);
}

@Delete(':id')
remove(@Param('id') id: string) {
  return this.service.remove(BigInt(id));
}
}
