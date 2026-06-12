import { Module } from "@nestjs/common";
import { HandlerService } from "./handler.service";
import { HandlerController } from "./handler.controller";
import { JwtService } from "@nestjs/jwt";
import { CdcApprovalAccessCheckService } from "src/cdcApprovalAccessCheck";
import { UsersService } from "src/tam_user_management/usersTable/users.service";
import { AppAgDetailsService } from "src/app-ag-details/app-ag-details.service";

@Module({
     imports: [],
     controllers: [HandlerController],
     providers: [HandlerService, JwtService, UsersService, CdcApprovalAccessCheckService, AppAgDetailsService]
})
export class handlerModule { }

