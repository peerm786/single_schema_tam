import { AxiosService } from "@/lib/utils/axiosService";
import { getCookie } from "@/lib/utils/cookiemgmt";

const authHeader = () => ({
  headers: {
    Authorization: `Bearer ${getCookie("token")}`,
  },
});

export const getStep = async ( 
 {
  tenant,
  tableName = "tam_step",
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
      `${tenant}/step/getAllStep?${params.toString()}`,   
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("getStep error:", error);
    throw error;
  }
};

export const getStepByFlow = async (tenant: string, flow_code: string) => {
  try {
    const res = await AxiosService.get(
      `${tenant}/step/findByFlow/${flow_code}`,
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("getStepByFlow error:", error);
    throw error;
  }
};

export const createStep = async (tenant: string, tableName: string, payload: any) => {
  const params = new URLSearchParams();
  if (tableName) params.append("tableName", tableName);
  try {
    const res = await AxiosService.post(
      `${tenant}/step/createStep?${params.toString()}`,
      payload,
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("createStep error:", error);
    throw error;
  }
};

export const updateStep = async ({
  tenant,
  s_id,
  recordId,
  username,
  remarks,
  payload,
}: {
  tenant: string;
  s_id: number | string;
  recordId: number;
  username: string;
  remarks?: string;
  payload: any;
}) => {
  const updatedPayload = {
    tableName: "tam_step",
    recordId,
    username,
    remarks,
    data: {
      s_id,
      ...payload,
    },
  };

  try {
    const res = await AxiosService.patch(
      `${tenant}/step/updateStep`,
      updatedPayload,
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("updateStep error:", error);
    throw error;
  }
};

export const deleteStep = async (tenant: string, id: number | string) => {
  try {
    const res = await AxiosService.delete(
      `${tenant}/step/deleteStep/${id}`,
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("deleteStep error:", error);
    throw error;
  }
  
};

export const searchDropDownList = async ({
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
  try {    
    const res = await AxiosService.get(
      `${tenant}/step/search?app=${app}&product=${product}&search=${search}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    return res.data;
  } catch (error) {
    console.error("searchDropDownList error:", error);
    throw error;
  }
};

export const searchFlow = async (tenant: string, token: string, search:string, app :string, product: string) => {
  try {

  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (app) params.append("app", app);
  if (product) params.append("product", product);
    const res = await AxiosService.get(
      `${tenant}/flow/search?${params.toString()}`,
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("deleteFlow error:", error);
    throw error;
  }
};