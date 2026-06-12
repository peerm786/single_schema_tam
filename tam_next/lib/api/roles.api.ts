import { AxiosService } from "../utils/axiosService";
import { Role } from "@/lib/types/settings.type";


export const getRolesList = async (tenant: string, page: number, limit: number) => {
  try {
    const response = await AxiosService.get(`${tenant}/user-roles/getAllPermission`, {
      params: {
        page: page,
        limit: limit
      },
      validateStatus: () => true,
    });
    if (response.status === 200) {
      return response.data;
    }
    return [];
  } catch (error) {
    console.error("Error fetching roles", error);
    return [];
  }
};

export const postRole = async ({ tenant, payload }: { tenant: string; payload: Partial<Role> }) => {
  try {
    const response = await AxiosService.post(
      `${tenant}/user-roles/createPermission`,
      payload
    );

    return response.data;
  } catch (error) {
    console.error("Error posting role", error);
    throw error;
  }
};

export const deletRole = async ({
  tenant,
  payload
}: {
  tenant: string;
  payload: any;
}) => {
  try {
    const res = await AxiosService.delete(`${tenant}/user-roles/deletePermission`, {
      params: {
        roleIdList: JSON.stringify(payload),
      },
    });
    if (res.status == 200) {
      return res.data;
    }
  } catch (error) {
    console.error("Error deleting user ", error);
  }
};

export const updateRole = async ({
  tenant,
  payload
}: {
  tenant : string;
  payload: any;
}) => {
  try {
    const response = await AxiosService.post(
      `${tenant}/user-roles/updateMultiRoleMultiUser`, payload,
    );
    if (response.status == 201) {
      return response.data;
    }
  } catch (error) {
    console.error("Error updating user ", error);
  }
};