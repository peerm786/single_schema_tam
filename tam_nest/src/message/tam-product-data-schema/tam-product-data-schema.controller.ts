// import { Controller } from '@nestjs/common';

// @Controller('tam-product-data-schema')
// export class TamProductDataSchemaController {}

import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { TamProductDataSchemaService } from './tam-product-data-schema.service';
import { CreateTamProductDataSchemaDto } from './dto/CreateTamProductDataSchemaDto.dto ';
import { UpdateTamProductDataSchemaDto } from './dto/update-tam-product-data-schema.dto';


@Controller('tam-product-data-schema')
export class TamProductDataSchemaController {
  constructor(
    private readonly service: TamProductDataSchemaService,
  ) { }

  @Post()
  async create(@Req() req: any, @Body() dto: CreateTamProductDataSchemaDto) {
    const token = req.headers.authorization.split(' ')[1];
    return this.service.create(token, dto);
  }

  @Get()
  async findAll(
    @Req() req: any,
    @Query('search') search?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number,
    @Query('app') app?: string,
    @Query('product') product?: string) {
    const token = req.headers.authorization.split(' ')[1];
    return this.service.findAll(token, search, page, limit, app, product); //search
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

  @Get(":id")
  async getById(@Param('id') id: string,
    @Req() req: any) {
    const token = req.headers.authorization.split(' ')[1];
    return this.service.getById(BigInt(id), token)
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateTamProductDataSchemaDto,
    @Req() req: any
  ) {
    const token = req.headers.authorization.split(' ')[1];
    return this.service.update(BigInt(id), dto, token);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.service.remove(BigInt(id));
  }
}