import { Body, Controller, Delete, Get, Patch, Post, Query, Req, UseGuards, DefaultValuePipe,  ParseIntPipe } from '@nestjs/common';
import { UserRolesService } from './user-roles.service';
import { CreateRolePermissionDto, GetRoleByIdDto, RolePermissionDto, UpdateMultiRoleMultiUserDTO } from './utility/utility';
import { JwtService } from '@nestjs/jwt';

@Controller('user-roles')
export class UserRolesController {
    constructor(
        private readonly userService: UserRolesService,
        private readonly jwtService: JwtService
    ) { }

    @Post('createPermission')
    async createPermission(@Body() fields: CreateRolePermissionDto) {
        const result = await this.userService.createRolePermission(fields)
        return result
    }

    @Get('getAllPermission')
    async getAllPermission(
        @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
        @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
        @Query('search') search?: string
    ) {
        return await this.userService.getAllRolePermissions(page, limit, search)
    }

    @Get("getRolePermissionByRoleId")
    async getRolePermissionByRoleId(@Req() request: any) {
        const token = request.headers.authorization.split(' ')[1];
        const decodedToken = this.jwtService.decode(token,{json: true});
        return await this.userService.getRolePermissionByRoleId(token);
    }

    @Patch('updatePermission')
    async updatePermission(@Body() data: RolePermissionDto) {
        return await this.userService.updateRolePermission(data)
    }

    @Delete('deletePermission')
    async deletePermission(@Query() query) {
        const { roleIdList } = query;

        let ids: number[];
        try {
            const parsed = JSON.parse(roleIdList); // "[2]" → [2]
            if (!Array.isArray(parsed)) {
                ids = [Number(parsed)]; // single number
            } else {
                ids = parsed.map((id) => Number(id)); // ensure numbers
            }
        } catch (error) {
            throw new Error("Invalid roleIdList format. Must be a JSON array of numbers.");
        }

        return await this.userService.deleteRolePermission(ids);
    }

    @Post('updateMultiRoleMultiUser')
    async updateMultiRoleMultiUser(@Body() data: UpdateMultiRoleMultiUserDTO[]) {
        return await this.userService.updateMultiRoleMultiUser(data)
    }
}

