import {
  Controller,
  Get,
  Put,
  Delete,
  Param,
  Body,
  Headers,
  ParseIntPipe,
  Post,
  Query,
  DefaultValuePipe
} from "@nestjs/common";
import { RuleSetupService } from "./rule-setup.service";
import type { TableName } from "src/utility/utility";

@Controller("rule-setup")
export class RuleSetupController {
  constructor(private readonly ruleSetupService: RuleSetupService) { }

  @Get("/list")
  getRuleSetupList(
    @Headers("authorization") token: string,
    @Query("page") page?: number,
    @Query("limit") limit?: number,
  ) {
    return this.ruleSetupService.getRuleSetupList(
      token,
      Number(page) || 1,
      Number(limit) || 10,
    );
  }

  @Get("getall")
  getAllRuleSetup(
    @Headers("authorization") auth: string,
    @Query('tableName') tableName: TableName,
    @Query('search') search?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number,
    @Query('app') app?: string,
    @Query('product') product?: string

  ) {
    const token = auth?.split(" ")[1];
    return this.ruleSetupService.getAllRuleSetup(token, tableName, search, page, limit, app, product);
  }


  @Put(":id")
  updateRuleSetup(
    @Param("id", ParseIntPipe) id: number,
    @Query("tableName") tableName: TableName,
    @Body() body: any,
    @Headers("authorization") auth: string,
  ) {
    const token = auth?.split(" ")[1];
    const { data, username, remarks } = body;
    return this.ruleSetupService.updateRuleSetup(id, data, token, tableName, username, remarks);
  }

  @Get(":id")
  getRuleSetupById(
    @Param("id", ParseIntPipe) id: number,
    @Headers("authorization") auth: string,
    @Query("tableName") tableName: TableName,
  ) {
    const token = auth?.split(" ")[1];

    return this.ruleSetupService.getRuleSetupById(
      id,
      token,
      tableName
    );
  }

  @Delete(":id")
  deleteRuleSetup(
    @Param("id", ParseIntPipe) id: number,
    @Headers("authorization") auth: string,
  ) {
    const token = auth?.split(" ")[1];
    return this.ruleSetupService.deleteRuleSetup(id, token);
  }

  @Post("createrule")
  createRuleSetup(@Body() body: any, @Headers("authorization") auth: string, @Query('tableName') tableName: string) {
    const token = auth?.split(" ")[1];
    return this.ruleSetupService.createRuleSetup(body, token, tableName);
  }

  @Post("create")
  createRule(@Body() body: any, @Headers("authorization") auth: string, @Query('tableName') tableName: string) {
    const token = auth?.split(" ")[1];
    return this.ruleSetupService.createRule(body, token, tableName);
  }

}