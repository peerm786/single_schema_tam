import { Injectable } from '@nestjs/common';
import { CreateRolePermissionDto, getKeyByCode, modulesMap, RolePermissionDto, UpdateMultiRoleMultiUserDTO } from './utility/utility';
import { CustomException } from 'src/customException';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';

@Injectable()
export class UserRolesService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService

  ) { }

  getPrismaClient() {
    // Tenant-scoped client: every query is automatically filtered by
    // trs_tenant_id (see prisma/tenant.extension.ts).
    return this.tenantPrismaService.forTenant(this.tenantContextService.getTenantId());
  }


  convertRoleToDBFormat(role: any) {

    const formattedRole: any = {
      release_management: 0,
      opr_matrix: 0,
      system_setup: 0,
      process_flow_setup: 0,
      rule_setup: 0,
      user_management: 0,
      schedular: 0,
      communication: 0,
      change_approval: 0,
      logs: 0
    };

    // ✅ ARRAY FORMAT
    if (Array.isArray(role.permissions)) {
      role.permissions.forEach((perm: any) => {
        const { view, edit } = perm.permissions;

        let value = 0;
        if (view && edit) value = 3;
        else if (edit) value = 2;
        else if (view) value = 1;

        const key = getKeyByCode(perm.code);
        if (key) {
          formattedRole[key] = value;
        }
      });
    }

    // ✅ OBJECT FORMAT
    else if (role.permissions && typeof role.permissions === "object") {
      Object.keys(role.permissions).forEach((key) => {
        if (key in formattedRole) {
          formattedRole[key] = role.permissions[key];
        }
      });
    }

    return formattedRole;
  }

  async createRolePermission(data: any) {
    try {
      const roleData = await this.convertRoleToDBFormat(data);

      // 1️⃣ Check if role already exists (within this tenant — trs_tenant_id is
      //    injected automatically by the tenant extension)
      const existing = await this.getPrismaClient().role.findFirst({
        where: { role: data?.role },
      });

      if (existing) {
        throw new Error(`Role "${data?.role}" already exists`);
      }

      // 2️⃣ Create role
      const result = await this.getPrismaClient().role.create({
        data: {
          role: data.role,
          release_management: roleData.release_management ?? 0,
          opr_matrix: roleData.opr_matrix ?? 0,
          system_setup: roleData.system_setup ?? 0,
          process_flow_setup: roleData.process_flow_setup ?? 0,
          rule_setup: roleData.rule_setup ?? 0,
          user_management: roleData.user_management ?? 0,
          schedular: roleData.schedular ?? 0,
          communication: roleData.communication ?? 0,
          change_approval: roleData.change_approval ?? 0,
          logs: roleData.logs ?? 0,
        },
      });


      return `${data?.role} created successfully`
    } catch (error: any) {
      console.log("error", error)
      throw new CustomException(
        error?.message || "Something went wrong",
        400
      );
    }
  }

  async getAllRolePermissions(page: number, limit: number, search?: string) {
    try {
      // fetch all roles
      const [results, roleCount] = await Promise.all([
        this.getPrismaClient().role.findMany({
          skip: (page - 1) * limit,
          take: limit,
          orderBy: {
            role_id: "asc"
          }
        }),

        this.getPrismaClient().role.count()
      ]);

      // format each role
      const roles = results.map((result) => {
        const formatted = modulesMap.map((module) => {
          const value = result[module.key as keyof typeof result] as number;
          return {
            title: module.title,
            code: module.code,
            permissions: {
              view: (value & 1) > 0,
              edit: (value & 2) > 0,
            },
          };
        });

        return {
          id: result.role_id,
          role: result.role,
          permissions: formatted,
        };
      });

      const whereCondition: any = {};
      if (search?.trim()) {
        whereCondition.OR = [
          {
            role: {
              contains: search,
              mode: "insensitive",
            },
          }
        ];
      }
      return {
        data: roles,
        total: roleCount,
        page,
        limit,
        totalPages: Math.ceil(roleCount / limit)
      };
    } catch (error: any) {
      throw new CustomException(
        error?.message || 'Something went wrong',
        400
      );
    }

  }

  async getRolePermissionByRoleId(token: string) {
    try {
      if (!token) {
        throw new CustomException("Token is missing", 401);
      }

      let decodedToken: any;
      try {
        decodedToken = this.jwtService.decode(token, { json: true });
      } catch (err) {
        throw new CustomException("Invalid or expired token", 401);
      }

      const role_id = decodedToken?.role;

      if (!role_id) {
        throw new CustomException("role_id not found in token", 400);
      }
      const role = await this.getPrismaClient().role.findUnique({
        where: { role_id: Number(role_id) },
      });

      if (!role) {
        throw new CustomException(
          `Role with id ${role_id} not found`,
          404
        );
      }

      const permissions = await this.formatPermissions(role);


      const groupedPermissions = permissions.reduce(
        (
          acc: { configuration: any[]; monitoring: any[] },
          perm: any
        ) => {
          if (perm.code === "LOG") {
            acc.monitoring.push(perm);
          } else {
            acc.configuration.push(perm);
          }
          return acc;
        },
        {
          configuration: [],
          monitoring: [],
        }
      );


      return {
        id: role.role_id,
        role: role.role,
        permissions: groupedPermissions,
      };

    } catch (error: any) {
      console.error("getRolePermissionByRoleId error:", error);

      throw new CustomException(
        error?.message || "Something went wrong",
        error?.status || 500
      );
    }
  }

  async updateRolePermission(data: Partial<RolePermissionDto>) {
    try {
      let { id, role } = data;
      if (role) {

        const existing = await this.getPrismaClient().role.findUnique({
          where: { role_id: id },
        });

        if (!existing) {
          throw new Error(`Role "${role}" not found`);
        }

        const result = await this.getPrismaClient().role.update({
          where: { role_id: id },
          data,
        });

        return modulesMap.map((module) => {
          const value = result[module.key as keyof typeof result] as number;
          return {
            title: module.title,
            code: module.code,
            permissions: {
              view: (value & 1) > 0,
              edit: (value & 2) > 0,
            },
          };
        })
      }
    } catch (error: any) {
      throw new CustomException(
        error?.message || 'Something went wrong',
        400
      );
    }
  }

  async deleteRolePermission(ids: number[]) {
    try {
      if (!ids || ids.length === 0) {
        throw new Error("No role IDs provided");
      }

      // Delete roles
      await this.getPrismaClient().role.deleteMany({
        where: { role_id: { in: ids } },
      });

      return { message: `Roles deleted successfully and roleId set to null for affected users` };
    } catch (error: any) {
      throw new CustomException(error?.message || "Something went wrong", 400);
    }
  }

  async updateMultiRoleMultiUser(data: UpdateMultiRoleMultiUserDTO[]) {
    try {

      const finalResult: any[] = [];

      for (const item of data) {

        const { role, permissions, id, modifyFlag } = item;
        let result;

        if (role && permissions && id && modifyFlag) {

          const existingRole = await this.getPrismaClient().role.findUnique({
            where: {
              role_id: Number(id)
            }
          });

          if (!existingRole) {
            throw new Error(`Role with id ${id} not found`);
          }

          const formattedPermissions = this.convertRoleToDBFormat(item);

          const updatedRole = await this.getPrismaClient().role.update({
            where: {
              role_id: Number(id)
            },
            data: {
              ...formattedPermissions
            }
          });

          result = this.formatPermissions(updatedRole);
        }

        else if (role && permissions && id) {

          const existingRole = await this.getPrismaClient().role.findUnique({
            where: {
              role_id: Number(id)
            }
          });

          result = this.formatPermissions(existingRole);
        }

        finalResult.push({
          role,
          result
        });

      }
      return finalResult;

    } catch (error: any) {
      throw error;
    }
  }


  formatPermissions(role: any) {
    return modulesMap.map((module) => {
      const value = role[module.key];

      return {
        title: module.title,
        code: module.code,
        permissions: {
          view: (value & 1) > 0,
          edit: (value & 2) > 0,
        },
      };
    });
  }

  async checkModulePermission(
    token: string,
    moduleKey: keyof Role,
    action: 'view' | 'edit'
  ) {
    if (!token) {
      throw new CustomException("Token missing", 401);
    }

    const decoded: any = this.jwtService.decode(token);

    const roleId = decoded?.role;

    if (!roleId) {
      throw new CustomException("Role not found in token", 400);
    }

    const role = await this.getPrismaClient().role.findUnique({
      where: { role_id: Number(roleId) },
    });

    if (!role) {
      throw new CustomException("Role not found", 404);
    }

    // const value = role[moduleKey] ?? 0;
    const value = Number(role[moduleKey] ?? 0);

    const canView = (value & 1) !== 0;
    const canEdit = (value & 2) !== 0;

    if (action === 'view' && !canView) {
      throw new CustomException(`No VIEW access for ${moduleKey}`, 403);
    }

    if (action === 'edit' && !canEdit) {
      throw new CustomException(`No EDIT access for ${moduleKey}`, 403);
    }

    return true;
  }
}


