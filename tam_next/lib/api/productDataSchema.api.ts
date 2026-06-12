import { AxiosService } from "../utils/axiosService";

export const getAllProductDataList = async ({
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
    `${tenant}/tam-product-data-schema/search?app=${app}&product=${product}&search=${search}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data;
};

export const getAllProductDataListById = async ({
  tenant,
  token,
  id,
}: {
  tenant: string;
  token: string;
  id: number;
}) => {
  const res = await AxiosService.get(
    `${tenant}/tam-product-data-schema/${id}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data;
};
