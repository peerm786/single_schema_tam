import { Body, Controller, Post } from '@nestjs/common';
import { LogsService } from './logs.service';

@Controller('logs')
export class LogsController {

constructor(private readonly logService:LogsService) {}

@Post('expLog')
async getExceplogs(@Body() input): Promise<any> {  
    const { dpdKey,method } = input;
    //return await this.apiService.getTenantExceptionlogs(input)
    let result:any =  await this.logService.getMongoProcessLogs(input,'-TSL')
    if(dpdKey && method){
    result["dpdKey"] = dpdKey
    result["method"] = method        
    }
    return result
}

@Post('prcLog')
async getProcessLog(@Body() input): Promise<any> {
    const { dpdKey,method } = input;
    //return await this.apiService.getTenantPrcLogs(input);
    let result:any =  await this.logService.getMongoProcessLogs(input,'-TPL')
    if(dpdKey && method){
    result["dpdKey"] = dpdKey
    result["method"] = method        
    }
    return result
}

  @Post('getEngineLog')
  async GetEnginePrcExpLogs(@Body() input) {       
    if(!input?.type) throw 'Type is Required'    
    return await this.logService.getSeaWeedPrcExpLog(input,'-'+input.type);
  }
}
