
export type Permission = {
  view: boolean;
  edit: boolean;
};

export type PermissionItem = {
  title: string;
  code: string;
  permissions: Permission;
};

export type PermissionsGroup = {
  configuration: PermissionItem[];
  monitoring: PermissionItem[];
};

export type UserPermissionResponse = {
  id: number;
  role: string;
  permissions: PermissionsGroup;
};

export type RolePermissions = {
  title: string;
  code: string;
  permissions: Permission;
};

export type Role = {
  id: number;
  role: string;
  permissions: RolePermissions[];
  selected?: boolean;
  modifyFlag?: boolean;
};

export type CreateRole = {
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