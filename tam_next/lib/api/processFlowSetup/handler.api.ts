import { AxiosService } from "@/lib/utils/axiosService";
import { getCookie } from "@/lib/utils/cookiemgmt";

const authHeader = () => ({
  headers: {
    Authorization: `Bearer ${getCookie("token")}`,
  },
});

export const getHandler = async ({
  tenant,
  tableName = "tam_handler",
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
      `${tenant}/handler/getAllHandler?${params.toString()}`,
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("getHandler error:", error);
    throw error;
  }
};

export const createHandler = async (tenant: string, payload: any) => {
  try {
    const res = await AxiosService.post(
      `${tenant}/handler/createHandler?tableName=tam_handler`,
      payload,
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("createHandler error:", error);
    throw error;
  }
};

export const updateHandler = async ({
  tenant,
  recordId,
  username,
  remarks,
  data,
}: {
  tenant: string;
  recordId: number | string;
  username: string;
  remarks?: string;
  data: any;
}) => {
  try {
    const res = await AxiosService.patch(
      `${tenant}/handler/updateHandler`,
      {
        tableName: "tam_handler",
        recordId,
        username,
        remarks,
        data,
      },
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("updateHandler error:", error);
    throw error;
  }
};

export const deleteHandler = async (tenant: string, id: number | string) => {
  try {
    const res = await AxiosService.delete(
      `${tenant}/handler/deleteHandler/${id}`,
      authHeader()
    );
    return res.data;
  } catch (error) {
    console.error("deleteHandler error:", error);
    throw error;
  }
};