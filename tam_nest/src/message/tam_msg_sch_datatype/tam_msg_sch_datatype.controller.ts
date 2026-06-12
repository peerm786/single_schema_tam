import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
// import { DataTypeService } from './data-type.service';
import { CreateDataTypeDto } from './dto/create-data-type.dto';
import { UpdateDataTypeDto } from './dto/update-data-type.dto';
import { QueryDataTypeDto } from './dto/query-data-type.dto';
import { DataTypeService } from './tam_msg_sch_datatype.service';

// @ApiTags('Data Types')
@Controller('message_data_types')
export class DataTypeController {
  constructor(private readonly dataTypeService: DataTypeService) {}

  // POST /data-types
  @Post()
  // @ApiOperation({ summary: 'Create a new data type' })
  // @ApiResponse({ status: 201, description: 'Created successfully' })
  // @ApiResponse({ status: 409, description: 'Name already exists' })
  create(@Body() dto: CreateDataTypeDto) {
    return this.dataTypeService.create(dto);
  }

  // POST /data-types/bulk
  @Post('bulk')
  // @ApiOperation({ summary: 'Bulk create data types (skips duplicates)' })
  // @ApiBody({ type: [CreateDataTypeDto] })
  // @ApiResponse({ status: 201, description: 'Bulk insert result' })
  bulkCreate(@Body() dtos: CreateDataTypeDto[]) {
    return this.dataTypeService.bulkCreate(dtos);
  }

  // GET /data-types
  @Get()
  // @ApiOperation({ summary: 'List all data types with pagination & filters' })
  // @ApiResponse({ status: 200, description: 'Paginated list' })
  findAll(@Req() req:any, @Query() query: QueryDataTypeDto) {
    const token = req.headers.authorization.split(' ')[1]
    return this.dataTypeService.findAll(token, query);
  }

  // GET /data-types/by-name/:name
  @Get('by_name/:name')
  // @ApiOperation({ summary: 'Find a data type by ISO name' })
  // @ApiParam({ name: 'name', example: 'Max35Text' })
  // @ApiResponse({ status: 200, description: 'Found' })
  // @ApiResponse({ status: 404, description: 'Not found' })
  findByName(@Param('name') name: string) {
    return this.dataTypeService.findByName(name);
  }

  // GET /data-types/:id
  @Get(':id')
  // @ApiOperation({ summary: 'Find a data type by ID' })
  // @ApiParam({ name: 'id', example: 1 })
  // @ApiResponse({ status: 200, description: 'Found' })
  // @ApiResponse({ status: 404, description: 'Not found' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.dataTypeService.findOne(BigInt(id));
  }

  // PATCH /data-types/:id
  @Patch(':id')
  // @ApiOperation({ summary: 'Update a data type by ID' })
  // @ApiParam({ name: 'id', example: 1 })
  // @ApiResponse({ status: 200, description: 'Updated' })
  // @ApiResponse({ status: 404, description: 'Not found' })
  // @ApiResponse({ status: 409, description: 'Name conflict' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDataTypeDto,
  ) {
    return this.dataTypeService.update(BigInt(id), dto);
  }

  // DELETE /data-types/:id
  // @HttpCode(HttpStatus.OK)
  // @ApiOperation({ summary: 'Delete a data type by ID' })
  // @ApiParam({ name: 'id', example: 1 })
  // @ApiResponse({ status: 200, description: 'Deleted' })
  // @ApiResponse({ status: 404, description: 'Not found' })
  @Delete(':id')
  remove(@Param('id') id: string) {
    const parsedId = Number(id);

    if (isNaN(parsedId)) {
      throw new Error('Invalid ID'); // you can use BadRequestException if needed
    }

    return this.dataTypeService.remove(parsedId);
  }

  @Get('search')
  async searchSchema(
    @Req() req: any, @Query('app') app: string,
    @Query('product') product?: string,
    @Query('search') search?: string, @Query('limit') limit?: string,
  ) {
    const token = req.headers.authorization.split(' ')[1];
    return this.dataTypeService.searchSchema(token, app, product, search, limit ? Number(limit) : undefined);
  }
}