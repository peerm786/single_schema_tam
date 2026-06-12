import { Module } from '@nestjs/common';
import { OprMatrixController } from './op_matrix.controller';
import { OprMatrixService } from './opr_matrix.service';
import { JwtService } from '@nestjs/jwt';

@Module({
  controllers: [OprMatrixController],
  providers: [OprMatrixService, JwtService],
})
export class OprMatrixModule { }
