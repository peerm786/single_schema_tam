
import { Controller, Get, Post, Body, Patch, Param, Delete, Req, Query, DefaultValuePipe, ParseIntPipe, Headers } from '@nestjs/common';
import { StepService } from './step.service';
import { Create_stepDto } from './dto/Createvgph_step.dto';
import type { TableName } from 'src/utility/utility';



@Controller('step')
export class StepController {
  constructor(private readonly service: StepService) { }

  @Post('createStep')
  create(@Req() req: any, @Query('tableName') tableName: string, @Body() dto: Create_stepDto) {
    const token = req.headers.authorization.split(' ')[1];
    return this.service.create(token, tableName, dto);
  }

  @Get('getAllStep')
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

  // 🔥 GET BY FLOW
  @Get('findByFlow/:flow_code')
  findByFlow(@Param('flow_code') flow_code: string) {
    return this.service.findByFlow(flow_code);
  }

  // GET ONE
  @Get('getOne/:id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(Number(id));
  }

  // UPDATE
  @Patch('updateStep')
  async update(@Body() body, @Req() req: any) {
    const token = req.headers.authorization.split(' ')[1];
    const { tableName, data, username, remarks } = body; //recordId
    return await this.service.update(
      token,
      tableName,
      data,      // ✅ data first
      username,  // ✅ username second
      //recordId,  // ✅ recordId third
      remarks
    );
  }

  // DELETE
  @Delete('deleteStep/:id')
  remove(@Param('id') id: string) {
    return this.service.remove(Number(id));
  }

  @Get('search')
  async searchSchema(
    @Req() req: any, @Query('app') app: string,
    @Query('product') product?: string,
    @Query('search') search?: string, @Query('limit') limit?: string
  ) {
    const token = req.headers.authorization.split(' ')[1];
    return this.service.searchSchema(token, app, product as string, search, limit ? Number(limit) : undefined);
  }
}