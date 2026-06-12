import { AxiosService } from "../utils/axiosService";

export const getJobActions = async ({
  tenant,
  token,
}: {
  tenant: string
  token: string;
}) => {
  try {
    const res = await AxiosService.get(
      `${tenant}/sJob/get-jobAction`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return res.data;
  } catch (error) {
    console.error("getJobActions error:", error);
    throw error;
  }
};