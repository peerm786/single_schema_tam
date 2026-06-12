import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { BadRequestException } from 'src/customException';
import { JwtService } from '@nestjs/jwt';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';

@Injectable()
export class OprMatrixService {
  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
    private readonly jwtService: JwtService,
  ) { }

  private parseJsonbCol(value: any): any {
    if (value === null || value === undefined) return value;
    return typeof value === 'string' ? JSON.parse(value) : value;
  }

  getPrismaClient() {
    return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
  }

  async getOprMaster(tenant: string, ag: string, app: string) {
    try {
      const data = await this.getPrismaClient().opr_org_master.findMany({
        where: {
          tenant_code: tenant,
          ag_code: ag,
          app_code: app,
        },
        select: {
          opr_om_id: true,
          org_grp_code: true,
          org_grp_name: true,
          org_grp_id: true,
          org: true,
        },
      });

      const formatted = data.map((row) => ({
        opr_om_id: row.opr_om_id,
        orgGrpCode: row.org_grp_code,
        orgGrpName: row.org_grp_name,
        orgGrpId: row.org_grp_id,
        org: this.parseJsonbCol(row.org),
      }));

      return {
        statusCode: 200,
        message: 'Opr master fetched successfully',
        data: formatted,
      };
    } catch (error: any) {
      throw new InternalServerErrorException({
        message: 'Failed to fetch Opr Master',
        error: error?.message,
      });
    }
  }

  async getOprMatrix(tenant: string, ag: string, app: string) {
    try {
      const data = await this.getPrismaClient().opr_org_matrix.findMany({
        where: {
          tenant_code: tenant,
          ag_code: ag,
          app_code: app,
        },
        select: {
          opr_mx_id: true,
          org_grp_code: true,
          org_grp_name: true,
          org_grp_id: true,
          src_id: true,
          org: true,
        },
      });

      const formatted = data.map((row) => ({
        opr_mx_id: row.opr_mx_id,
        orgGrpCode: row.org_grp_code,
        orgGrpName: row.org_grp_name,
        orgGrpId: row.org_grp_id,
        srcId: row.src_id,
        org: this.parseJsonbCol(row.org),
      }));

      return {
        statusCode: 200,
        message: 'Opr matrix fetched successfully',
        data: formatted,
      };
    } catch (error: any) {
      throw new InternalServerErrorException({
        message: 'Failed to fetch Opr Matrix',
        error: error?.message,
      });
    }
  }

  async getAppSecurityData(tenant: string, ag: string, app: string) {
    try {
      if (!tenant || !ag || !app) {
        throw new Error('Either AppGroup or Application not available');
      }

      const [master, matrix] = await Promise.all([
        this.getPrismaClient().opr_org_master.findMany({
          where: {
            tenant_code: tenant,
            ag_code: ag,
            app_code: app,
          },
          select: {
            opr_om_id: true,
            org_grp_code: true,
            org_grp_name: true,
            org_grp_id: true,
            org: true,
          },
        }),

        this.getPrismaClient().opr_org_matrix.findMany({
          where: {
            tenant_code: tenant,
            ag_code: ag,
            app_code: app,
          },
          select: {
            opr_mx_id: true,
            org_grp_code: true,
            org_grp_name: true,
            org_grp_id: true,
            src_id: true,
            org: true,
          },
        }),
      ]);

      const orgMaster = master.map((row) => ({
        opr_om_id: row.opr_om_id,
        orgGrpCode: row.org_grp_code,
        orgGrpName: row.org_grp_name,
        orgGrpId: row.org_grp_id,
        org: this.parseJsonbCol(row.org),
      }));

      const orgMatrix = matrix.map((row) => ({
        opr_mx_id: row.opr_mx_id,
        orgGrpCode: row.org_grp_code,
        orgGrpName: row.org_grp_name,
        orgGrpId: row.org_grp_id,
        srcId: row.src_id,
        org: this.parseJsonbCol(row.org),
      }));

      return {
        statusCode: 200,
        message: 'Data fetched successfully',
        data: {
          orgMaster,
          orgMatrix,
        },
      };
    } catch (error: any) {
      throw new InternalServerErrorException({
        message: 'Failed to fetch App Security Data',
        error: error?.message,
      });
    }
  }

  async getAPPSecurityTemplateData(tenant: string, ag: string, app: string) {
    try {
      const templates = await this.getPrismaClient().opr_access_profile.findMany({
        where: {
          tenant_code: tenant,
          ag_code: ag,
          app_code: app,
        },
        select: {
          access_profile: true,
          dap: true,
          org_grp: true,
          users_cnt: true,
          role_unique_id: true,
          trs_created_date: true,
        },
      });
      console.log("templates", templates)
      const result = templates.map((row) => ({
        accessProfile: row.access_profile,
        dap: row.dap,
        orgGrp: this.parseJsonbCol(row.org_grp),
        'no.ofusers': row.users_cnt,
        roleUniqueId: row.role_unique_id,
        createdOn: row.trs_created_date,
        assignedKeys: [],
      }));
      console.log("result", result)
      return {
        statusCode: 200,
        message: 'Security Template fetched successfully',
        data: result,
      };
    } catch (error: any) {
      throw new InternalServerErrorException({
        message: 'Failed to fetch Security Template',
        error: error?.message,
      });
    }
  }

  async oprMaster(
    orgMasterData: any[],
    tenant: string,
    ag: string,
    app: string,
    username: string,
  ) {
    try {
      const results: any = [];

      for (const data of orgMasterData) {
        const payload = {
          org_grp_code: data?.orgGrpCode,
          org_grp_name: data?.orgGrpName,
          org_grp_id: data?.orgGrpId,
          org: data?.org || null,
          tenant_code: tenant,
          ag_code: ag,
          app_code: app,
          trs_created_date: new Date(),
          trs_created_by: username || 'anonymous',
          trs_modified_date: new Date(),
          trs_modified_by: username || 'anonymous',
          trs_process_id: '',
          trs_access_profile: '',
          trs_org_grp_code: '',
          trs_org_code: '',
          trs_role_grp_code: '',
          trs_role_code: '',
          trs_ps_grp_code: '',
          trs_ps_code: '',
          trs_sub_org_grp_code: '',
          trs_sub_org_code: '',
        };

        let result;

        if (data?.opr_om_id) {
          result = await this.getPrismaClient().opr_org_master.update({
            where: { opr_om_id: data.opr_om_id },
            data: {
              ...payload,
              trs_modified_date: new Date(),
              trs_modified_by: username || 'anonymous',
            },
          });
        } else {
          const existing = await this.getPrismaClient().opr_org_master.findFirst({
            where: {
              org_grp_id: data?.orgGrpId,
              tenant_code: tenant,
              ag_code: ag,
              app_code: app,
            },
            select: { opr_om_id: true },
          });

          if (existing) {
            result = await this.getPrismaClient().opr_org_master.update({
              where: { opr_om_id: existing.opr_om_id },
              data: payload,
            });
          } else {
            result = await this.getPrismaClient().opr_org_master.create({
              data: payload,
            });
          }
        }

        results.push(result);
      }

      return {
        success: results.length > 0,
        message:
          results.length === 0
            ? 'No records processed'
            : `${results.length} records processed successfully`,
        data: results,
      };
    } catch (error: any) {
      console.error('OPR Master Error:', error);

      return {
        success: false,
        message: 'Failed to process OPR Master',
        data: [],
      };
    }
  }

  async oprMatrix(
    orgMatrixData: any[],
    tenant: string,
    ag: string,
    app: string,
    username: string,
  ) {
    try {
      const results: any = [];

      for (const data of orgMatrixData) {
        const payload = {
          org_grp_code: data?.orgGrpCode,
          org_grp_name: data?.orgGrpName,
          org_grp_id: data?.orgGrpId,
          src_id: data?.srcId,
          org: data?.org ? JSON.stringify(data.org) : null,
          tenant_code: tenant,
          ag_code: ag,
          app_code: app,
          trs_modified_date: new Date(),
          trs_modified_by: username || 'anonymous',
          trs_process_id: '',
          trs_access_profile: '',
          trs_org_grp_code: '',
          trs_org_code: '',
          trs_role_grp_code: '',
          trs_role_code: '',
          trs_ps_grp_code: '',
          trs_ps_code: '',
          trs_sub_org_grp_code: '',
          trs_sub_org_code: '',
        };

        let result;

        if (data?.opr_mx_id) {
          result = await this.getPrismaClient().opr_org_matrix.update({
            where: { opr_mx_id: data.opr_mx_id },
            data: payload as any,
          });
        } else {
          const existing = await this.getPrismaClient().opr_org_matrix.findFirst({
            where: {
              org_grp_id: data?.orgGrpId,
              tenant_code: tenant,
              ag_code: ag,
              app_code: app,
            },
            select: { opr_mx_id: true },
          });

          if (existing) {
            result = await this.getPrismaClient().opr_org_matrix.update({
              where: { opr_mx_id: existing.opr_mx_id },
              data: payload as any,
            });
          } else {
            result = await this.getPrismaClient().opr_org_matrix.create({
              data: {
                ...payload,
                trs_created_date: new Date(),
                trs_created_by: username || 'anonymous',
              } as any,
            });
          }
        }

        results.push(result);
      }

      return {
        success: results.length > 0,
        message:
          results.length === 0
            ? 'No records processed'
            : `${results.length} records processed successfully`,
        data: results,
      };
    } catch (error: any) {
      console.error('OPR Matrix Error:', error);

      return {
        success: false,
        message: 'Failed to process OPR Matrix',
        data: [],
      };
    }
  }

  async deleteOprMaster(ids: string[]) {
    try {
      const result = await this.getPrismaClient().opr_org_master.deleteMany({
        where: {
          opr_om_id: { in: ids.map(Number) },
        },
      });

      return {
        success: true,
        message: `${result.count} master record(s) deleted successfully`,
        data: result,
      };
    } catch (error: any) {
      console.error('OPR Master Delete Error:', error);

      return {
        success: false,
        message: 'Failed to delete OPR Master records',
        data: null,
      };
    }
  }

  async deleteOprMatrix(ids: string[]) {
    try {
      const result = await this.getPrismaClient().opr_org_matrix.deleteMany({
        where: {
          opr_mx_id: { in: ids.map(Number) },
        },
      });

      return {
        success: true,
        message: `${result.count} matrix record(s) deleted successfully`,
        data: result,
      };
    } catch (error: any) {
      console.error('OPR Matrix Delete Error:', error);

      return {
        success: false,
        message: 'Failed to delete OPR Matrix records',
        data: null,
      };
    }
  } 

  async getOprMatrixProducts(ag_code: string, app_code: string) {
    try {
      const tenant = this.tenantContextService.getTenant();
      if (!tenant || !ag_code || !app_code) {
        throw new BadRequestException('Invalid Credentials');
      }

      const records = await this.getPrismaClient().opr_org_matrix.findMany({
        where: {
          tenant_code: tenant,
          ag_code: ag_code,
          app_code: app_code,
        },
      });

      if (!records.length) {
        return {
          success: true,
          message: 'No records found',
          data: [],
        };
      }

      const uniqueMap = new Map();

      const extractPs = (psGrpArray: any[]) => {
        psGrpArray?.forEach((grp: any) => {
          grp.ps?.forEach((ps: any) => {
            if (ps.psCode && !uniqueMap.has(ps.psCode)) {
              uniqueMap.set(ps.psCode, {
                psCode: ps.psCode,
                psName: ps.psName,
                psLogo: ps.psLogo,
              });
            }
          });
        });
      };

      const traverseOrg = (org: any) => {
        // Level 1: direct psGrp on org
        if (org.psGrp?.length) {
          extractPs(org.psGrp);
        }

        // Level 2: direct subOrg on org
        org.subOrg?.forEach((subOrg: any) => {
          if (subOrg.psGrp?.length) {
            extractPs(subOrg.psGrp);
          }
          // recurse deeper if needed
          subOrg.subOrg?.forEach((nested: any) => traverseOrg(nested));
        });

        // Level 3: subOrgGrp → subOrg → psGrp
        org.subOrgGrp?.forEach((subOrgGrp: any) => {
          subOrgGrp.subOrg?.forEach((subOrg: any) => {
            if (subOrg.psGrp?.length) {
              extractPs(subOrg.psGrp);
            }
            // recurse deeper if needed
            subOrg.subOrg?.forEach((nested: any) => traverseOrg(nested));
            subOrg.subOrgGrp?.forEach((nestedGrp: any) => {
              nestedGrp.subOrg?.forEach((nested: any) => traverseOrg(nested));
            });
          });
        });
      };

      records.forEach((item) => {
        if (!item.org) return;

        const orgData =
          typeof item.org === 'string' ? JSON.parse(item.org) : item.org;

        const orgArray = Array.isArray(orgData) ? orgData : [orgData];

        orgArray.forEach((org: any) => traverseOrg(org));
      });

      const result = Array.from(uniqueMap.values());

      return {
        success: true,
        message: 'Fetched a Product List Successfully',
        data: result,
      };
    } catch (error) {
      console.log('ERROR', error);

      let message = 'Something went wrong';

      if (error instanceof Error) {
        message = error.message;
      } else if (typeof error === 'string') {
        message = error;
      }

      throw new BadRequestException(message);
    }
  }

  async postOrgData(
    ag_code: string,
    app_code: string,
    incomingMasterData: any,
    incomingMatrixData: any,
    token: string,
  ) {
    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.ACCESS_TOKEN_SECRET,
      });
      if (!incomingMasterData || !incomingMatrixData)
        throw new BadRequestException(
          'Master data and matrix data are required',
        );
      const tenant = this.tenantContextService.getTenant();

      const val = await this.getAppSecurityData(tenant, ag_code, app_code);
      const { orgMatrix: orgMatrixResponse, orgMaster: orgMasterResponse } =
        val.data as any;

      const orgMasterPrevdataIds = orgMasterResponse
        ? orgMasterResponse
          ?.map((item: any) => item?.opr_om_id)
          .filter((id: any) => id !== undefined)
        : [];
      const orgMatrixPrevdataIds = orgMatrixResponse
        ? orgMatrixResponse
          ?.map((item: any) => item?.opr_mx_id)
          .filter((id: any) => id !== undefined)
        : [];
      const incomingMasterDataIds =
        incomingMasterData
          ?.map((item: any) => item?.opr_om_id)
          .filter((id: any) => id !== undefined) || [];
      const incomingMatrixDataIds =
        incomingMatrixData
          ?.map((item: any) => item?.opr_mx_id)
          .filter((id: any) => id !== undefined) || [];
      const masterDataIdsToDelete = orgMasterPrevdataIds.filter(
        (id: any) => !incomingMasterDataIds.includes(id),
      );
      const matrixDataIdsToDelete = orgMatrixPrevdataIds.filter(
        (id: any) => !incomingMatrixDataIds.includes(id),
      );

      // loop through masterData
      for (const masterDataItem of incomingMasterData) {
        const opr_org_master_data = {
          org_grp_code: masterDataItem?.orgGrpCode,
          org_grp_name: masterDataItem?.orgGrpName,
          org_grp_id: masterDataItem?.orgGrpId,
          org: masterDataItem?.org ?? [], // pass raw object, NOT JSON.stringify
          tenant_code: tenant,
          ag_code: ag_code,
          app_code: app_code,
          trs_created_by: payload?.loginId || 'anonymous',
          trs_modified_date: new Date().toISOString(),
          trs_modified_by: payload?.loginId || 'anonymous',
        };

        if (masterDataItem?.opr_om_id) {
          const mstrData = await this.getPrismaClient().opr_org_master.findUnique({
            where: {
              opr_om_id: masterDataItem?.opr_om_id,
            },
          });
          if (mstrData) {
            if (
              mstrData?.org_grp_name === opr_org_master_data.org_grp_name &&
              JSON.stringify(mstrData?.org) ===
              JSON.stringify(opr_org_master_data.org) // ✅ proper json comparison
            ) {
              continue;
            } else {
              delete opr_org_master_data.trs_created_by;
              await this.getPrismaClient().opr_org_master.update({
                data: {
                  ...opr_org_master_data,
                },
                where: {
                  opr_om_id: masterDataItem?.opr_om_id,
                },
              });
            }
          }
          continue;
        } else {
          await this.getPrismaClient().opr_org_master.create({
            data: {
              ...opr_org_master_data,
            },
          });
        }
      }

      // loop through matrixData
      for (const matrixDataItem of incomingMatrixData) {
        const opr_org_matrix_data = {
          org_grp_code: matrixDataItem?.orgGrpCode,
          org_grp_name: matrixDataItem?.orgGrpName,
          org_grp_id: matrixDataItem?.orgGrpId,
          src_id: matrixDataItem?.srcId,
          org: matrixDataItem?.org ?? [], // pass raw object, NOT JSON.stringify
          tenant_code: tenant,
          ag_code: ag_code,
          app_code: app_code,
          trs_created_by: payload?.loginId || 'anonymous',
          trs_modified_date: new Date().toISOString(),
          trs_modified_by: payload?.loginId || 'anonymous',
        };

        if (matrixDataItem?.opr_mx_id) {
          const mtrxData = await this.getPrismaClient().opr_org_matrix.findUnique({
            where: {
              opr_mx_id: matrixDataItem?.opr_mx_id,
            },
          });

          if (mtrxData) {
            if (
              mtrxData?.org_grp_name === opr_org_matrix_data.org_grp_name &&
              JSON.stringify(mtrxData?.org) ===
              JSON.stringify(opr_org_matrix_data.org) // ✅ proper json comparison
            ) {
              continue;
            } else {
              delete opr_org_matrix_data.trs_created_by;
              await this.getPrismaClient().opr_org_matrix.update({
                data: {
                  ...opr_org_matrix_data,
                },
                where: {
                  opr_mx_id: matrixDataItem?.opr_mx_id,
                },
              });
            }
          }
          continue;
        } else {
          await this.getPrismaClient().opr_org_matrix.create({
            data: {
              ...opr_org_matrix_data,
            },
          });
        }
      }

      await this.getPrismaClient().opr_org_master.deleteMany({
        where: {
          opr_om_id: { in: masterDataIdsToDelete },
        },
      });
      await this.getPrismaClient().opr_org_matrix.deleteMany({
        where: {
          opr_mx_id: { in: matrixDataIdsToDelete },
        },
      });

      return { message: 'Organization data saved successfully' };
    } catch (error: any) {
      throw new BadRequestException(
        error.message ?? 'Failed to save organization data',
      );
    }
  }
}
