import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deletRole, getRolesList, postRole, updateRole } from "../api/roles.api";
import { Toast } from "@/components/Toast";
import { useTenant } from "@/app/[tenant]/TenantProvider";

export const useFetchRolesList = (page: number, limit: number) => {
  const tenant = useTenant();
  return useQuery({
    queryKey: ["trs_app_mngr_role_list_get", page, limit],
    queryFn: () => getRolesList(tenant, page, limit),
    select: (data) => {
      return data
    },
  });
};

export const useRolesDataPostMutationQuery = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["trs_app_mngr_role_update_pst"],
    mutationFn: postRole,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["trs_app_mngr_role_list_get"],
      });
    },

    onError: (error) => {
      throw error
    },
  });
};

export const useRoleDataDeleteMutationQuery = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["trs_app_mngr_role_list_delete"],
    mutationFn: deletRole,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["trs_app_mngr_role_list_get"],
      });
    },
  });
}

export const useRoleDataUpdateMutationQuery = (setRoles: any) => {

  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["trs_app_mngr_role_list_update"],
    mutationFn: updateRole,

    onSuccess: () => {

      setRoles((prev: any) =>
        prev.map((role: any) => ({
          ...role,
          modifyFlag: false
        }))
      );

      queryClient.invalidateQueries({
        queryKey: ["trs_app_mngr_role_list_get"],
        exact: false
      });

    },

    onSettled: (data, error) => {

      if (error) {
        const err = error as any;

        if (err?.message === "Network Error") {
          Toast("error", "Server not reachable");
        } else if (err?.response?.data?.message) {
          Toast("error", err.response.data.message);
        } else {
          Toast("error", "Failed to generate code");
        }

        return;
      }

      if (data) {


        queryClient.invalidateQueries({
          queryKey: ["trs_app_mngr_role_list_get"],
          exact: false
        });

        Toast("success", "Role updated successfully!");

      }
    },

  });
};

