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
  Req,
} from '@nestjs/common';
import { TamMessageSchemaService } from './tam_message_schema.service';

@Controller('tam_msg_sch')
export class TamMessageSchemaController {
  constructor(private readonly service: TamMessageSchemaService) {}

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
  ) {
    const token = auth?.split(' ')[1];
    return this.service.findAll(token, search, page, limit, app, product);
  }

  @Get('search')
  async searchSchema(
    @Req() req: any, @Query('app') app: string,
    @Query('product') product?: string,
    @Query('search') search?: string, @Query('limit') limit?: string,
  ) {
    const token = req.headers.authorization.split(' ')[1];
    return this.service.searchSchema(token, app, product, search, limit ? Number(limit) : undefined);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Headers('authorization') auth: string) {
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
  remove(@Param('id') id: string, @Headers('authorization') auth: string) {
    const token = auth?.split(' ')[1];
    return this.service.remove(BigInt(id), token);
  }

  @Get('getALLDataForXml')
  getALLDataForXml(
    @Headers('authorization') auth: string,
    @Query('id') id: string,
  ) {
    const token = auth?.split(' ')[1];
    return this.service.getALLDataForXml(BigInt(id), token);
  }
}
