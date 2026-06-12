
import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Req, Headers, DefaultValuePipe, ParseIntPipe } from '@nestjs/common';
import { FlowService } from './flow.service';
import { Create_flowDto } from './dto/Createvgph_flow.dto';
import type { TableName } from 'src/utility/utility';


@Controller('flow')
export class FlowController {
  constructor(private readonly flowService: FlowService) { }

  @Get("getFlow")
  async getFlow(
    @Req() req: any,
  ) {
    const token = req.headers.authorization.split(' ')[1];
    return {
      token
    };
  }

  //CREATE
  @Post('createFlow')
  create(@Req() req: any, @Query('tableName') tableName: string, @Body() dto: Create_flowDto) {
    const token = req.headers.authorization.split(' ')[1];
    return this.flowService.create(token, tableName, dto);
  }

  @Get('getAllFlow')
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
    return this.flowService.findAll(token, tableName, search, page, limit, app, product);
  }

  // GET ONE
  @Get('getOneFlow/:id')
  findOne(@Param('id') id: string) {
    return this.flowService.findOne(Number(id));
  }

  //UPDATE
  @Patch('updateFlow')
  async update(@Body() body, @Req() req: any) {
    const token = req.headers.authorization.split(' ')[1];
    const { tableName, data, username, recordId, remarks } = body;
    return await this.flowService.update(
      token,
      tableName,
      data,      // ✅ data first
      username,  // ✅ username second
      remarks
    );
  }

  // DELETE
  @Delete('deleteFlow/:id')
  remove(@Param('id') id: string) {
    return this.flowService.remove(Number(id));
  }

  @Get('search')
  async handlerCodeSearch(
    @Req() req: any, @Query('app') app: string,
    @Query('product') product?: string,
    @Query('search') search?: string, @Query('limit') limit?: string
  ) {
    const token = req.headers.authorization.split(' ')[1];
    return this.flowService.search(token, app, product as string, search, limit ? Number(limit) : undefined);
  }
}