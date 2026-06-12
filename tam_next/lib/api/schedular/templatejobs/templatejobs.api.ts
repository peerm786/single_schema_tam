import { AxiosService } from "@/lib/utils/axiosService";
import { getCookie } from "@/lib/utils/cookiemgmt";


const authHeader = () => ({
  headers: {
    Authorization: `Bearer ${getCookie("token")}`,
    "Content-Type": "application/json",
  },
});

// CREATE 
export const createSchJobTemplate = async (
  tenant: string,
  body: Record<string, any>
) => {
  const res = await AxiosService.post(
    `${tenant}/sTemplateJob/post-job-template?tableName=tam_sch_job_template`,
    body,
    authHeader()
  );

  return res.data;
};

// GET ALL 
export const getAllSchJobTemplate = async (
  {
    tenant,
    tableName = "tam_sch_job_template",
    search = "",
    page = 1,
    limit = 10,
    appCode = "",
    product = "",
  }: {
    tenant: string;
    tableName?: string;
    search?: string;
    page?: number;
    limit?: number;
    appCode?: string;
    product?: string;
  }
) => {

  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (page) params.append("page", page.toString());
  if (limit) params.append("limit", limit.toString());
  if (appCode) params.append("app", appCode);
  if (product) params.append("product", product);
  if (tableName) params.append("tableName", tableName.toString());

  const res = await AxiosService.get(
    `${tenant}/sTemplateJob/get-job-template?${params.toString()}`,
    authHeader()
  );

  return res.data;
};

// UPDATE 

export const updateSchJobTemplate = async ({
  tenant,
  id,
  username,
  remarks,
  ...body
}: {
  tenant: string;
  id: number;
  username: string;
  remarks: string;
  [key: string]: any;
}) => {
  const payload = {
    ...body,
    username,
    remarks,
  };

  const res = await AxiosService.patch(
    `${tenant}/sTemplateJob/update-job-template/${id}?tableName=tam_sch_job_template`,
    payload,
    authHeader()
  );

  return res.data;
};

// DELETE 
export const deleteSchJobTemplate = async ({
  tenant,
  id,
}: {
  tenant: string;
  id: number;
}) => {
  const res = await AxiosService.delete(
    `${tenant}/sTemplateJob/delete-job-template/${id}`,
    authHeader()
  );

  return res.data;
};