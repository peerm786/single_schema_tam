import { Module } from "@nestjs/common";
import { ProcessController } from "./process.controller";
import { ProcessService } from "./process.service";
import { JwtService } from "@nestjs/jwt";
import { CdcApprovalAccessCheckService } from "src/cdcApprovalAccessCheck";
import { UsersService } from "src/tam_user_management/usersTable/users.service";
import { AppAgDetailsService } from "src/app-ag-details/app-ag-details.service";

@Module({
     imports: [],
     controllers: [ProcessController],
     providers: [ProcessService, JwtService, UsersService, CdcApprovalAccessCheckService, AppAgDetailsService]
})
export class ProcessModule { }

