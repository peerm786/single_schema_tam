
import { Controller, Get, Post, Body, Param, Delete, Patch, Req, Query, DefaultValuePipe, ParseIntPipe, Headers } from '@nestjs/common';
import { Create_interfaceDto } from './dto/Createvgph_interface.dto';
import { InterfaceService } from './interface.service';
import type { TableName } from 'src/utility/utility';



@Controller('interface')
export class InterfaceController {
  constructor(private readonly service: InterfaceService) { }

  @Post('createInterface')
  create(@Req() req: any, @Query('tableName') tableName: string, @Body() dto: Create_interfaceDto) {
    const token = req.headers.authorization.split(' ')[1];
    return this.service.create(token, tableName, dto);
  }

  @Get('getAllInterface')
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
  @Get('getOneInterface:id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(Number(id));
  }

  // UPDATE
  @Patch('updateInterface')
  async update(@Body() body, @Req() req: any) {
    const token = req.headers.authorization.split(' ')[1];
    const { tableName, data, username, recordId, remarks } = body;
    return await this.service.update(
      token,
      tableName,
      data,
      username,
      recordId,
      remarks
    );
  }

  // DELETE
  @Delete('deleteInterface/:id')
  remove(@Param('id') id: string) {
    return this.service.remove(Number(id));
  }
}