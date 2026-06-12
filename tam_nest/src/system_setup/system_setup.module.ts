import { Module } from '@nestjs/common';
import { VgphSystemSetupController } from './system_setup.controller';
import { VgphSystemSetupService } from './system_setup.service';
import { RedisService } from 'src/redisService';
import { JwtService } from '@nestjs/jwt';
import { CdcApprovalAccessCheckService } from 'src/cdcApprovalAccessCheck';
import { UsersService } from 'src/tam_user_management/usersTable/users.service';
import { AppAgDetailsService } from 'src/app-ag-details/app-ag-details.service';

@Module({
  controllers: [VgphSystemSetupController],
  providers: [VgphSystemSetupService, RedisService, JwtService, UsersService, CdcApprovalAccessCheckService, AppAgDetailsService]
})
export class SystemSetupModule { }
