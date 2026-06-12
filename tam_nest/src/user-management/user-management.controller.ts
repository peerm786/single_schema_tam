import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common';
import { UserManagementService } from './user-management.service';
import {
  EditTenantUserDto,
  PostTenantUserDto,
} from './dto/post-tenant-user.dto';
import { UpdateTenantUserDto } from './dto/update-tenant-user.dto';
import { CustomException } from 'src/customException';

@Controller('user-management')
export class UserManagementController {
  constructor(private readonly usermangementService: UserManagementService) {}

  @Get('users/getalluserProfile')
  async getallUsersProfile(
    @Req() request: any,
    @Query('tenant') tenant: string,
    @Query('ag') ag: string,
    @Query('app') app: string,
  ) {
    const token = request.headers.authorization?.split(' ')[1];

    return await this.usermangementService.getallUsersProfile(
      token,
      tenant,
      ag,
      app,
    );
  }

  @Get('users/getallusers')
  async getAllUsers(
    @Req() request: any,
    @Query('tenant') tenant: string,
    @Query('ag') ag: string,
    @Query('app') app: string,
    @Query('applicationTenantId') applicationTenantId: string,
  ) {
    const token = request.headers.authorization?.split(' ')[1];

    return await this.usermangementService.getAllUsers(
      token,
      tenant,
      ag,
      app,
      applicationTenantId,
    );
  }

  @Post('users/postuser')
  async createUser(
    @Req() request: any,
    @Body() body: PostTenantUserDto,
    @Query('tenant') tenant: string,
    @Query('ag') ag: string,
    @Query('app') app: string,
  ) {
    const token = request.headers.authorization?.split(' ')[1];

    return await this.usermangementService.createUser(
      token,
      body,
      tenant,
      ag,
      app,
    );
  }

  @Delete('users/deleteuser')
  async deleteUser(
    @Req() request: any,
    @Query('tenant') tenant: string,
    @Body('orgTuIds') orgTuIds: number[],
  ) {
    const token = request.headers.authorization?.split(' ')[1];

    if (!token) {
      throw new CustomException('Token is missing', 401);
    }

    return await this.usermangementService.deleteUser(token, tenant, orgTuIds);
  }

  @Put('users/update')
  async updateUser(
    @Req() request: any,
    @Body() body: EditTenantUserDto,
    @Query('tenant') tenant: string,
    @Query('orgTuId') orgTuId: number,
    @Query('ag') ag?: string,
    @Query('app') app?: string,
  ) {
    const token = request.headers.authorization?.split(' ')[1];

    return this.usermangementService.updateUser(
      token,
      tenant,
      Number(orgTuId),
      body,
      ag,
      app,
    );
  }

  @Get('users/getallTenantUser')
  async getAllTenantUser(@Req() request: any, @Query('tenant') tenant: string) {
    const token = request.headers.authorization?.split(' ')[1];

    return await this.usermangementService.getAllTenantUser(token, tenant);
  }
}
