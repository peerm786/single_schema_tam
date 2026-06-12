import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { CustomException, NotFoundException } from 'src/customException';
import { UpdateTenantUserDto } from './dto/update-tenant-user.dto';
import { v4 as uuidv4 } from 'uuid';
import {
  FusionAuthApplicationCreationWithRole,
  FusionAuthGetApplicationList,
  FusionAuthGetTenantList,
  FusionAuthUserCreation,
  FusionAuthUserCreationWithAppAndRole,
  FusionAuthUserDeletion,
  FusionAuthUserApplicatonGet,
  FusionAuthApplicatonAssign,
  FusionAuthTenantCreation,
} from 'src/fusionAuth.api';
import { RedisService } from 'src/redisService';
import {
  hashPassword,
  transporter,
} from 'src/tam_user_management/usersTable/utility/utility';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';
import { AppAgDetailsService } from 'src/app-ag-details/app-ag-details.service';

@Injectable()
export class UserManagementService {
  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
    private readonly jwtService: JwtService,
    private readonly redisService: RedisService,
    private readonly appAgDetailsService: AppAgDetailsService,
  ) {}

  getPrismaClient() {
    return this.tenantPrismaService.getClient(
      this.tenantContextService.getSchema(),
    );
  }

  async createDefaultAppIfNotExistAndReturnDefaultAppId(tenantId: string) {
    // const config = await this.getFusionAuthConfig();
    // if (!config) return null;

    // const tenantId = config.tenantUniqueId;

    const applicationList = await FusionAuthGetApplicationList(tenantId, {
      fusionAuthBaseUrl: process.env.FUSION_AUTH_BASE_URL!,
      fusionAuthApiKey: process.env.FUSION_AUTH_API_KEY!,
    });

    const tenantCode = this.tenantContextService.getTenant();

    const applicationName = `${tenantCode}-defaultApplication`;

    const existingApplication = applicationList.find(
      (a) => a.name === applicationName,
    );

    if (existingApplication) {
      console.log('Application already exists');

      return {
        id: existingApplication.id,
        fusionAuthAppClientSecret:
          existingApplication.oauthConfiguration?.clientSecret,
      };
    }

    console.log('Creating Default Application');

    const defaultAppId = uuidv4();

    const response = await FusionAuthApplicationCreationWithRole(
      defaultAppId,
      tenantId,
      [],
      applicationName,
      {
        fusionAuthBaseUrl: process.env.FUSION_AUTH_BASE_URL!,
        fusionAuthApiKey: process.env.FUSION_AUTH_API_KEY!,
        fusionauth_accessTokenExpiryTimeInSeconds:
          process.env.FUSIONAUTH_ACCESSTOKEN_EXPIRY_TIME!,
        fusionauth_refreshTokenExpiryTimeInMinutes:
          process.env.FUSIONAUTH_REFRESHTOKEN_EXPIRY_TIME!,
      },
    );

    return {
      id: defaultAppId,
      fusionAuthAppClientSecret:
        response.application?.oauthConfiguration?.clientSecret,
    };
  }

  async getallUsersProfile(
    token: string,
    tenant: string,
    ag?: string,
    app?: string,
  ) {
    try {
      if (!token) {
        throw new CustomException('Token is missing', 401);
      }

      let decodedToken: any;
      try {
        decodedToken = this.jwtService.decode(token, { json: true });
      } catch (err) {
        throw new CustomException('Invalid or expired token', 401);
      }

      const where_condition: any = {};

      if (tenant) {
        where_condition.tenant_code = tenant;
      }

      if (ag) {
        where_condition.ag_code = ag;
      }

      if (app) {
        where_condition.app_code = app;
      }

      // ✅ Fetch data
      const access_profile =
        await this.getPrismaClient().opr_access_profile.findMany({
          where: where_condition,
        });

      return {
        success: true,
        message: 'Access profile fetched successfully',
        data: access_profile,
      };
    } catch (error: any) {
      throw new CustomException(
        'Error in getallUsersProfile',
        error?.message || error,
      );
    }
  }

  async getAllUsers(
    token: string,
    tenant: string,
    ag?: string,
    app?: string,
    applicationTenantId?: string,
  ) {
    try {
      if (!token) {
        throw new CustomException('Token is missing', 401);
      }
      const schemaName = this.tenantContextService.getSchema();

      let query = `
            select 
                tu.org_tu_id, 
                tu.user_unique_id as "userUniqueId", 
                tu.email, 
                tu.password, 
                tu.first_name as "firstName", 
                tu.last_name as "lastName", 
                tu.login_id as "loginId", 
                tu.user_code as "userCode", 
                tu.trs_created_date::text as "dateAdded", 
                tu.status, 

                au.org_au_id, 
                au.no_of_products_service as "noOfProductsService",
                au.access_profile as "accessProfile", 
                au.last_active as "lastActive", 
                au.access_expires as "accessExpires", 
                au.is_app_admin as "isAppAdmin",
                au.ag_code as "agCode",
                au.app_code as "appCode",

                case 
                when au.org_au_id is not null then true 
                else false 
                end as "isAssigned"

            from ${schemaName}.tam_tenant_user tu 
            left join ${schemaName}.tam_app_user au 
                on au.org_tu_id = tu.org_tu_id
            `;

      if (ag && app) {
        query += `
            and au.ag_code = '${ag}'
            and au.app_code = '${app}'
            `;
      }

      query += `
            where tu.tenant_code = '${tenant}'
            `;

      if (applicationTenantId) {
        query += `
            and tu.at_id = '${applicationTenantId}'
            `;
      } else {
        query += `
            and tu.at_id is null
            `;
      }

      const users = await this.getPrismaClient().$queryRawUnsafe(query);

      let message = '';

      if (ag && app) {
        message = `Users from tenant ${tenant} with AG ${ag} and App ${app} fetched successfully`;
      } else {
        message = `Users from tenant ${tenant} fetched successfully`;
      }

      return {
        success: true,
        message: message,
        data: users,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error?.message || 'Something went wrong',
        data: null,
      };
    }
  }

  async getAppTenantById(tenant: string, id: number | string) {
    try {
      const result = await this.getPrismaClient().app_tenant.findUnique({
        where: {
          at_id: Number(id),
        },
      });

      return result ? [result] : [];
    } catch (error) {
      throw error;
    }
  }

  async getApplicationTenantFADetailsCreateIfNotExist(
    tenantCode: string,
    applicationTenantId: string,
  ) {
    try {
      let tenantUniqueId = '';
      const applicationTenantInfo = await this.getAppTenantById(
        tenantCode,
        applicationTenantId,
      );
      let application_tenant_code = applicationTenantInfo[0]?.tenant_id;
      if (!application_tenant_code)
        throw new NotFoundException('Application Tenant not found');
      const possible_FA_tenant_name = `${tenantCode}-apptenant-${application_tenant_code}`;
      // CHECK EXISTENCE OF THE APPLICATION TENANT IN FUSIONAUTH
      const tenantList = await FusionAuthGetTenantList({
        name: possible_FA_tenant_name,
        fusionAuthBaseUrl: process.env.FUSION_AUTH_BASE_URL!,
        fusionAuthApiKey: process.env.FUSION_AUTH_API_KEY!,
      });
      if (tenantList.length > 0) {
        tenantUniqueId = tenantList[0]?.id;
      } else {
        tenantUniqueId = uuidv4();
        await FusionAuthTenantCreation(
          tenantUniqueId,
          possible_FA_tenant_name,
          {
            fusionAuthBaseUrl: process.env.FUSION_AUTH_BASE_URL!,
            fusionAuthApiKey: process.env.FUSION_AUTH_API_KEY!,
          },
        );
      }
      return tenantUniqueId;
    } catch (error) {}
  }

  // check if the application tenant exist in fusionauth and create it if not
  async getApplicationTenantAndAppFADetailsCreateIfNotExist(
    tenantCode: string,
    applicationTenantId: string,
  ) {
    try {
      let tenantUniqueId = '';
      if (process.env.FUSION_AUTH_DEFAULT_AUTHENTICATION != 'fusionauth') {
        return undefined;
      }
      // step 1 => create tenant if not exist and return tenant id
      const applicationTenantInfo = await this.getAppTenantById(
        tenantCode,
        applicationTenantId,
      );
      let application_tenant_code = applicationTenantInfo?.[0]?.tenant_id;
      if (!application_tenant_code)
        throw new NotFoundException('Application Tenant not found');
      const possible_FA_tenant_name = `${tenantCode}-apptenant-${application_tenant_code}`;
      // CHECK EXISTENCE OF THE APPLICATION TENANT IN FUSIONAUTH
      const tenantList = await FusionAuthGetTenantList({
        name: possible_FA_tenant_name,
        fusionAuthBaseUrl: process.env.FUSION_AUTH_BASE_URL!,
        fusionAuthApiKey: process.env.FUSION_AUTH_API_KEY!,
      });
      if (tenantList.length > 0) {
        tenantUniqueId = tenantList[0]?.id;
      } else {
        tenantUniqueId = uuidv4();
        await FusionAuthTenantCreation(
          tenantUniqueId,
          possible_FA_tenant_name,
          {
            fusionAuthBaseUrl: process.env.FUSION_AUTH_BASE_URL!,
            fusionAuthApiKey: process.env.FUSION_AUTH_API_KEY!,
          },
        );
      }
      // step 2 => check for application existence , create if not exist and return application id
      const possibleApplicationNameInFusionAuth = `${application_tenant_code}-defaultApplication`;
      const applicationList = await FusionAuthGetApplicationList(
        tenantUniqueId,
        {
          fusionAuthBaseUrl: process.env.FUSION_AUTH_BASE_URL!,
          fusionAuthApiKey: process.env.FUSION_AUTH_API_KEY!,
          name: possibleApplicationNameInFusionAuth,
        },
      );
      const existingApplication = applicationList.find(
        (a) => a.name == possibleApplicationNameInFusionAuth,
      );
      if (!existingApplication) {
        const defaultAppId = uuidv4();
        const response = await FusionAuthApplicationCreationWithRole(
          defaultAppId,
          tenantUniqueId,
          [],
          possibleApplicationNameInFusionAuth,
          {
            fusionAuthBaseUrl: process.env.FUSION_AUTH_BASE_URL!,
            fusionAuthApiKey: process.env.FUSION_AUTH_API_KEY!,
            fusionauth_accessTokenExpiryTimeInSeconds:
              process.env.FUSIONAUTH_ACCESSTOKEN_EXPIRY_TIME!,
            fusionauth_refreshTokenExpiryTimeInMinutes:
              process.env.FUSIONAUTH_REFRESHTOKEN_EXPIRY_TIME!,
          },
        );
        return {
          tenantUniqueId,
          id: defaultAppId,
          fusionAuthAppClientSecret:
            response.application?.oauthConfiguration?.clientSecret,
        };
      } else {
        return {
          tenantUniqueId,
          id: existingApplication?.id,
          fusionAuthAppClientSecret:
            existingApplication?.oauthConfiguration?.clientSecret,
        };
      }
    } catch (error) {
      throw error;
    }
  }

  async createUser(
    token: string,
    payload: any,
    tenant: string,
    ag?: string,
    app?: string,
  ) {
    try {
      if (!token) {
        throw new CustomException('Token is missing', 401);
      }

      const decodedToken = this.jwtService.decode(token, { json: true });

      const {
        dateAdded,
        email,
        firstName,
        lastName,
        loginId,
        password,
        accessExpires,
        accessProfile,
        isAppAdmin,
        status,
        userCode,
        mobile,
        applicationTenantId,
      } = payload;

      const whereClause: any = {
        tenant_code: tenant,
        OR: [{ email: email }, { login_id: loginId }],
      };

      if (applicationTenantId) {
        whereClause.at_id = applicationTenantId;
      } else {
        whereClause.at_id = null;
      }

      const existingUser = await this.getPrismaClient().tenant_user.findFirst({
        where: whereClause,
      });

      if (existingUser) {
        throw new CustomException('User already exists', 400);
      }

      let defaultAuthenticationMethod =
        process.env.FUSION_AUTH_DEFAULT_AUTHENTICATION || '';
      let tenantUniqueId: any = '';
      const possible_FA_tenant_name = `${tenant}-Tenant`;
      const tenantList = await FusionAuthGetTenantList({
        name: possible_FA_tenant_name,
        fusionAuthBaseUrl: process.env.FUSION_AUTH_BASE_URL!,
        fusionAuthApiKey: process.env.FUSION_AUTH_API_KEY!,
      });
      if (tenantList.length > 0) {
        tenantUniqueId = tenantList[0]?.id;
      } else {
        throw 'tenant not found in fusionauth';
      }

      // THIS STEP IS TO CHECK THE EXISTENCE OF THE APPLICATION TENANT IN FUSIONAUTH
      // AND CREATE THE USER IN FUSIONAUTH WITH THE TENANT UNIQUE ID RELATED TO APPLICATION TENANT
      if (applicationTenantId && defaultAuthenticationMethod === 'fusionauth') {
        tenantUniqueId =
          await this.getApplicationTenantFADetailsCreateIfNotExist(
            tenant,
            applicationTenantId,
          );
      }

      let postOneUser: any = {
        userUniqueId: uuidv4(),
        ...payload,
        password: hashPassword(password),
      };

      // CREATE USER IN FUSIONAUTH WITHIN EITHER TENANT OR APPLICATION TENANT
      if (defaultAuthenticationMethod === 'fusionauth' && tenantUniqueId) {
        await FusionAuthUserCreation(
          tenantUniqueId,
          postOneUser.userUniqueId,
          postOneUser.firstName,
          postOneUser.lastName,
          postOneUser.loginId,
          postOneUser.email,
          password,
          'POST',
          {
            fusionAuthBaseUrl: process.env.FUSION_AUTH_BASE_URL,
            fusionAuthApiKey: process.env.FUSION_AUTH_API_KEY,
          },
        );
      }

      const tenantUserData: any = {
        email,
        first_name: firstName,
        last_name: lastName,
        login_id: loginId,
        password: hashPassword(password),
        status,
        user_code: userCode,
        user_unique_id: postOneUser.userUniqueId,
        tenant_code: tenant,
        trs_created_date: dateAdded ? new Date(dateAdded) : new Date(),
        trs_created_by: loginId || 'anonymous',
        trs_modified_by: loginId || 'anonymous',
        trs_modified_date: new Date(),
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

      // applicationTenantId optional
      if (applicationTenantId) {
        tenantUserData.at_id = applicationTenantId;
      }

      const tenantUser = await this.getPrismaClient().tenant_user.create({
        data: tenantUserData,
      });

      //application Creation Starting
      let applicationResponse;

      if (applicationTenantId) {
        const applicationTenantValue =
          await this.getApplicationTenantAndAppFADetailsCreateIfNotExist(
            tenant,
            applicationTenantId,
          );

        tenantUniqueId = applicationTenantValue?.tenantUniqueId;
        applicationResponse = applicationTenantValue;
      } else {
        applicationResponse =
          await this.createDefaultAppIfNotExistAndReturnDefaultAppId(
            tenantUniqueId,
          );
      }

      let applicationUniqueId = applicationResponse
        ? applicationResponse.id
        : undefined;

      let dataExistOrNot: any;

      if (
        defaultAuthenticationMethod === 'fusionauth' &&
        tenantUniqueId &&
        postOneUser.userUniqueId &&
        applicationUniqueId
      ) {
        dataExistOrNot = await FusionAuthUserApplicatonGet(
          tenantUniqueId,
          postOneUser.userUniqueId,
          applicationUniqueId,
          {
            fusionAuthBaseUrl: process.env.FUSION_AUTH_BASE_URL,
            fusionAuthApiKey: process.env.FUSION_AUTH_API_KEY,
          },
        );

        if (dataExistOrNot?.isNotExist) {
          await FusionAuthApplicatonAssign(
            tenantUniqueId,
            postOneUser.userUniqueId,
            applicationUniqueId,
            postOneUser.firstName,
            postOneUser.lastName,
            postOneUser.loginId,
            postOneUser.email,
            'POST',
            {
              fusionAuthBaseUrl: process.env.FUSION_AUTH_BASE_URL,
              fusionAuthApiKey: process.env.FUSION_AUTH_API_KEY,
            },
            [],
          );
        } else if (dataExistOrNot?.registration) {
          await FusionAuthApplicatonAssign(
            tenantUniqueId,
            postOneUser.userUniqueId,
            applicationUniqueId,
            postOneUser.firstName,
            postOneUser.lastName,
            postOneUser.loginId,
            postOneUser.email,
            'POST',
            {
              fusionAuthBaseUrl: process.env.FUSION_AUTH_BASE_URL,
              fusionAuthApiKey: process.env.FUSION_AUTH_API_KEY,
            },
            [],
          );
        }
      }

      if (ag && app) {
        const appUserData: any = {
          user_unique_id: postOneUser.userUniqueId,

          tenant_code: tenant,
          ag_code: ag,
          app_code: app,

          no_of_products_service: String(accessProfile?.length || 0),

          access_profile: accessProfile ?? [],

          is_app_admin: isAppAdmin ?? false,

          access_expires: accessExpires
            ? new Date(accessExpires).toISOString()
            : null,

          trs_created_date: new Date(),
          trs_created_by: decodedToken.loginId || 'anonymous',

          trs_modified_date: new Date(),
          trs_modified_by: decodedToken.loginId || 'anonymous',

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
          trs_app_code: app,
        };

        if (tenantUser?.org_tu_id) {
          appUserData.org_tu_id = tenantUser?.org_tu_id;
        }

        await this.getPrismaClient().app_user.create({
          data: appUserData,
        });
      }

      const resForTenantUserAddition = await this.redisService.getJsonData(
        `CK:TRL:FNGK:AFR:FNK:PORTAL:CATK:EMAILTEMPLATE:AFGK:TORUS:AFK:CLIENTUSERADDITION:AFVK:v1:TPI`,
        'TORUS',
      );

      const tenantUserAddition = JSON.parse(resForTenantUserAddition);
      const tenantDetails =
        await this.appAgDetailsService.getTenantProfile(tenant);

      const updatedSubject = (tenantUserAddition.subject as string).replaceAll(
        '${clientProfile.clientName}',
        `${tenantDetails?.Name}`,
      );
      const updateclientUserAdditionHtml = (tenantUserAddition.html as string)
        .replaceAll('${clientProfile.clientName}', `${tenantDetails?.Name}`)
        .replace('${firstName}', `${firstName}`)
        .replace('${lastName}', `${lastName}`)
        .replace('${clientCode}', `${tenant}`)
        .replace('${username}', `${loginId}`)
        .replace('${password}', `${password}`)
        .replace(`Client`, `Tenant`);

      const mailOptions = {
        from: 'support@torus.tech',
        to: email,
        subject: updatedSubject,
        html: updateclientUserAdditionHtml,
      };

      transporter.sendMail(mailOptions, async (error, info) => {
        if (error) {
          throw new NotFoundException(
            error.message ??
              'There is an issue with sending welcome email to the user',
          );
        } else {
          console.log('Email sent: ' + info.response);
          // return `Email sent`;
        }
      });

      return {
        success: true,
        message: 'User created successfully',
        data: {
          userUniqueId: tenantUser.user_unique_id,
          email,
          firstName,
          lastName,
          loginId,
          userCode,
          dateAdded: tenantUser.trs_created_date,
          status,
        },
      };
    } catch (error: any) {
      console.error('CREATE USER ERROR =>', error);

      throw new CustomException(
        error?.message || 'Something went wrong',
        error?.statusCode || 500,
      );
    }
  }

  async deleteUser(token: string, tenant: string, orgTuIds: number[]) {
    try {
      if (!token) throw new CustomException('Token missing', 401);

      if (!orgTuIds?.length)
        throw new CustomException('No users selected', 400);

      const ids = orgTuIds.map(Number);

      //GET USERS
      const users = await this.getPrismaClient().tenant_user.findMany({
        where: {
          org_tu_id: { in: ids },
          tenant_code: tenant,
        },
      });

      if (!users.length) throw new CustomException('Users not found', 404);

      //GET FUSIONAUTH CONFIG

      // const faConfig = await this.getFusionAuthConfig();

      //DELETE FROM FUSIONAUTH

      const deleteResults = await Promise.allSettled(
        users.map((user) =>
          user.user_unique_id
            ? FusionAuthUserDeletion(user.user_unique_id, {
                fusionAuthBaseUrl: process.env.FUSION_AUTH_BASE_URL,
                fusionAuthApiKey: process.env.FUSION_AUTH_API_KEY,
              })
            : Promise.resolve(),
        ),
      );

      console.log('DELETE RESULTS =>', deleteResults);

      //TRACK FAILURES
      const failedUsers: any[] = [];

      deleteResults.forEach((result, index) => {
        if (result.status === 'rejected') {
          failedUsers.push({
            org_tu_id: users[index].org_tu_id,
            reason: result.reason,
          });
        }
      });

      //DELETE DB USERS
      const successIds = users
        .filter((_, i) => deleteResults[i].status === 'fulfilled')
        .map((u) => u.org_tu_id);

      const dbResult = await this.getPrismaClient().$transaction(async (tx) => {
        await tx.app_user.deleteMany({
          where: { org_tu_id: { in: successIds } },
        });

        return await tx.tenant_user.deleteMany({
          where: {
            org_tu_id: { in: successIds },
            tenant_code: tenant,
          },
        });
      });

      //RESPONSE
      return {
        success: true,
        deletedCount: dbResult.count,
        message: 'Users deleted successfully',
        failedUsers,
      };
    } catch (error: any) {
      throw new CustomException(error?.message || 'Multi delete failed', 500);
    }
  }

  async updateUser(
    token: string,
    tenant: string,
    orgTuId: number,
    payload: any,
    ag?: string,
    app?: string,
  ) {
    try {
      if (!token) throw new CustomException('Token missing', 401);

      const {
        email,
        firstName,
        lastName,
        loginId,
        password,
        status,
        userCode,
        accessProfile,
        accessExpires,
        profile,
        isAppAdmin,
        dateAdded,
        mobile,
      } = payload;

      // 1 GET EXISTING USER
      let tenantUniqueId: any = '';
      const existingTenantUser =
        await this.getPrismaClient().tenant_user.findUnique({
          where: { org_tu_id: orgTuId },
        });

      // const faConfig = await this.getFusionAuthConfig();

      if (existingTenantUser?.at_id) {
        tenantUniqueId =
          await this.getApplicationTenantFADetailsCreateIfNotExist(
            tenant,
            existingTenantUser.at_id.toString(),
          );
      } else {
        const possible_FA_tenant_name = `${tenant}-Tenant`;
        const tenantList = await FusionAuthGetTenantList({
          name: possible_FA_tenant_name,
          fusionAuthBaseUrl: process.env.FUSION_AUTH_BASE_URL!,
          fusionAuthApiKey: process.env.FUSION_AUTH_API_KEY!,
        });
        if (tenantList.length > 0) {
          tenantUniqueId = tenantList[0]?.id;
        } else {
          throw 'tenant not found in fusionauth';
        }
      }

      if (!existingTenantUser) throw new CustomException('User not found', 404);

      // UPDATE FUSIONAUTH FIRST
      if (existingTenantUser.user_unique_id) {
        const fusionAuthResult = await FusionAuthUserCreation(
          tenantUniqueId,
          existingTenantUser.user_unique_id,
          firstName,
          lastName,
          loginId,
          email,
          password,
          'PUT',
          {
            fusionAuthBaseUrl: process.env.FUSION_AUTH_BASE_URL,
            fusionAuthApiKey: process.env.FUSION_AUTH_API_KEY,
          },
          mobile,
        );

        function isFusionAuthUserModified(user: any) {
          return user.lastUpdateInstant > user.insertInstant;
        }

        if (!fusionAuthResult || !fusionAuthResult.user) {
          throw new CustomException(' FusionAuth User not found', 404);
        } else {
          if (!isFusionAuthUserModified(fusionAuthResult.user)) {
            throw new CustomException(' FusionAuth User not modified', 404);
          }
        }
      }

      // DB TRANSACTION
      const result = await this.getPrismaClient().$transaction(async (tx) => {
        const tenantUpdateData: any = {
          trs_modified_by: loginId,
          trs_modified_date: new Date(),
        };

        if (firstName) tenantUpdateData.first_name = firstName;

        if (lastName) tenantUpdateData.last_name = lastName;

        if (status) tenantUpdateData.status = status;

        if (userCode) tenantUpdateData.user_code = userCode;

        if (dateAdded) tenantUpdateData.trs_created_date = new Date(dateAdded);

        const updatedTenantUser = await tx.tenant_user.update({
          where: { org_tu_id: orgTuId },
          data: tenantUpdateData,
        });

        let appUser: any = null;

        if (ag && app) {
          const existingAppUser = await tx.app_user.findFirst({
            where: {
              org_tu_id: orgTuId,
              ag_code: ag,
              app_code: app,
            },
          });

          const appUpdateData = {
            access_profile: accessProfile ?? [],
            access_expires: accessExpires ?? null,
            is_app_admin: isAppAdmin ?? false,
            no_of_products_service: String(accessProfile?.length || 0),
          };

          if (existingAppUser) {
            appUser = await tx.app_user.update({
              where: {
                org_au_id: existingAppUser.org_au_id,
              },
              data: appUpdateData,
            });
          } else {
            appUser = await tx.app_user.create({
              data: {
                org_tu_id: orgTuId,
                user_unique_id: existingTenantUser.user_unique_id,
                tenant_code: tenant,
                ag_code: ag,
                app_code: app,

                ...appUpdateData,
              },
            });
          }
        }

        return {
          tenantUser: updatedTenantUser,
          appUser,
        };
      });

      // SUCCESS RESPONSE

      return {
        success: true,
        message: 'User updated successfully',
        data: result,
      };
    } catch (error: any) {
      throw new CustomException(error?.message || 'Update failed', 500);
    }
  }

  async getAllTenantUser(token: string, tenant: string) {
    try {
      if (!token) throw new CustomException('Token missing', 401);
      const users = await this.getPrismaClient().tenant_user.findMany({
        where: {
          tenant_code: tenant,
        },
      });
      return users;
    } catch (error: any) {
      throw new CustomException(error?.message || 'Tenant User not found', 500);
    }
  }
}
