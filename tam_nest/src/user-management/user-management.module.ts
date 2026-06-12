import { Module } from '@nestjs/common';

// import { PrismaService } from 'src/prisma.service';
import { UserManagementController } from './user-management.controller';
import { UserManagementService } from './user-management.service';
import { JwtModule } from '@nestjs/jwt';
import { RedisService } from 'src/redisService';
import { AppAgDetailsService } from 'src/app-ag-details/app-ag-details.service';

@Module({
  imports: [JwtModule.register({
    secret: process.env.JWT_SECRET,
    signOptions: { expiresIn: '1d' },
  })],
  controllers: [UserManagementController],
  providers: [UserManagementService, RedisService, AppAgDetailsService],
})
export class UserManagementModule { }