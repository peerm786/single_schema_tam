import { AxiosService } from "../utils/axiosService";

// GET ALL USER PROFILES
export const getUserProfiles = async ({
  token,
  tenant,
  ag,
  app,
}: {
  token: string;
  tenant: string;
  ag: string;
  app: string;
}) => {
  try {
    const searchParams = new URLSearchParams({
      tenant: tenant.toUpperCase(),
      ag,
      app,
    });

    const res = await AxiosService.get(
      `${tenant}/user-management/users/getalluserProfile?${searchParams.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return res.data;
  } catch (error) {
    console.error("Error fetching user profiles:", error);
    throw error;
  }
};

// GET ALL USERS
export const getUsers = async ({
  tenant,
  ag,
  app,
  token,
  applicationTenantId
}: {
  tenant: string;
  ag: string;
  app: string;
  token: string;
  applicationTenantId?: number
}) => {
  try {
    const res = await AxiosService.get(
      `${tenant}/user-management/users/getallusers`,
      {
        params: { tenant: tenant.toUpperCase(), ag, app, applicationTenantId },
        headers: { Authorization: `Bearer ${token}` },
        validateStatus: () => true,
      }
    );

    if (res.status === 200) return res.data;
    return null;
  } catch (error) {
    console.error("Error fetching users:", error);
    return null;
  }
};

// CREATE USER
export const createUser = async ({
  body,
  tenant,
  ag,
  app,
  token,
}: {
  body: any;
  tenant: string;
  ag: string;
  app: string;
  token: string;
}) => {
  try {
    const res = await AxiosService.post(
      `${tenant}/user-management/users/postuser`,
      body,
      {
        params: { tenant, ag, app },
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (res.status === 201) return res.data;
    return null;
  } catch (error) {
    console.error("Error creating user:", error);
    return null;
  }
};

// UPDATE USER
export const updateUser = async ({
  body,
  tenant,
  orgTuId,
  ag,
  app,
  token,
}: {
  body: any;
  tenant: string;
  orgTuId: number;
  ag?: string;
  app?: string;
  token: string;
}) => {
  try {
    const res = await AxiosService.put(
      `${tenant}/user-management/users/update`,
      body,
      {
        params: { tenant, orgTuId, ag, app },
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (res.status === 200) return res.data;
    return null;
  } catch (error) {
    console.error("Error updating user:", error);
    return null;
  }
};

// DELETE USER (single or bulk)
export const deleteUser = async ({
  tenant,
  orgTuIds,
  token,
}: {
  tenant: string;
  orgTuIds: number[];
  token: string;
}) => {
  try {
    const res = await AxiosService.delete(
      `${tenant}/user-management/users/deleteuser`,
      {
        params: { tenant },
        data: { orgTuIds },
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (res.status === 200) return res.data;
    return null;
  } catch (error) {
    console.error("Error deleting user:", error);
    return null;
  }
};

export const getTenantUsers = async ({
  tenant,
  token,
}: {
  tenant: string;
  token: string;
}) => {
  try {
    const res = await AxiosService.get(
      `${tenant}/user-management/users/getallTenantUser`,
      {
        params: { tenant: tenant.toUpperCase() },
        headers: { Authorization: `Bearer ${token}` },
        validateStatus: () => true,
      }
    );

    if (res.status === 200) return res.data;
    return null;
  } catch (error) {
    console.error("Error fetching users:", error);
    return null;
  }
};