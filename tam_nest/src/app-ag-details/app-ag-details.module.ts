import { Module } from "@nestjs/common";
import { AppAgDetailsController } from "./app-ag-details.controller";
import { AppAgDetailsService } from "./app-ag-details.service";
import { RedisService } from "src/redisService";

@Module({
  controllers: [AppAgDetailsController],
  providers: [AppAgDetailsService,RedisService],
})
export class AppAgDetailsModule {}
