import { Module } from '@nestjs/common';
import { TamMsgSchFieldMappingService } from './tam_msg_sch_field_mappings.service';
import { TamMsgSchFieldMappingController } from './tam_msg_sch_field_mappings.controller';
// import { TamMsgSchFieldMappingsController } from './tam_msg_sch_field_mappings.controller';
// import { TamMsgSchFieldMappingsService } from './tam_msg_sch_field_mappings.service';

@Module({  
  controllers: [TamMsgSchFieldMappingController],
  providers: [TamMsgSchFieldMappingService]
})
export class TamMsgSchFieldMappingsModule {}
