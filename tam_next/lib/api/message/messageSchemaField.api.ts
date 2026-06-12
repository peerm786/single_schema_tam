import { AxiosService } from "@/lib/utils/axiosService";

export const getAllSchemaFields = async ({
  tenant,
  token,
  search = "",
  page = 1,
  limit = 12,
  app = "",
  product = "",
  schemaId,
}: {
  tenant: string;
  token: string;
  search?: string;
  page?: number;
  limit?: number;
  app?: string;
  product?: string;
  schemaId?: string;
}) => {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  params.append("page", String(page));
  params.append("limit", String(limit));
  if (app) params.append("app", app);
  if (product) params.append("product", product);
  if (schemaId) params.append("schema_id", schemaId);

  const res = await AxiosService.get(
    `${tenant}/tam_msg_sch_field?${params.toString()}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data;
};

export const createSchemaField = async ({
  tenant,
  token,
  payload,
}: {
  tenant: string;
  token: string;
  payload: Record<string, any>;
}) => {
  const res = await AxiosService.post(`${tenant}/tam_msg_sch_field`, payload, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
};

export const updateSchemaField = async ({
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
  const res = await AxiosService.patch(
    `${tenant}/tam_msg_sch_field/${id}`,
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

export const deleteSchemaField = async ({
  tenant,
  token,
  id,
}: {
  tenant: string;
  token: string;
  id: string;
}) => {
  const res = await AxiosService.delete(`${tenant}/tam_msg_sch_field/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};


export const getSearchAllSchemaField = async ({
  tenant,
  token,
  search = "",
  app = "",
  product = "",
}: {
  tenant: string
  token: string;
  search?: string;
  app?: string;
  product?: string;
}) => {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (app) params.append("app", app);
  if (product) params.append("product", product);

  const res = await AxiosService.get(
    `${tenant}/tam_msg_sch_field/search?${params.toString()}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data;
};