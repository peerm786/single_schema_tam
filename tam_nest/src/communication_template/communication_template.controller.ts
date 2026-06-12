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
  UnauthorizedException,
} from '@nestjs/common';
import { CommunicationTemplateService } from './communication_template.service';
import { Create_communication_templateDto } from './dto/Createvgph_communication_template.dto';
import type { TableName } from 'src/utility/utility';

@Controller('communication_template')
export class VgphCommunicationTemplateController {
  constructor(private readonly service: CommunicationTemplateService) {}

  // ✅ CREATE
  @Post('createComTemp')
  create(@Body() dto: Create_communication_templateDto, @Req() req: any, @Query('tableName') tableName: string,) {
    const token = req.headers.authorization.split(' ')[1];
    return this.service.create(dto, token, tableName);
  }

  // ✅ GET ALL
  // @Get('getAllComTemp')
  // findAll(
  //   @Req() req: any,
  //   @Query('search') search?: string,
  //   @Query('type') type?: string,
  //   @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
  //   @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number,  
  //   @Query('app') app?: string,
  //   @Query('product') product?: string
  // ) {
  //   // const token = req.headers.authorization.split(' ')[1];
  //   return this.service.findAll('token', search, type, page, limit, app, product);
  // }
 @Get('getAllComTemp')
  findAll(
    @Req() req: any,
    @Query('tableName') tableName: TableName,
    @Query('search') search?: string,
    @Query('type') type?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number,  
    @Query('app') app?: string,
    @Query('product') product?: string
  ) {
    const token = req.headers.authorization.split(' ')[1];
    return this.service.findAll(token, tableName, search, type, page, limit, app, product);
  }

  // ✅ GET ONE
  @Get('getOneComTemp/:id')
  findOne(@Param('id') id: string, @Req() req?: any) {
    // const token = req.headers.authorization.split(' ')[1];
    return this.service.findOne(BigInt(id), 'token');
  }

  // ✅ UPDATE
  // @Patch('updateComTemp/:id')
  // update(
  //   @Param('id') id: string,
  //   @Body() dto: Update_communication_templateDto,
  //   @Req() req: any,
  // ) {
  //   // const token = req.headers.authorization.split(' ')[1];
  //   return this.service.update(BigInt(id), dto, 'token');
  // }

@Patch('updateComTemp/:id')
update(
  @Param('id') id: string,
  @Body() body: any,
  @Req() req: any
) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    throw new UnauthorizedException("Authorization header missing");
  }

  const token = authHeader.split(' ')[1];

  const { tableName, username, remarks, ...dto } = body;

  return this.service.update(
    BigInt(id),
    dto,
    token,
    tableName,
    username,
    remarks
  );
}

  // ✅ DELETE
  @Delete('deleteComTemp/:id')
  remove(@Param('id') id: string, @Req() req: any) {
    // const token = req.headers.authorization.split(' ')[1];
    return this.service.remove(BigInt(id), 'token');
  }
}
