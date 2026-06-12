import { Module } from '@nestjs/common';
import { TamProductDataSchemaController } from './tam-product-data-schema.controller';
import { TamProductDataSchemaService } from './tam-product-data-schema.service';


@Module({
  controllers: [TamProductDataSchemaController],
  providers: [TamProductDataSchemaService],
})
export class TamProductDataSchemaModule {}
