import { AxiosService } from "../utils/axiosService";
import { getCookie } from "../utils/cookiemgmt";

export const resetPassword = async (tenant: string, payload: any) => {
  try {
    const res = await AxiosService.post(
      `${tenant}/users/resetPassword`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${getCookie('token')}`
        }
      }
    );

    return res.data;
  } catch (error) {
    console.error("Reset password error:", error);
    throw error;
  }
};