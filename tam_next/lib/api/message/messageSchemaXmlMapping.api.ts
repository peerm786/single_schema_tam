import { AxiosService } from "@/lib/utils/axiosService";

export const getAllSchemaXmlMapping = async ({
  tenant,
  token,
  app = "",
  fieldId = [],
  schemaId,
}: {
  tenant: string;
  token: string;
  app?: string;
  fieldId?: number[];
  schemaId?: string;
}) => {
  const params = new URLSearchParams();

  if (app) params.append("app", app);

  if (fieldId.length > 0) {
    params.append("fieldId", JSON.stringify(fieldId));
  }

  if (schemaId) params.append("dataSchemaId", schemaId);

  const res = await AxiosService.get(
    `${tenant}/tam_msg_sch_field_mapping?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const createSchemaXmlMapping = async ({
  tenant,
  token,
  payload,
}: {
  tenant: string;
  token: string;
  payload: Record<string, any>;
}) => {
  const res = await AxiosService.post(
    `${tenant}/tam_msg_sch_field_mapping`,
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

export const updateSchemaXmlMapping = async ({
  tenant,
  token,
  data,
  id,
}: {
  tenant:string
  token: string;
  data: Record<string, any>;
  id: number;
}) => {
  const res = await AxiosService.patch(
    `${tenant}/tam_msg_sch_field_mapping/${id}`,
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

export const deleteSchemaXmlMapping = async ({
  tenant,
  token,
  id,
}: {
  tenant : string
  token: string;
  id: number;
}) => {
  const res = await AxiosService.delete(
    `${tenant}/tam_msg_sch_field_mapping/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
  return res.data;
};
