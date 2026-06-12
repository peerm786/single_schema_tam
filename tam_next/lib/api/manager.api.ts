import { AxiosService } from "../utils/axiosService";
import { Key } from "@react-types/shared";
import { getCookie } from "../utils/cookiemgmt";

export const codeGeneration = async (primaryKey: string, tenant: string) => {
  try {
    const TORUS_PORTAL = process.env.NEXT_PUBLIC_TORUS_API_URL;
    const token = getCookie("token");

    const response = await AxiosService.post(
      `${TORUS_PORTAL}/tgw-codeGeneration`,
      {
        primaryKey,
        tenant,
        isReleasedFromTam : true
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return response.data;
  } catch (error: any) {
    console.error("Error while generating code:", error);
    throw error;
  }
};

export const getSystemSetup = async (
  tenant:string,
  approval_tablename: Key[],
  role: string,
): Promise<any[]> => {
  try {
    const tableName = approval_tablename?.[0];
    if (!tableName) throw new Error("Table name not selected");

    const response = await AxiosService.get(`${tenant}/releaseMmanagement/showData`, {
      params: {
        tableName,
        role,
      },
      headers: {
        Authorization: `Bearer ${getCookie("token")}`,
      },
      validateStatus: () => true,
    });

    if (response.status === 200) {
      return response.data;
    }

    return [];
  } catch (error) {
    console.error("Error fetching system setup:", error);
    return [];
  }
};

export const getApprovalList = async (tenant: string): Promise<any[]> => {
  try {
    const response = await AxiosService.get(`${tenant}/releaseMmanagement/listTable`, {
      params: {
        tableName: "tam_cdc_approval_process",
      },
      headers: {
        Authorization: `Bearer ${getCookie("token")}`,
      },
      validateStatus: () => true,
    });

    if (response.status === 200) {
      return response.data;
    }

    return [];
  } catch (error) {
    console.error("Error fetching approval list:", error);
    return [];
  }
};

export const approveChange = async ({
  tenant,
  approvalId,
  approvalStatus,
  username,
  remarks,
}: {
  tenant: string;
  approvalId: number;
  approvalStatus: "APPROVED" | "REJECTED";
  username: string;
  remarks: string;
}) => {
  try {
    const response = await AxiosService.post(
      `${tenant}/app_deploy_detail/approve_change`,
      { approvalId, approvalStatus, username, remarks },
      {
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
          "Content-Type": "application/json",
        },
      },
    );

    return response.data;
  } catch (error) {
    console.error("Error approving change:", error);
    throw error;
  }
};

export const createAppDeployDetail = async (tenant: string, data: any) => {
  try {
    const response = await AxiosService.post(
      `${tenant}/app_deploy_detail`,
      {
        ...data,
      },
      {
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
          "Content-Type": "application/json", // ✅ better here
        },
      },
    );

    if (response.status === 200 || response.status === 201) {
      return response.data;
    }
  } catch (error) {
    console.error("Error creating deploy detail:", error);
  }
};

export const updateAppDeployDetail = async (tenant: string, data: any) => {
  try {
    const response = await AxiosService.patch(
      `${tenant}/app_deploy_detail/update`,
      {
        ...data,
      },
      {
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
          "Content-Type": "application/json", // ✅ better here
        },
      },
    );

    if (response.status === 200 || response.status === 201) {
      return response.data;
    }
  } catch (error) {
    console.error("Error creating deploy detail:", error);
  }
};

export const approveChangeByRecord = async ({
  tenant,
  approvalId,
  approvalStatus,
  username,
  remarks,
}: {
  tenant: string;
  approvalId: number;
  approvalStatus: "APPROVED" | "REJECTED";
  username: string;
  remarks: string;
}) => {
  try {
    const response = await AxiosService.post(
      `${tenant}/app_deploy_detail/approve_change`,
      { approvalId, approvalStatus, username, remarks },
      {
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
          "Content-Type": "application/json",
        },
      },
    );

    return response.data;
  } catch (error) {
    console.error("Error approving change by record:", error);
    throw error;
  }
};

export const getReleaseManagementData = async (
  tenant: string,
  tableName: string,
  page?: number,
  limit?: number,
  search?: string,
  appCode?: string,
  product?: string,
) => {
  const params = new URLSearchParams();
  if (tableName) params.append("tableName", tableName.toString());
  if (search) params.append("search", search);
  if (page) params.append("page", page.toString());
  if (limit) params.append("limit", limit.toString());
  if (appCode) params.append("app", appCode);
  if (product) params.append("product", product);
  try {
    const response = await AxiosService.get(
      `${tenant}/app_deploy_detail?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
          "Content-Type": "application/json",
        },
        validateStatus: () => true,
      },
    );

    if (response.status === 200) {
      return response.data;
    }

    return [];
  } catch (error) {
    console.error("Error fetching release management data:", error);
    return [];
  }
};

export const syncToRedis = async (tenant: string, deploy_id: string | number) => {
  try {
    const res = await AxiosService.post(
      `${tenant}/redis_sync`,
      {
        deploy_id,
      },
      {
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
        },
      },
    );
    return res.data;
  } catch (error) {
    console.error("Error syncing to redis:", error);
    throw error;
  }
};
