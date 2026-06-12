import { Module } from '@nestjs/common';
import {  VgphCommunicationTemplateController } from './communication_template.controller';
import { CommunicationTemplateService } from './communication_template.service';
import { JwtService } from '@nestjs/jwt';
import { CdcApprovalAccessCheckService } from 'src/cdcApprovalAccessCheck';
import { UsersService } from 'src/tam_user_management/usersTable/users.service';
// import { PrismaService } from 'src/prisma.service';

@Module({
  controllers: [VgphCommunicationTemplateController],
  providers: [CommunicationTemplateService, JwtService, UsersService, CdcApprovalAccessCheckService]
})
export class CommunicationTemplateModule {}
