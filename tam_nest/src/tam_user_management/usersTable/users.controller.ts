import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { UsersService } from './users.service';
import type { FastifyRequest } from 'fastify';
import { MultipartValue } from '@fastify/multipart';
import { CreateUserDataDto } from './dto/create-user-data.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  @Get('getUserList')
  async getUserList(@Req() req) {
    return await this.userService.getUserList();
  }

  @Post('createUser')
  async postUser(@Body() data: CreateUserDataDto) {
    return await this.userService.createUser(data);
  }

  @Post('login')
  async userLogin(@Body() loginDetails: any) {
    return await this.userService.userLogin(loginDetails);
  }

  @Get('introspect')
  async introspect(@Req() req) {
    return await this.userService.introspect(req.headers);
  }

  @Get('getByUser')
  async getByIdUser(@Req() request: any) {
    const token = request.headers.authorization.split(' ')[1];
    return await this.userService.getByIdUser(token);
  }

  @Patch('updateUser')
  async updateUser(@Req() request: any, @Body() data: any) {
    const token = request.headers.authorization.split(' ')[1];
    return await this.userService.updateUser(token, data);
  }

  @Patch('updateUser/:id')
  async updateUserById(
    @Req() request: any,
    @Param('id') id: string,
    @Body() data: any,
  ) {
    const token = request.headers.authorization.split(' ')[1];
    return await this.userService.updateUserById(id, data);
  }

  @Delete('deleteUsers')
  async deleteUsers(@Query() query) {
    const { userIdList } = query;
    const ids = JSON.parse(userIdList);
    return await this.userService.deleteusers(ids);
  }

  @Post('resetPassword')
  async resetPassword(@Req() request: any, @Body() data: any) {
    const token = request.headers.authorization.split(' ')[1];
    return await this.userService.resetPassword(token, data);
  }

 @Post('upload')
 @HttpCode(201) 
async uploadImage(@Req() request: FastifyRequest) {
  const parts = request.parts();
  let fileBuffer: Buffer | undefined;
  let originalFilename = '';
  let bucketFoldername = '';
  let folderPath = '';
  let filename = '';

  const fileParts: any[] = [];
  const fieldParts: any[] = [];

  for await (const part of parts) {
    if (part.type === 'file') {
      fileParts.push(part);
    } else {
      fieldParts.push(part);
    }
  }
 
  for (const field of fieldParts) {
    if (field.fieldname === 'bucketFoldername') bucketFoldername = field.value;
    if (field.fieldname === 'folderPath') folderPath = field.value;
    if (field.fieldname === 'filename') filename = field.value;
  }
  
  for (const part of fileParts) {
    originalFilename = part.filename;
    fileBuffer = await part.toBuffer();
  }

  if (!fileBuffer) {
    throw new BadRequestException('No file uploaded');
  }

  const imageUrl = await this.userService.uploadImage(
    fileBuffer,
    originalFilename,
    bucketFoldername,
    folderPath,
    filename,
  );
  return { imageUrl };
}
}
