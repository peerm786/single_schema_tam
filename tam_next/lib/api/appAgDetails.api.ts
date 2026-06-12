import { AxiosService } from "../utils/axiosService";

export const getAppAgDetails = async ({
  tenant,
  token,
  key,
}: {
  tenant : string
  token: string;
  key: string;
}) => {
  try {
    const res = await AxiosService.post(
      `${tenant}/getappagdetails`,
      { key },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return res.data;
  } catch (error) {
    console.error("getAppAgDetails error:", error);
    throw error;
  }
};