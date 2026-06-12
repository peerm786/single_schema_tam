import { AxiosService } from "../utils/axiosService";
import { getCookie } from "../utils/cookiemgmt";

export const getByUserId = async (tenant: string) => {
  try {
    const res = await AxiosService.get(`${tenant}/users/getByUser`, {
      headers: {
        Authorization: `Bearer ${getCookie('token')}`
      }
    });
    return res.data;
  } catch (error) {
    console.error("Error fetching user:", error);
  }
};