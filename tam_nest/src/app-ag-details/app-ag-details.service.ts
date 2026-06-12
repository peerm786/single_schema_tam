import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotAcceptableException,
  NotFoundException,
} from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import axios from 'axios';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';
import { RedisService } from 'src/redisService';

@Injectable()
export class AppAgDetailsService {
  private readonly redisService: RedisService;
  private readonly filecdnhost: string;
  private readonly filecdnusername: string;
  private readonly filecdnpassword: string;
  private readonly filecdnoutputhost: string;

  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
  ) {
    this.redisService = new RedisService();
    this.filecdnhost = process.env.FILECDN_HOST!;
    this.filecdnusername = process.env.FILECDN_USERNAME!;
    this.filecdnpassword = process.env.FILECDN_PASSWORD!;
    this.filecdnoutputhost = process.env.FILECDN_OUTPUT_HOST!;
  }

  getPrismaClient() {
    return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
  }

  async getAppAgDetails(key: string) {
    const raw = await this.redisService.getJsonData(key);

    if (!raw) {
      throw new NotFoundException(`No data found for key: ${key}`);
    }

    const parsed = JSON.parse(raw);
    const data = Array.isArray(parsed) ? parsed[0] : parsed;

    // const formatted = {
    //   AG: (data?.AG ?? []).map((ag: any) => ({
    //     code: ag.code,
    //     name: ag.name,
    //     APPS: (ag.APPS ?? []).map((app: any) => ({
    //       name: app.name,
    //       code: app.code,
    //       isSaasApplication: app.isSaasApplication,
    //     })),
    //   })),
    // };

    return {
      success: true,
      message: 'AG data retrieved successfully',
      data: data,
    };
  }

  async getAllArtifactWithVersion(input) {
    try {
      if (!input.tenant || !input.appgroup || !input.app) {
        throw new NotAcceptableException('Invalid input parameters');
      }
      const appgroup = input.appgroup;
      const App = input.app;
      let fabric = input.fabric
        ? input.fabric
        : input.isAllFabrics
          ? [
            'PF-PFD',
            'PF-SFD',
            'UF-UFM',
            'UF-UFW',
            'DF-DFD',
            'CDF-IFD',
            'CDF-DPD',
            'API-APIPD',
            'API-APICD',
            'API-ERD',
            'API-MSD',
            'AIF-AIFD',
          ]
          : [
            'UF-UFW',
            'UF-UFM',
            'UF-UFR',
            'API-ERD',
            'API-MSD',
            'CDF-DPD',
            'DF-DFD',
            'PF-PFD',
            'PF-SFD',
            'PF-SCDL',
          ];
      var formkeys = `CK:${input.tenant}:FNGK:AF:FNK:*:CATK:${appgroup}:AFGK:${App}`;
      const keys: string[] = await this.redisService.getKeys(formkeys);

      var arr = keys.filter((key) => fabric.includes(key?.split(':')[5]));
      const updatedKeyarr = arr.map((key) => {
        const parts = key.split(':');
        parts.splice(-1, 1); // Remove the last segment
        return parts.join(':'); // Join the parts back and append ':v1'
      });
      if (input.isAllFabrics) {
        const overallResponse = await Promise.all(
          Array.from(
            updatedKeyarr.filter(
              (item, index) => updatedKeyarr.indexOf(item) === index,
            ),
          ).map(async (keyPrefix) => {
            const response = await this.redisService.getJsonData(
              `${keyPrefix}:AFI`,
            );
            if (response) {
              const versionObj = JSON.parse(response);
              const fabric = keyPrefix.split(':')[5].toLowerCase();
              const catalog = keyPrefix.split(':')[7];
              const artifactGrp = keyPrefix.split(':')[9];
              const artifactName = keyPrefix.split(':')[11];
              const version = keyPrefix.split(':')[13];
              return {
                artifactName,
                version,
                recentlyWorking:
                  input.sortOrder === 'Recently Created'
                    ? versionObj.createdOn
                    : input.sortOrder === 'Recently Modified'
                      ? versionObj.updatedOn
                      : versionObj.updatedOn || versionObj.createdOn,
                fabric,
                catalog,
                artifactGrp,
                isLocked: versionObj.isLocked,
              };
            } else {
              return null;
            }
          }),
        );
        return overallResponse
          .filter((item) => item !== null)
          .sort((a, b) =>
            input.sortOrder === 'Oldest'
              ? new Date(a.recentlyWorking).getTime() -
              new Date(b.recentlyWorking).getTime()
              : new Date(b.recentlyWorking).getTime() -
              new Date(a.recentlyWorking).getTime(),
          );
      } else {
        return updatedKeyarr.filter(
          (item, index) => updatedKeyarr.indexOf(item) === index,
        );
      }
    } catch (error) {
      throw error;
    }
  }

  async getAppearanceData(
    tenant: string,
    appGrpCode: string,
    appCode: string,
    token: string,
  ) {
    try {
      if (!tenant || !appGrpCode || !appCode) {
        throw new BadRequestException('Invalid input parameters');
      }
      const appearanceCacheKey = `CK:TGA:FNGK:SETUP:FNK:SF:CATK:${tenant}:AFGK:${appGrpCode}:AFK:${appCode}:AFVK:v1:appearance`;
      const appAppearanceResponseFromRedis =
        await this.redisService.getJsonData(appearanceCacheKey);
      let tenantAppearancekey = `CK:TGA:FNGK:SETUP:FNK:SF:CATK:TENANT:AFGK:${tenant}:AFK:PROFILE:AFVK:v1:appearance`;
      let selectedPresetKey = 'default';

      if (appAppearanceResponseFromRedis) {
        const appearanceData = JSON.parse(appAppearanceResponseFromRedis) ?? {};
        const {
          tenantAppearancekey: storedTenantAppearanceKey,
          selectedPresetKey: storedSelectedPresetKey,
        } = appearanceData;
        tenantAppearancekey = storedTenantAppearanceKey
          ? storedTenantAppearanceKey
          : tenantAppearancekey;
        selectedPresetKey = storedSelectedPresetKey
          ? storedSelectedPresetKey
          : selectedPresetKey;
      }

      const tenantAppearanceResponse =
        await this.redisService.getJsonData(tenantAppearancekey);
      if (!tenantAppearanceResponse)
        throw new NotFoundException('Data not available');

      const tenantAppearance = JSON.parse(tenantAppearanceResponse) ?? {};
      if (
        !tenantAppearance[selectedPresetKey] ||
        !Object.keys(tenantAppearance[selectedPresetKey]).length
      )
        throw new NotFoundException(
          'Selected Preset for the app not available',
        );
      return {
        ...tenantAppearance[selectedPresetKey],
        presetkey: selectedPresetKey,
      };
    } catch (error) {
      throw error;
    }
  }

  async deleteAsset(url: string) {
    try {
      if (!url) {
        throw new Error('Provide to url to delete asset');
      }
      let updatedUrl = url;
      if (url.startsWith(this.filecdnoutputhost)) {
        updatedUrl = url.replace(
          this.filecdnoutputhost,
          `${this.filecdnhost}/buckets`,
        );
      } else if (!/^https?:\/\//i.test(url)) {
        // no http:// or https://
        updatedUrl = `${this.filecdnhost}/buckets/${url.replace(/^\/+/, '')}`;
      } else {
        updatedUrl = url;
      }
      const res = await axios.delete(`${updatedUrl}`, {
        auth: {
          username: this.filecdnusername,
          password: this.filecdnpassword,
        },
        validateStatus: (status) => status < 500,
      });
      if (res.status == 204) {
        return 'asset deleted successfully';
      } else {
        throw new ConflictException(
          res.data.message || 'Error Occured while deleting file',
        );
      }
    } catch (error) {
      throw error;
    }
  }

  async getObjects(
    bucket: string | undefined,
    folderPath: string | undefined,
    type: 'img' | 'doc' | 'media' | undefined,
  ): Promise<string[]> {
    try {
      if (!bucket || !folderPath || !type)
        throw new BadRequestException('Not enough data to continue');

      const validExtensions = {
        img: [
          '.jpg',
          '.jpeg',
          '.png',
          '.svg',
          '.webp',
          '.ico',
          '.gif',
          '.bmp',
          '.tiff',
          '.heic',
          '.heif',
          '.avif',
          '.jfif',
        ],
        doc: [
          '.txt',
          '.pdf',
          '.doc',
          '.docx',
          '.odt',
          '.rtf',
          '.xls',
          '.xlsx',
          '.csv',
          '.ods',
          '.ppt',
          '.pptx',
          '.odp',
          '.md',
          '.epub',
          '.json',
        ],
        media: [
          '.mp4',
          '.webm',
          '.ogg',
          '.mov',
          '.avi',
          '.wmv',
          '.flv',
          '.mkv',
          '.3gp',
          '.3g2',
          '.mp3',
        ],
      };

      const filesArray = new Set<string>();

      const res = await axios.get(
        `${this.filecdnhost}/buckets/${bucket}/${folderPath}?recursive=false`,
        {
          headers: {
            Accept: 'application/json',
          },
          auth: {
            username: this.filecdnusername,
            password: this.filecdnpassword,
          },
          validateStatus: (status) => status < 500,
        },
      );
      if (
        res.status == 200 &&
        res.data?.Entries &&
        Array.isArray(res.data?.Entries)
      ) {
        res.data?.Entries.forEach((file) => {
          const fullPath = file?.FullPath ?? '';
          const ext = fullPath
            .substring(fullPath.lastIndexOf('.'))
            .toLowerCase();

          if (validExtensions[type].includes(ext)) {
            filesArray.add(`${file.FullPath.replace('/buckets', '')}`);
          }
        });
      }

      return Array.from(filesArray);
    } catch (error) {
      throw error;
    }
  }

  async getTenantProfileTemplate() {
    const tenantProfileTemplate = await this.redisService.getJsonData(
      'CK:TRL:FNGK:AFR:FNK:PORTAL:CATK:SETUP:AFGK:TENANT:AFK:TPC:AFVK:v1:TPI',
      'TORUS',
    );
    if (tenantProfileTemplate) {
      return { ...JSON.parse(tenantProfileTemplate), AG: [] };
    } else {
      throw new RpcException({
        message: 'Tenant Profile AFR not found',
        statusCode: 400,
      });
    }
  }

  async getTenantProfile(tenant: string): Promise<any> {
    try {
      const tenantProfileAmdKey = `CK:TGA:FNGK:SETUP:FNK:SF:CATK:TENANT:AFGK:${tenant}:AFK:PROFILE:AFVK:v1:tpc`
      let dbResponse = await this.getPrismaClient().torus_amd_registry.findUnique({
        where: {
          full_key: tenantProfileAmdKey
        }
      })
      let tenantProfile = dbResponse ? dbResponse.data : null
      if (tenantProfile) {
        return tenantProfile
      } else {
        const responseFromRedis = await this.redisService.getJsonData(
          `CK:TGA:FNGK:SETUP:FNK:SF:CATK:TENANT:AFGK:${tenant}:AFK:PROFILE:AFVK:v1:tpc`,
        );
        if (responseFromRedis) {
          tenantProfile = JSON.parse(responseFromRedis);
        } else {
          throw new NotFoundException('Tenant Profile not found');
        }
      }
    } catch (error) {
      throw error;
    }
  }
}
