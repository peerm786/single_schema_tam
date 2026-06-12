import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';
import { UsersModule } from './tam_user_management/usersTable/users.module';
import { UserRolesModule } from './tam_user_management/user-roles/user-roles.module';
import { AppAgDetailsModule } from './app-ag-details/app-ag-details.module';
import { OprMatrixModule } from './opr/opr_matrix.module';
import { UserManagementModule } from './user-management/user-management.module';
import { ReleaseManagementModule } from './release_management/release_management.module';
import { RuleSetupModule } from './rule-setup/rule-setup.module';
import { SystemSetupModule } from './system_setup/system_setup.module';
import { InterfaceModule } from './processFlowSetUp/interface/interface.module';
import { ProcessModule } from './processFlowSetUp/process/process.module';
import { FlowModule } from './processFlowSetUp/flow/flow.module';
import { handlerModule } from './processFlowSetUp/handler/handler.module';
import { StepModule } from './processFlowSetUp/step/step.module';
import { AppDeployDetailModule } from './app_deploy_detail/app_deploy_detail.module';
import { TamMessageSchemaModule } from './message/tam_mesaage_schema/tam_message_schema.module';
import { TamMsgSchDataTypeModule } from './message/tam_msg_sch_datatype/tam_msg_sch_datatype.module';
import { TamMsgSchFieldMappingsModule } from './message/tam_msg_sch_field_mappings/tam_msg_sch_field_mappings.module';
import { TamProductDataSchemaModule } from './message/tam-product-data-schema/tam-product-data-schema.module';
import { LogsModule } from './logsDetails/logs.module';
import { CDCTableConfigModule } from './cdc_table_config/cdc_table_config.module';
import { SchedulerJobModule } from './scheduler/sch_scheduled_job/sch_scheduled_job.module';
import { SchedulerTemplateModule } from './scheduler/sch_job_template/sch_job_template.module';
import { ImportClientModule } from './import/import.module';
import { ExportClientModule } from './export/export.module';
import { PrismaModule } from 'prisma/prisma.module';
import { AttachmentsModule } from './attachments/attachments.module';
import { AmdKeysModule } from './amd_keys/amd_keys.module';
import { TamMessageSchemaFieldModule } from './message/tam_mesaage_schema/tam_messsage_schema_field/tam_message_schema_field.module';
import { TamMessageSchemaFieldConstraintModule } from './message/tam_mesaage_schema/tam_message_schema_field_constraints/tam_message_schema_field_contraints.module';
import { TamMessageSchemaRegistryModule } from './message/tam_message_schema_registry/tam_message_schema_registry.module';

@Module({
  imports: [
    // prims common
    PrismaModule,

    // tam user mgmnt
    UsersModule,
    UserRolesModule,
    CDCTableConfigModule,
    // tam user mgmnt

    // TGA modules
    AppAgDetailsModule,
    OprMatrixModule,
    UserManagementModule,
    ReleaseManagementModule,
    AppDeployDetailModule,
    LogsModule,
    // TGA modules

    // STE modules
    RuleSetupModule,
    SystemSetupModule,
    InterfaceModule,
    ProcessModule,
    FlowModule,
    handlerModule,
    StepModule,
    // STE modules

    // message configurator
    TamMessageSchemaModule,
    TamMessageSchemaFieldModule,
    TamMessageSchemaFieldConstraintModule,
    TamMsgSchDataTypeModule,
    TamMsgSchFieldMappingsModule,
    TamProductDataSchemaModule,
    // message configurator

    // schedular module
    SchedulerTemplateModule,
    SchedulerJobModule,
    // schedular module

    ImportClientModule,
    ExportClientModule,

    AttachmentsModule,
    AmdKeysModule,

    TamMessageSchemaRegistryModule
  ],
  controllers: [AppController],
  providers: [AppService, TenantPrismaService, TenantContextService],
})
export class AppModule { }
