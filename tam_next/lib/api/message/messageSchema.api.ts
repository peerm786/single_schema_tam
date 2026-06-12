import { AxiosService } from "@/lib/utils/axiosService";

export const getAllMessageSchemas = async ({
  tenant,
  token,
  search = "",
  page = 1,
  limit = 12,
  app = "",
  product = "",
}: {
  tenant: string;
  token: string;
  search?: string;
  page?: number;
  limit?: number;
  app?: string;
  product?: string;
}) => {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  params.append("page", String(page));
  params.append("limit", String(limit));
  if (app) params.append("app", app);
  if (product) params.append("product", product);

  const res = await AxiosService.get(
    `${tenant}/tam_msg_sch?${params.toString()}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data;
};

export const createMessageSchema = async ({
  tenant,
  token,
  payload,
}: {
  tenant: string;
  token: string;
  payload: Record<string, any>;
}) => {
  const res = await AxiosService.post(`${tenant}/tam_msg_sch`, payload, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
};

export const updateMessageSchema = async ({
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
  const res = await AxiosService.patch(`${tenant}/tam_msg_sch/${id}`, data, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
};

export const deleteMessageSchema = async ({
  tenant,
  token,
  id,
}: {
  tenant: string;
  token: string;
  id: string;
}) => {
  const res = await AxiosService.delete(`${tenant}/tam_msg_sch/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const getAllMessageSchemasDataType = async (
  tenant: string,
  search: string,
  page: number,
  limit: number,
  token: string,
  app?: string,      // ✅ add
  product?: string,  // ✅ add
) => {
  const params = new URLSearchParams();
  if (search) params.append("name", search); 
  if (app) params.append("app", app);   
  if (product) params.append("product", product);
  params.append("page", String(page ?? 1));
  params.append("limit", String(limit ?? 20));

  const res = await AxiosService.get(`${tenant}/message_data_types`, {
    headers: { Authorization: `Bearer ${token}` },
    params,
  });
  return res.data;
};

export const createMessageSchemaDataType = async ({
  tenant,
  token,
  payload,
}: {
  tenant: string
  token: string;
  payload: Record<string, any>;
}) => {
  const res = await AxiosService.post(
    `${tenant}/message_data_types`,
    payload,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );
  return res.data;
};

export const updateMessageSchemaDataType = async ({
  tenant,
  token,
  id,
  data,
}: {
  tenant: string
  token: string;
  id: string;
  data: Record<string, any>;
}) => {
  const res = await AxiosService.patch(
    `${tenant}/message_data_types/${id}`,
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

export const deleteMessageSchemaDataType = async ({
  tenant,
  token,
  id,
}: {
  tenant: string
  token: string;
  id: string;
}) => {
  const res = await AxiosService.delete(
    `${tenant}/message_data_types/${id}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return res.data;
};

export const getSearchAllMessageSchemas = async ({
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
    `${tenant}/tam_msg_sch/search?${params.toString()}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data;
};

export const getSearchAllMessageDataType = async ({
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
    `${tenant}/message_data_types/search?${params.toString()}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data;
};

export const getAllXmlData = async (tenant: string, id: number, token: string) => {
  const res = await AxiosService.get(
    `${tenant}/tam_msg_sch/getALLDataForXml?id=${id}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return res.data;
};
