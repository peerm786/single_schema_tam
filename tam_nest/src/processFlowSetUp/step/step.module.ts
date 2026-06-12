import { Module } from "@nestjs/common";
import { StepController } from "./step.controller";
import { StepService } from "./step.service";
import { JwtService } from "@nestjs/jwt";
import { CdcApprovalAccessCheckService } from "src/cdcApprovalAccessCheck";
import { UsersService } from "src/tam_user_management/usersTable/users.service";
import { AppAgDetailsService } from "src/app-ag-details/app-ag-details.service";

@Module({
     imports: [],
     controllers: [StepController],
     providers: [StepService, JwtService, UsersService, CdcApprovalAccessCheckService, AppAgDetailsService]
})
export class StepModule { }

