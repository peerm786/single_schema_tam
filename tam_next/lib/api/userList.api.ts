import { UserPermissionResponse } from "../types/settings.type";
import { AxiosService } from "../utils/axiosService";
import { getCookie } from "../utils/cookiemgmt";

export const getUserList = async (tenant: string) => {
  try {
    const response = await AxiosService.get(`${tenant}/users/getUserList`, {
      validateStatus: () => true,
    });
    if (response.status === 200 && Array.isArray(response.data)) {
      return response.data;
    }
    return [];
  } catch (error) {
    console.error("Error fetching user list:", error);
    return [];
  }
};

export const postUser = async ({
  tenant,
  payload,
  token,
}: {
  tenant:string
  payload: any;
  token: string;
}) => {
  try {
    const response = await AxiosService.post(
      `${tenant}/users/createUser`,
      {
        ...payload,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    if (response.status == 201) {
      return response.data;
    }
  } catch (error) {
    console.error("Error posting user ", error);
  }
};

export const updateUser = async ({
  tenant,
  payload,
  token,
}: {
  tenant:string
  payload: any;
  token: string;
}) => {
  try {
    const response = await AxiosService.patch(
      `${tenant}/users/updateUser/${payload?.user_id}`,
      {
        ...payload,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    if (response.status == 201) {
      return response.data;
    }
  } catch (error) {
    console.error("Error updating user ", error);
  }
};

export const deleteUser = async ({
  tenant,
  payload,
  token,
}: {
  tenant:string
  payload: any;
  token: string;
}) => {
  try {
    const res = await AxiosService.delete(`${tenant}/users/deleteUsers`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        userIdList: JSON.stringify(payload),
      },
    });
    if (res.status == 200) {
      return res.data;
    }
  } catch (error) {
    console.error("Error deleting user ", error);
  }
};

export const getCurrentUser = async (tenant: string, token: string) => {
  try {
    const res = await AxiosService.get(`${tenant}/users/getByUser`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  } catch (error) {
    console.error("Error fetching user:", error);
  }
};

export const getUserPermission = async (tenant: string): Promise<UserPermissionResponse> => {
  try {
    const res = await AxiosService.get(
      `${tenant}/user-roles/getRolePermissionByRoleId`,
      {
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
        },
      }
    );

    return res.data;
  } catch (error) {
    console.error("Error fetching user's permission:", error);
    throw error;
  }
};
