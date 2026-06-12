import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getUserProfiles,
  getTenantUsers,
} from "../api/user-management.api";
import { Toast } from "@/components/Toast";

/* ---------------- USERS ---------------- */

// GET USER PROFILES
export const UseUserProfiles = (
  token: string,
  tenant?: string,
  ag?: string,
  app?: string,
) => {
  return useQuery({
    queryKey: ["user-profiles", tenant, ag, app],

    queryFn: () =>
      getUserProfiles({
        token,
        tenant: tenant!,
        ag: ag!,
        app: app!,
      }),

    enabled: !!token && !!tenant && !!ag && !!app,

    select: (data) =>
      data?.data?.map((val: any) => ({
        key: val.access_profile,
        label: val.access_profile,
      })) ?? [],
  });
};

// GET USERS
export const useUsers = (
  tenant: string,
  ag: string,
  app: string,
  token: string,
  applicationTenantId?: number,
) => {
   let useQ = useQuery({
    queryKey: ["users", tenant, ag, app, applicationTenantId],
    queryFn: () => getUsers({ tenant, ag, app, token, applicationTenantId }),
    select: (data) =>
      data?.data?.map((val: any) => ({
        ...val,
        id: val.org_tu_id,
        edit: "",
      })) ?? [],
    enabled: !!tenant && !!ag && !!app && !!token,
  });
  return useQ
};

// CREATE USER
export const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      body,
      file,
      tenant,
      ag,
      app,
      token,
    }: {
      body: any;
      file?: File | null;
      tenant: string;
      ag: string;
      app: string;
      token: string;
    }) => createUser({ body, tenant, ag, app, token }),

    onSettled(data, error) {
      if (data && data?.success) {
        queryClient.invalidateQueries({
          queryKey: ["users"],
        });
        Toast("success", "User created successfully!");
      } else if (error) {
        Toast("error", "User creation failed!");
      }
    },
  });
};

// UPDATE USER
export const useUpdateUser = (tenant: string, ag: string, app: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      body,
      file,
      tenant,
      orgTuId,
      ag,
      app,
      token,
    }: {
      body: any;
      file?: File | null;
      tenant: string;
      orgTuId: number;
      ag?: string;
      app?: string;
      token: string;
    }) => updateUser({ body, tenant, orgTuId, ag, app, token }),

    onSettled: (data, error) => {
      if (error) {
        const err = error as any;

        if (err?.message === "Network Error") {
          Toast("error", "Server not reachable");
        } else if (err?.response?.data?.message) {
          Toast("error", err.response.data.message);
        } else {
          Toast("error", "User update failed!");
        }

        return;
      }

      if (data) {
        queryClient.invalidateQueries({
          queryKey: ["schedular", "templates"],
        });
        queryClient.invalidateQueries({
          queryKey: ["user-profiles", tenant, ag, app],
        });
        queryClient.invalidateQueries({
          queryKey: ["users", tenant, ag, app],
        });

        Toast("success", "User updated successfully!");
      }
    },
  });
};

// DELETE USER (single or bulk)
export const useDeleteUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      tenant,
      orgTuIds,
      token,
    }: {
      tenant: string;
      orgTuIds: number[];
      token: string;
    }) => deleteUser({ tenant, orgTuIds, token }),

    onSettled(data, error) {
      if (error) {
        Toast("error", "User deletion failed!");
      }
      if (data && data?.success) {
        queryClient.invalidateQueries({ queryKey: ["users"] });
        Toast("success", "User deleted successfully!");
      }
    },
  });
};

export const getAllTenantUsers = (
  tenant: string,
  token: string,
) => {
   let useQ = useQuery({
    queryKey: ["tenantUsers", tenant],
    queryFn: () => getTenantUsers({ tenant, token }),
    select: (data) =>
      data?.map((val: any) => ({
        ...val,
        id: val.org_tu_id,
        edit: "",
      })) ?? [],
    enabled: !!tenant && !!token,
  });
  return useQ
};