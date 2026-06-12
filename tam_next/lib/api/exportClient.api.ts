import { AxiosService } from "../utils/axiosService";

export interface ExportClientParams {
  tenant: string;
  ag: string;
  app: any;
  version: string;
  token: string;
}

export interface ExportAllClientParams {
  tenant: string;
  bldc: string[];
  token: string;
}

const buildPayload = ({
  tenant,
  ag,
  app,
  version,
}: Omit<ExportClientParams, "token">) => ({
  setUpKeyInfo: {
    appprefix: `CK:TGA:FNGK:SETUP:FNK:SF:CATK:${tenant}:AFGK:${ag}:AFK:${app?.code}:AFVK:${version}:`,
    tenantprefix: `CK:TGA:FNGK:SETUP:FNK:SF:CATK:TENANT:AFGK:${tenant}:AFK:PROFILE:AFVK:${version}:`,
  },
  tenantCode: tenant,
  bldcKey: `CK:TGA:FNGK:BLDC:FNK:DEV:CATK:${tenant}:AFGK:${ag}:AFK:${app?.code}:AFVK:${version}:bldc`,
});

export const exportClientApi = async ({
  tenant,
  ag,
  app,
  version,
  token,
}: ExportClientParams) => {
  const response = await AxiosService.post(
    `${tenant}/export_client`,
    buildPayload({ tenant, ag, app, version }),
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  const data = response.data;

  return {
    buffer: data.buffer.data,
    fileName: data.fileName ?? "export.json",
    pgScriptFileName: data.pgScriptFileName,
    pgScriptBuffer: data.pgScript.data,
  };
};

export const exportAllClientApi = async ({
  tenant,
  bldc,
  token,
}: ExportAllClientParams) => {
  const response = await AxiosService.post(
    `${tenant}/export_allclient`,
    { bldc },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  const data = response.data;

  return data.data.map((item: any) => ({
    pgScriptFileName: item.postgres?.fileName ?? "export.sql",

    pgScriptBuffer: item.postgres?.pgScript ?? "",
  }));
};