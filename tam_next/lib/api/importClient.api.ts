import { AxiosService } from "../utils/axiosService";

export interface ImportClientPayload {
  tenant : string;
  pgscript: File;
  token: string;
}

export const importClientApi = async ({
  tenant,
  pgscript,
  token,
}: ImportClientPayload) => {
  const formData = new FormData();

  formData.append("pgscript", pgscript);
  formData.append("confirm", true.toString());

  const res = await AxiosService.post(`${tenant}/import_client`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });

  return res.data;
};
