import { Global, Module } from "@nestjs/common";
import { TenantPrismaService } from "./prisma.service";
import { TenantContextService } from "./tenant-context.service";

@Global()
@Module({
    providers: [TenantPrismaService, TenantContextService],
    exports: [TenantPrismaService, TenantContextService],
})
export class PrismaModule { }