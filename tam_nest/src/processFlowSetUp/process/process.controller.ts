
import { Controller, Get, Post, Body, Patch, Param, Delete, Req, Query, DefaultValuePipe, ParseIntPipe, Headers, } from '@nestjs/common';

import { Create_processDto } from './dto/Createvgph_process.dto';
import { Update_processDto } from './dto/Updatevgph_process.dto';
import { ProcessService } from './process.service';
import type { TableName } from 'src/utility/utility';



@Controller('process')
export class ProcessController {
  constructor(private readonly service: ProcessService) { }

  @Post('createProcess')
  create(@Req() req: any, @Query('tableName') tableName: string, @Body() dto: Create_processDto) {
    const token = req.headers.authorization.split(' ')[1];
    return this.service.create(token, tableName, dto);
  }

  @Get('getAllProcess')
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
    return this.service.findAll(token, tableName, search, page, limit, app, product);
  }

  // GET ONE
  @Get('getOneProcess/:id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(Number(id));
  }

  // UPDATE
  @Patch('updateProcess')
  async update(@Body() body, @Req() req: any) {
    const token = req.headers.authorization.split(' ')[1];
    const { tableName, data, username, recordId, remarks } = body;
    return await this.service.update(
      token,
      tableName,
      data,      // ✅ data first
      username,  // ✅ username second
      recordId,  // ✅ recordId third
      remarks
    );
  }

  // DELETE
  @Delete('deleteProcess/:id')
  remove(@Param('id') id: string) {
    return this.service.remove(Number(id));
  }

  @Get('search')
  async searchSchema(
    @Req() req: any, @Query('app') app: string,
    @Query('product') product?: string,
    @Query('search') search?: string, @Query('limit') limit?: string,
  ) {
    const token = req.headers.authorization.split(' ')[1];
    return this.service.searchSchema(token, app, product as string, search, limit ? Number(limit) : undefined);
  }  
}