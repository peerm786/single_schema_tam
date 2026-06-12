import { AxiosService } from "@/lib/utils/axiosService";
import { getCookie } from "@/lib/utils/cookiemgmt";


const authHeader = () => ({
  headers: {
    Authorization: `Bearer ${getCookie("token")}`,
  },
});

export const getProcess = async (
  {
    tenant,
    tableName = "tam_process",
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
    const res = await AxiosService.get(
      `${tenant}/process/getAllProcess?${params.toString()}`,
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("getProcess error:", error);
    throw error;
  }
};



export const createProcess = async ({
  tenant,
  tableName,
  payload,
}: {
  tenant: string;
  tableName: string;
  payload: any;
}) => {
  const params = new URLSearchParams();
  if (tableName) params.append("tableName", tableName);
  try {
    const res = await AxiosService.post(
      `${tenant}/process/createProcess?${params.toString()}`,
      payload,
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("createProcess error:", error);
    throw error;
  }
};

export const updateProcess = async (tenant: string, payload: {
  tableName: string;
  data: any;
  username: string;
  recordId: number | string;
  remarks?: string;
}) => {
  const params = new URLSearchParams();
  if (payload.tableName) params.append("tableName", payload.tableName);
  try {
    const res = await AxiosService.patch(
      `${tenant}/process/updateProcess`,
      payload,
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("updateProcess error:", error);
    throw error;
  }
};

export const deleteProcess = async (tenant: string, id: number | string) => {
  try {
    const res = await AxiosService.delete(
      `${tenant}/process/deleteProcess/${id}`,
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("deleteProcess error:", error);
    throw error;
  }
};

export const getOneProcess = async (tenant: string, id: number | string) => {
  try {
    const res = await AxiosService.get(
      `${tenant}/process/getOneProcess/${id}`,
      authHeader()
    );

    return res.data;
  } catch (error) {
    console.error("getOneProcess error:", error);
    throw error;
  }
};

export const searchProductDataList = async ({
  tenant,
  token,
  search,
  app,
  product,
}: {
  tenant: string;
  token: string;
  app: string;
  product: string;
  search?: string;
}) => {
  const res = await AxiosService.get(
    `${tenant}/process/search?app=${app}&product=${product}&search=${search}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data;
};

export const searchHandler = async (tenant: string, token: string, search:string, app :string, product: string) => {
  try {

  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (app) params.append("app", app);
  if (product) params.append("product", product);
    const res = await AxiosService.get(
      `${tenant}/handler/search?${params.toString()}`,
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("deleteHandler error:", error);
    throw error;
  }
};