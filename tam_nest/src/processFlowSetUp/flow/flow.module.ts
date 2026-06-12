import { Module } from "@nestjs/common";
import { FlowController } from "./flow.controller";
import { FlowService } from "./flow.service";
import { CdcApprovalAccessCheckService } from "src/cdcApprovalAccessCheck";
import { JwtService } from "@nestjs/jwt";
import { UsersService } from "src/tam_user_management/usersTable/users.service";
import { AppAgDetailsService } from "src/app-ag-details/app-ag-details.service";

@Module({
     imports: [],
     controllers: [FlowController],
     providers: [FlowService, JwtService, UsersService, CdcApprovalAccessCheckService, AppAgDetailsService]
})
export class FlowModule { }

