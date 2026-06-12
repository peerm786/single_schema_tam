import { AxiosService } from "@/lib/utils/axiosService";
import { getCookie } from "@/lib/utils/cookiemgmt";


const authHeader = () => ({
  headers: {
    Authorization: `Bearer ${getCookie("token")}`,
  },
});

export const getInterface = async ({
  tenant,
  tableName = "tam_interface",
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
}) => {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (page) params.append("page", page.toString());
  if (limit) params.append("limit", limit.toString());
  if (appCode) params.append("app", appCode);
  if (product) params.append("product", product);
  if (tableName) params.append("tableName", tableName.toString());
  try {
    const res = await AxiosService.get(
      `${tenant}/interface/getAllInterface?${params.toString()}`,
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("getInterface error:", error);
    throw error;
  }
};

export const createInterface = async (tenant: string, payload: any, tableName: string = "tam_interface") => {
  try {
    const res = await AxiosService.post(
      `${tenant}/interface/createInterface?tableName=${tableName}`,
      payload,
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("createInterface error:", error);
    throw error;
  }
};

export const updateInterface = async ({
  tenant,
  recordId,
  username,
  remarks,
  data,
  tableName = "tam_interface",
}: {
  tenant: string;
  recordId: number | string;
  username: string;
  remarks?: string;
  data: any;
  tableName?: string;
}) => {
  try {
    const res = await AxiosService.patch(
      `${tenant}/interface/updateInterface?tableName=${tableName}`,
      {
        tableName,
        recordId,
        username,
        remarks,
        data,
      },
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("updateInterface error:", error);
    throw error;
  }
};

export const deleteInterface = async (tenant: string, id: number | string, tableName: string = "tam_interface") => {
  try {
    const res = await AxiosService.delete(
      `${tenant}/interface/deleteInterface/${id}?tableName=${tableName}`,
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("deleteInterface error:", error);
    throw error;
  }
};