import { AxiosService } from "../utils/axiosService";

export interface CommunicationPayload {
  form: Record<string, string>;
  tabEmails: Record<string, string[]>;
  messageContent: any;
  ct_id?: string;
}

export interface CommunicationMeta {
  trs_created_by?: string;
  trs_tenant_id?: string;
  trs_app_code?: string;
  trs_product_code?: string;
  trs_modified_date?: null;  // ✅ Optional for patch
  trs_modified_by?: null;    // ✅ Optional for patch
}

export const getCommunicationInfo = async (tenant: string, token: string, tableName: string, searchQuery?: string, type?: string, page?: number, limit?: number, appCode?: string,
  product?: string) => {
  const params = new URLSearchParams();
  if (tableName) params.append("tableName", tableName.toString());
  if (searchQuery) params.append("search", searchQuery);
  if (type) params.append("type", type);
  if (page) params.append("page", page.toString());
  if (limit) params.append("limit", limit.toString());
  if (appCode) params.append("app", appCode);
  if (product) params.append("product", product);
  try {
    const res = await AxiosService.get(
      `${tenant}/communication_template/getAllComTemp?${params.toString()}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    if (res.status === 200) {
      return res.data;
    }
  } catch (error) {
    console.error("Error fetching get communication details:", error);
  }
};

export const postCommunicationInfo = async ({
  tenant,
  token,
  tableName = "tam_system_setup",
  payload,
}: {
  tenant: string;
  token: string;
  tableName?: string;
  payload: CommunicationPayload & CommunicationMeta;
}) => {
  const res = await AxiosService.post(
    `${tenant}/communication_template/createComTemp?tableName=${tableName}`,
    {
      code: payload.form.Code,
      type: payload.form.Type,
      description: payload.form.Description,
      contact_info: {
        to: payload.tabEmails.to,
        cc: payload.tabEmails.cc || undefined,
        bcc: payload.tabEmails.bcc || undefined,
        sender: payload.tabEmails.sender,
        subject: payload.form.subject || undefined,
        KAFKA_SERVER: payload.tabEmails.KAFKA_SERVER || undefined,
        QUEUE_NAME: payload.tabEmails.QUEUE_NAME || undefined,
      },
      content_info: payload.messageContent,

      trs_created_by: payload.trs_created_by,
      trs_tenant_id: payload.trs_tenant_id,
      trs_app_code: payload.trs_app_code,
      trs_product_code: payload.trs_product_code,
      trs_modified_date: payload.trs_modified_date,
      trs_modified_by: payload.trs_modified_by,
    },
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return res.data;
};

export const patchCommunicationInfo = async ({
  tenant,
  token,
  tableName = "tam_communication_template",
  payload,
  username,
  remarks,
}: {
  tenant: string;
  token: string;
  tableName?: string;
  payload: CommunicationPayload & CommunicationMeta;
  username: string;
  remarks?: string;
}) => {
  if (!payload.ct_id) {
    throw new Error("ct_id is required for update");
  }

  const res = await AxiosService.patch(
    `${tenant}/communication_template/updateComTemp/${payload.ct_id}`, // ✅ from payload
    {
      tableName,
      username,
      remarks,

      code: payload.form.Code,
      type: payload.form.Type,
      description: payload.form.Description,
      contact_info: payload.tabEmails,
      content_info: payload.messageContent,

      trs_created_by: payload.trs_created_by,
      trs_tenant_id: payload.trs_tenant_id,
      trs_app_code: payload.trs_app_code,
      trs_product_code: payload.trs_product_code,
    },
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return res.data;
};

export const deleteCommunicationInfo = async (tenant: string, ct_id: string) => {
  try {
    const res = await AxiosService.delete(
      `${tenant}/communication_template/deleteComTemp/${ct_id}`,
    );
    return res;
  } catch (error) {
    console.error("Error fetching post communication details:", error);
  }
};
