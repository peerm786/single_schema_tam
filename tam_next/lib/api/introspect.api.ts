import { AxiosService } from "../utils/axiosService";

export const introspectToken = async (token: string, tenant: string) => {
  const res = await AxiosService.get(`/${tenant}/users/introspect`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    validateStatus: () => true,
  });

  if (res.status === 200) {
    return res.data
  }
};
