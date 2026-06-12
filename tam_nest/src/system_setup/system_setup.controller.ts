import { Body, Controller, Delete, Get, Param, Post, Patch, Req, Query, DefaultValuePipe, ParseIntPipe } from '@nestjs/common';
// import { Createvgph_system_setupDto } from './dto/Createvgph_system_setup.dto';
// import { Updatevgph_system_setupDto } from './dto/Updatevgph_system_setup.dto';
import { VgphSystemSetupService } from './system_setup.service';
import { Create_system_setupDto } from './dto/Createvgph_system_setup.dto';
import { Update_system_setupDto } from './dto/Updatevgph_system_setup.dto';
import type { TableName } from 'src/utility/utility';

@Controller('system_setup')
export class VgphSystemSetupController {
  constructor(private readonly service: VgphSystemSetupService) {}

  // ✅ CREATE

  @Post('createSystemSetUp')
  create(@Body() dto: Create_system_setupDto, @Req() req:any, @Query('tableName') tableName: string){
    const token = req.headers.authorization.split(' ')[1];
    return this.service.create(dto, token,tableName);
  }
 
  @Get('findAllSystemSetUp')
  findAll(@Req() req:any, @Query('tableName') tableName: TableName, @Query('search') search?: string ,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number, 
    @Query('app') app?: string,
    @Query('product') product?: string
  ){
    const token = req.headers.authorization.split(' ')[1]; 
    return this.service.findAll(token, tableName, search, page, limit, app, product);
  }

  // ✅ GET ONE
  @Get('findOneSystemSetUp/:id')
  findOne(@Param('id') id: string, @Req() req:any){
    // const token = req.headers.authorization.split(' ')[1]; 
    return this.service.findOne(BigInt(id), "token");
  }

  // ✅ UPDATE
  @Patch('updateSystemSetup/:id')
  update(
    @Param('id') id: string,
    @Body() body: any,
    @Req() req: any
  ) {
    const token = req.headers.authorization.split(' ')[1];
    const { tableName, data, username, remarks } = body;
    return this.service.update(BigInt(id), data, token, tableName, username, remarks);
  }

  // ✅ DELETE
  @Delete('deleteSystemSetup/:id')
  remove(@Param('id') id: string, @Req() req:any){
    // const token = req.headers.authorization.split(' ')[1]; 
    return this.service.remove(BigInt(id), "token");
  }

  @Post('getfieldsforkeys')
  // @ApiBody({
  //     schema: {
  //         properties: {
  //             key: {
  //                 type: "string",
  //                 example: "CK:CT005:FNGK:AF:FNK:DF-DST:CATK:V001:AFGK:VGPH001:AFK:DIC_FIELDS_OUTBOUND:AFVK:v1:NDP",
  //             },
  //         },
  //         required: ["key"],
  //     },
  // })
  async getfieldsforkeys(@Body() body: { key: string }) {
      return await this.service.getSytemSetupDataSet(body.key);
  }
  
  @Get("getSetupCode/:rule_id")
  async getSetupCode(
      @Param("rule_id") rule_id: string,
      @Query("page") page: string = "1",
      @Query("limit") limit: string = "20",
  ) {
      return this.service.getSetupCode(
          rule_id,
          Number(page),
          Number(limit)
      );
  }
}