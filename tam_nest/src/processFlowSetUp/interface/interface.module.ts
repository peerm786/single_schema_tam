import { Module } from "@nestjs/common";
import { InterfaceService } from "./interface.service";
import { InterfaceController } from "./interface.controller";
import { CdcApprovalAccessCheckService } from "src/cdcApprovalAccessCheck";
import { JwtService } from "@nestjs/jwt";
import { UsersService } from "src/tam_user_management/usersTable/users.service";
import { AppAgDetailsService } from "src/app-ag-details/app-ag-details.service";

@Module({
     imports: [],
     controllers: [InterfaceController],
     providers: [InterfaceService, JwtService, UsersService, CdcApprovalAccessCheckService, AppAgDetailsService]
})
export class InterfaceModule { }

