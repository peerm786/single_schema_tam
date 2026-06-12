import { Role } from "@prisma/client";
import { TableName } from "./utility/utility";

export class CdcApprovalAccessCheckService {
  constructor() { }


  getAccessType(
    role: Role,
    moduleKey: keyof Role,
    context: TableName
  ) {
    const value = role[moduleKey] as number;
    const canView = (value & 1) > 0;
    const canEdit = (value & 2) > 0;

    if (context === 'tam_cdc_approval_process') {
      return { isMaker: canView, isChecker: canEdit, value };
    }

    // appDeploy, flow, step, process, handler, interface
    return { isMaker: canEdit, isChecker: canView, value };
  }

}