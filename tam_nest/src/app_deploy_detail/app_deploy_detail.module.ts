import { Module } from '@nestjs/common';
import { AppDeployDetailController } from './app_deploy_detail.controller';
import { AppDeployDetailService } from './app_deploy_detail.service';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { CdcApprovalAccessCheckService } from 'src/cdcApprovalAccessCheck';
import { UserRolesService } from 'src/tam_user_management/user-roles/user-roles.service';
import { UsersService } from 'src/tam_user_management/usersTable/users.service';
import { AppAgDetailsService } from 'src/app-ag-details/app-ag-details.service';

@Module({
  imports: [JwtModule],
  controllers: [AppDeployDetailController],
  providers: [AppDeployDetailService, UserRolesService, UsersService, CdcApprovalAccessCheckService, JwtService, AppAgDetailsService]
})
export class AppDeployDetailModule { }
