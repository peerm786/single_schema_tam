import { AxiosService } from "@/lib/utils/axiosService";

export const getAllSchemaConstraints = async ({
  tenant,
  token,
  search = "",
  page = 1,
  limit = 12,
  app = "",
  product = "",
  fieldId,
  schemaId,
}: {
  tenant: string;
  token: string;
  search?: string;
  page?: number;
  limit?: number;
  app?: string;
  product?: string;
  fieldId?: string;
  schemaId?: string;
}) => {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  params.append("page", String(page));
  params.append("limit", String(limit));
  if (app) params.append("app", app);
  if (product) params.append("product", product);
  if (fieldId) params.append("field_id", fieldId);
  if (schemaId) params.append("schema_id", schemaId);

  const res = await AxiosService.get(
    `${tenant}/tam_msg_sch_field_constraint?${params.toString()}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data;
};

export const createSchemaConstraint = async ({
  tenant,
  token,
  payload,
}: {
  tenant: string;
  token: string;
  payload: Record<string, any>;
}) => {
  const res = await AxiosService.post(
    `${tenant}/tam_msg_sch_field_constraint`,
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

export const updateSchemaConstraint = async ({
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
    `${tenant}/tam_msg_sch_field_constraint/${id}`,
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

export const deleteSchemaConstraint = async ({
  tenant,
  token,
  id,
}: {
  tenant: string
  token: string;
  id: string;
}) => {
  const res = await AxiosService.delete(
    `${tenant}/tam_msg_sch_field_constraint/${id}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return res.data;
};
