import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { JwtService } from '@nestjs/jwt';
import { AppAgDetailsService } from 'src/app-ag-details/app-ag-details.service';

@Module({
  imports: [],
  controllers: [UsersController],
  providers: [UsersService, JwtService, AppAgDetailsService]
})
export class UsersModule { }
