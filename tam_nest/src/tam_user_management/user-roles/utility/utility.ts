import { IsNumber } from "class-validator"

export class CreateRolePermissionDto {
  role: string
  release_management: number
  opr_matrix: number
  system_setup: number
  process_flow_setup: number
  rule_setup: number
  user_management: number
  schedular: number
  communication: number
  change_approval: number
  logs: number
}
export class RolePermissionDto {
  id: number
  role: string
  release_management: number
  opr_matrix: number
  system_setup: number
  process_flow_setup: number
  rule_setup: number
  user_management: number
  schedular: number
  communication: number
  change_approval: number
  logs: number
}

export class RoleActionsDto {
  release_management: number;
  opr_matrix: number;
  system_setup: number;
  process_flow_setup: number;
  rule_setup: number;
  user_management: number;
  schedular: number;
  communication: number;
  change_approval: number;
  logs: number;
}

export class UpdateMultiRoleMultiUserDTO {
  role: string;
  permissions: RoleActionsDto;
  id?: number;
  modifyFlag?: boolean;
}

export const modulesMap = [
  { key: 'release_management', title: 'RELEASE MANAGEMENT', code: 'RM' },
  { key: 'opr_matrix', title: 'OPR MATRIX', code: 'OPR' },
  { key: 'system_setup', title: 'SYSTEM SETUP', code: 'SS' },
  { key: 'process_flow_setup', title: 'PROCESS FLOW SETUP', code: 'PFS' },
  { key: 'rule_setup', title: 'RULE SETUP', code: 'RS' },
  { key: 'user_management', title: 'USER MANAGEMENT', code: 'UM' },
  { key: 'schedular', title: 'SCHEDULER', code: 'SR' },
  { key: 'communication', title: 'COMMUNICATION', code: 'COM' },
  { key: 'change_approval', title: 'CHANGE APPROVAL', code: 'CA' },
  { key: 'logs', title: 'LOGS', code: 'LOG' },
];

export const getKeyByCode = (code: string): string | undefined => {
  const module = modulesMap.find((m) => m.code === code);
  return module?.key;
};

export class GetRoleByIdDto {
  @IsNumber()
  role_id: number
}