import { AxiosService } from "../utils/axiosService";

export const getCdcTableConfig = async (tenant: string, token: string) => {
  try {
    const res = await AxiosService.get(`${tenant}/cdc-table-config`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      validateStatus: () => true,
    });
    if (res.status === 200) {
      return res.data;
    } else {
      return [];
    }
  } catch (error) {
    console.error("Error fetching CDC config:", error);
  }
};

export const postCdcTableConfig = async (tenant: string, token: string, data: any) => {
  try {
    const res = await AxiosService.post(`${tenant}/cdc-table-config`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (res.status === 201) {
      return res.data;
    } else {
      throw new Error("Failed to post data");
    }
  } catch (error) {
    throw error;
  }
};
