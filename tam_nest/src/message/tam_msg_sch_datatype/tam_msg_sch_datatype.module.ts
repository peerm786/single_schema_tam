import { Module } from '@nestjs/common';
import { DataTypeController } from './tam_msg_sch_datatype.controller';
import { DataTypeService } from './tam_msg_sch_datatype.service';

@Module({
  providers: [DataTypeService],
  controllers: [DataTypeController]
})
export class TamMsgSchDataTypeModule {}
