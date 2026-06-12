import { AxiosService } from "@/lib/utils/axiosService";
import { getCookie } from "@/lib/utils/cookiemgmt";

const authHeader = () => ({
  headers: {
    Authorization: `Bearer ${getCookie("token")}`,
    "Content-Type": "application/json",
  },
});


export const getFlow = async (
  {
    tenant,
    tableName = "tam_flow",
    search = "",
    page = 1,
    limit = 10,
    appCode = "",
    product = "",
  }: {
    tenant: string;
    tableName?: string;
    search?: string;
    page?: number;
    limit?: number;
    appCode?: string;
    product?: string;
  }
) => {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (page) params.append("page", page.toString());
  if (limit) params.append("limit", limit.toString());
  if (appCode) params.append("app", appCode);
  if (product) params.append("product", product);
  if (tableName) params.append("tableName", tableName.toString());
  try {

    const res = await AxiosService.get(`${tenant}/flow/getAllFlow?${params.toString()}`, authHeader());
    return res.data;
  } catch (error) {
    console.error("getFlow error:", error);
    throw error;
  }
};

export const createFlow = async (tenant: string, payload: any) => {
  try {
    const res = await AxiosService.post(
      `${tenant}/flow/createFlow?tableName=tam_flow`,
      payload,
      authHeader()
    );

    return res.data;
  } catch (error) {
    console.error("createFlow error:", error);
    throw error;
  }
};

export const updateFlow = async ({
  tenant,
  f_id,
  payload,
  username,
  remarks,
}: {
  tenant: string;
  f_id: number | string;
  payload: any;
  username: string;
  remarks?: string;
}) => {
  try {
    const updatedPayload = {
      tableName: "tam_flow",
      data: {
        f_id,
        ...payload,
      },
      username,
      remarks,
    };

    const res = await AxiosService.patch(
      `${tenant}/flow/updateFlow`,
      updatedPayload,
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("updateFlow error:", error);
    throw error;
  }
};

export const deleteFlow = async (tenant: string, id: number | string) => {
  try {
    const res = await AxiosService.delete(
      `${tenant}/flow/deleteFlow/${id}`,
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("deleteFlow error:", error);
    throw error;
  }
};