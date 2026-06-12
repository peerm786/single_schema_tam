import { Module } from '@nestjs/common';
import { ReleaseManagementController } from './release_management.controller';
import { ReleaseManagementService } from './release_management.service';
import { AppDeployDetailService } from 'src/app_deploy_detail/app_deploy_detail.service';
import { JwtService } from '@nestjs/jwt';
import { CdcApprovalAccessCheckService } from 'src/cdcApprovalAccessCheck';
import { UserRolesService } from 'src/tam_user_management/user-roles/user-roles.service';
import { UsersService } from 'src/tam_user_management/usersTable/users.service';
import { AppAgDetailsService } from 'src/app-ag-details/app-ag-details.service';

@Module({
  imports: [],
  controllers: [ReleaseManagementController],
  providers: [ReleaseManagementService, UsersService, UserRolesService, AppDeployDetailService, JwtService, CdcApprovalAccessCheckService, AppAgDetailsService]
})
export class ReleaseManagementModule { }
