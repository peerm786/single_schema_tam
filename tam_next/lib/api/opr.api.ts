import { AxiosService } from "../utils/axiosService";

// COMMON HELPER
const getHeaders = (
  tenant: string,
  ag: string,
  app: any,
  token: string,
  username?: string,
) => ({
  Authorization: `Bearer ${token}`,
  tenant : tenant.toUpperCase(),
  ag,
  app,
  ...(username && { username }),
});

// GET APP SECURITY (MASTER + MATRIX)
export const getAppSecurityData = async (
  tenant: string,
  ag: string,
  app: string,
  token: string,
) => {
  try {
    const res = await AxiosService.get(`${tenant}/opr/app-security`, {
      headers: getHeaders(tenant.toUpperCase(), ag, app, token),
      validateStatus: (status: number) => status < 500,
    });

    if (res.status === 200) {
      return (
        res.data?.data || {
          orgMaster: [],
          orgMatrix: [],
        }
      );
    }

    return {
      orgMaster: [],
      orgMatrix: [],
    };
  } catch (error) {
    console.error("Error fetching app security data:", error);
    return {
      orgMaster: [],
      orgMatrix: [],
    };
  }
};

export const postOrgData = async ({
  tenant,
  ag,
  app,
  orgMasterData,
  orgMatrixData,
  token,
}: {
  tenant: string;
  ag: string;
  app: any;
  token: string;
  orgMasterData: any[];
  orgMatrixData: any[];
}) => {
  try {
    const res = await AxiosService.post(
      `${tenant}/opr/postOrgData`,
      {
        ag,
        app,
        masterData: orgMasterData,
        matrixData: orgMatrixData,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    if (res.status === 201) {
      return res.data;
    }
  } catch (error) {
    throw error;
  }
};

// GET SECURITY TEMPLATE
export const getAppSecurityTemplate = async (
  tenant: string,
  ag: string,
  app: string,
  token: string,
) => {
  try {
    const res = await AxiosService.get(`${tenant}/opr/security-template`, {
      headers: getHeaders(tenant.toUpperCase(), ag, app, token),
      validateStatus: (status: number) => status < 500,
    });

    if (res.status === 200) {
      return res.data?.data || [];
    }

    return [];
  } catch (error) {
    console.error("Error fetching security template:", error);
    return [];
  }
};

// CREATE / UPDATE MASTER
export const saveOprMaster = async (
  body: any[],
  tenant: string,
  ag: string,
  app: string,
  token: string,
  username: string,
) => {
  try {
    const res = await AxiosService.post(`${tenant}/opr/master`, body, {
      headers: getHeaders(tenant, ag, app, token, username),
      validateStatus: (status: number) => status < 500,
    });

    if (res.status === 200 || res.status === 201) {
      return res.data;
    }

    return {
      message: "Failed to save master",
    };
  } catch (error) {
    console.error("Error saving OPR master:", error);
    return {
      message: "Error saving master",
    };
  }
};
