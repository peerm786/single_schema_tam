
import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Req, Headers, DefaultValuePipe, ParseIntPipe } from '@nestjs/common';
import { Create_handlerDto } from './dto/Createvgph_handler.dto';
import { HandlerService } from './handler.service';
import type { TableName } from 'src/utility/utility';

@Controller('handler')
export class HandlerController {
  constructor(private readonly handlerService: HandlerService) { }

  //CREATE
  @Post('createHandler')
  create(@Req() req: any, @Query('tableName') tableName: string, @Body() dto: Create_handlerDto) {
    const token = req.headers.authorization.split(' ')[1];
    return this.handlerService.create(token, tableName, dto);
  }

  @Get('getAllHandler')
  findAll(
    @Headers("authorization") auth: string,
    @Query('tableName') tableName: TableName,
    @Query('search') search?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number,
    @Query('tenant') tenant?: string,
    @Query('ag') ag?: string,
    @Query('app') app?: string,
    @Query('product') product?: string
  ) {
    const token = auth?.split(" ")[1];
    return this.handlerService.findAll(token, tableName, search, page, limit, app, product);
  }

  // GET ONE
  @Get('getOneHander/:id')
  findOne(@Param('id') id: string) {
    return this.handlerService.findOne(Number(id));
  }

  // UPDATE
  @Patch('updateHandler')
  async update(@Body() body, @Req() req: any) {
    const token = req.headers.authorization.split(' ')[1];
    const { tableName, data, username, recordId, remarks } = body;
    return await this.handlerService.update(
      token,
      tableName,
      data,      // ✅ data first
      username,  // ✅ username second
      recordId,  // ✅ recordId third
      remarks
    );
  }

  // DELETE
  @Delete('deleteHandler/:id')
  remove(@Param('id') id: string) {
    return this.handlerService.remove(Number(id));
  }

  @Get('search')
  async handlerCodeSearch(
    @Req() req: any, @Query('app') app: string,
    @Query('product') product?: string,
    @Query('search') search?: string, @Query('limit') limit?: string
  ) {
    const token = req.headers.authorization.split(' ')[1];
    return this.handlerService.search(token, app, product as string, search, limit ? Number(limit) : undefined);
  }
}