import { AxiosService } from "../utils/axiosService";
import { getCookie } from "../utils/cookiemgmt";

export interface SystemSetupPayload {
  product: string;
  setup_code: string;
  interface_product: string;
  category: string;
  sub_category: string;
  purpose: string;
  setup_value: Record<string, any>[];
}

export interface SystemSetupMeta {
  trs_created_by?: string;
  trs_tenant_id?: string;
  trs_app_code?: string;
  trs_product_code?: string;
  trs_created_date?: string | null;
  trs_modified_by?: string | null;
  trs_modified_date?: string | null;
}

export const getFieldsForKeys = async ({
  tenant,
  token,
  key,
}: {
  tenant: string;
  token: string;
  key: string;
}) => {
  try {
    const res = await AxiosService.post(
      `${tenant}/system_setup/getfieldsforkeys`,
      { key },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return res.data;
  } catch (error) {
    console.error("getFieldsForKeys error:", error);
    throw error;
  }
};

export const getAllSystemSetup = async ({
  tenant,
  token,
  tableName = "tam_system_setup",
  search = "",
  type,
  currentPage = 1,
  limit = 10,
  appCode = "",
  product = "",
}: {
  tenant: string;
  token: string;
  tableName?: string;
  search?: string;
  type?: string;
  currentPage?: number;
  limit?: number;
  appCode?: string;
  product?: string;
}) => {
  try {
    const params = new URLSearchParams();
    if (tableName) params.append("tableName", tableName.toString());
    if (search) params.append("search", search);
    if (type) params.append("type", type);
    if (currentPage) params.append("page", String(currentPage));
    if (limit) params.append("limit", String(limit));
    if (appCode) params.append("app", appCode);
    if (product) params.append("product", product);
    const res = await AxiosService.get(
      `${tenant}/system_setup/findAllSystemSetUp?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return res.data;
  } catch (error) {
    console.error("getAllSystemSetup error:", error);
    throw error;
  }
};

export const createSystemSetup = async ({
  tenant,
  token,
  tableName = "tam_system_setup",
  payload,
}: {
  tenant: string;
  token: string;
  tableName: string;
  payload: SystemSetupPayload & SystemSetupMeta;
}) => {
  try {
    const res = await AxiosService.post(
      `${tenant}/system_setup/createSystemSetUp?tableName=${tableName}`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return res.data;
  } catch (error) {
    console.error("createSystemSetup error:", error);
    throw error;
  }
};

export const updateSystemSetup = async ({
  tenant,
  token,
  id,
  username,
  remarks,
  data,
}: {
  tenant: string;
  token: string;
  id: number | string;
  username: string;
  remarks: string;
  data: Record<string, any>;
}) => {
  try {
    const res = await AxiosService.patch(
      `${tenant}/system_setup/updateSystemSetup/${id}`,
      {
        tableName: "tam_system_setup",
        username,
        remarks,
        data,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return res.data;
  } catch (error) {
    console.error("updateSystemSetup error:", error);
    throw error;
  }
};

export const deleteSystemSetup = async ({
  tenant,
  token,
  id,
}: {
  tenant: string;
  token: string;
  id: number | string;
}) => {
  try {
    const res = await AxiosService.delete(
      `${tenant}/system_setup/deleteSystemSetup/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return res.data;
  } catch (error) {
    console.error("deleteSystemSetup error:", error);
    throw error;
  }
};

export const getSetupCode = async (
  tenant: string,
  rule_id: string,
  params?: {
    page?: number;
    limit?: number;
  },
) => {
  try {
    const res = await AxiosService.get(
      `${tenant}/system_setup/getSetupCode/${rule_id}`,
      {
        headers: {
          "Content-Type": "application/json",
        },
        params,
      },
    );

    return res.data;
  } catch (error) {
    console.error("getSetupCode error:", error);
    throw error;
  }
};

export const getRuleSetupListApi = async ({
  tenant,
  page = 1,
  limit = 20,
}: {
  tenant: string;
  page?: number;
  limit?: number;
}) => {
  const token = getCookie("token");
  try {
    const res = await AxiosService.get(`${tenant}/rule-setup/list`, {
      params: {
        page,
        limit,
        tableName: "tam_rule_setup",
      },

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    return res.data;
  } catch (error) {
    console.error("getRuleSetupListApi error:", error);
    throw error;
  }
};

  export const getAllProductDataList = async ({
    tenant,
    token,
    ag_code,
    app_code,
    search,
  }: {
    tenant: string;
    token: string;
    ag_code: string;
    app_code: string;
    search?: string;
  }) => {
    const res = await AxiosService.get(
      `${tenant}/system_setup/search?ag_code=${ag_code}&app_code=${app_code}&search=${search}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    return res.data?.data ?? [];
  };
