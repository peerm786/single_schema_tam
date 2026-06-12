import { AxiosService } from "@/lib/utils/axiosService";

export const getAllMessageSchemaRegistryData = async ({
  tenant,
  token,
  limit,
  page,
  search,
  app,
  product,
}: {
  tenant: string;
  token: string;
  page?: number;
  limit?: number;
  search?: string;
  app?: string;
  product?: string;
}) => {
  const res = await AxiosService.get(
    `http://192.168.2.136:3000/v1/api/registry`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        page: page ?? 1,
        limit: limit ?? 10,
        search: search ?? "",
        app: app ?? "",
        product: product ?? "",
      },
      validateStatus: () => true,
    });

  if (res.status === 200) {
    return res.data;
  } else {
    return {
      data: [],
      count: 0,
      totalPages: 1,
      page: 1,
      limit: 10,
    };
  }
};

export const createMessageSchemaRegistry = async ({
  tenant,
  token,
  payload,
  selectedAppCode,
  selectedProductCode
}: {
  tenant: string;
  token: string;
  payload: FormData;
  selectedAppCode: string | null;
  selectedProductCode: string | null;
}) => {
  const res = await AxiosService.post(
    "http://192.168.2.136:3000/v1/api/registry/import",
    payload,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Tenant-Id": tenant,
        "X-App-Code": selectedAppCode,
        "X-Product-Code": selectedProductCode,
      },
    },
  );

  return res.data;
};

export const updateMessageSchemaRegistry = async ({
  tenant,
  token,
  id,
  data,
}: {
  tenant: string;
  token: string;
  id: string;
  data: Record<string, any>;
}) => {
  const res = await AxiosService.post(
    `http://192.168.2.136:3000/v1/api/registry/import/${id}`,
    data,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );
  return res.data;
};

export const deleteMessageSchemaRegistry = async ({
  tenant,
  token,
  id,
}: {
  tenant: string;
  token: string;
  id: string;
}) => {
  const res = await AxiosService.delete(
    `http://192.168.2.136:3000/v1/api/registry/${id}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return res.data;
};
 