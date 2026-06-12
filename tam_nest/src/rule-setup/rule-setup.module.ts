import { Module } from "@nestjs/common";
import { RuleSetupController } from "./rule-setup.controller";
import { RuleSetupService } from "./rule-setup.service";
import { JwtService } from "@nestjs/jwt";
import { CdcApprovalAccessCheckService } from "src/cdcApprovalAccessCheck";
import { RedisService } from "src/redisService";
import { UsersService } from "src/tam_user_management/usersTable/users.service";
import { AppAgDetailsService } from "src/app-ag-details/app-ag-details.service";

@Module({
  controllers: [RuleSetupController],
  providers: [RuleSetupService, JwtService, UsersService, CdcApprovalAccessCheckService, RedisService , AppAgDetailsService],

})
export class RuleSetupModule { }