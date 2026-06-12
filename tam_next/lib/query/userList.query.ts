import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteUser,
  getCurrentUser,
  getUserList,
  getUserPermission,
  postUser,
  updateUser,
} from "../api/userList.api";
import { getCookie } from "../utils/cookiemgmt";
import { Toast } from "@/components/Toast";
import { useTenant } from "@/app/[tenant]/TenantProvider";

export const useFetchUserList = () => {
  const tenant = useTenant();
  return useQuery({
    queryKey: ["trs_app_mngr_usr_list_get"],
    queryFn: () => getUserList(tenant),
    select: (data) =>
      data.map((user) => ({
        ...user,
        id: user.user_id,
        name: `${user.firstName} ${user.lastName}`,
      })),
  });
};

export const useUserDataPostMutationQuery = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  return useMutation({
    mutationKey: ["trs_app_mngr_usr_list_pst"],
    mutationFn: postUser,


    onSettled: (data, error) => {

      if (error) {
        const err = error as any;

        if (err?.message === "Network Error") {
          Toast("error", "Server not reachable");
        } else if (err?.response?.data?.message) {
          Toast("error", err.response.data.message);
        } else {
          Toast("error", "Failed to create/update user");
        }

        return;
      }

      if (data) {
        queryClient.invalidateQueries({
          queryKey: ["trs_app_mngr_current_user", `${token}`],
        });
        queryClient.invalidateQueries({
          queryKey: ["trs_app_mngr_usr_list_get"],
        });
        Toast("success", " User created successfully!");
      }
    },

  });
};

export const useUserDataUpdateMutationQuery = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["trs_app_mngr_usr_list_update"],
    mutationFn: updateUser,
    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: ["trs_app_mngr_usr_list_get"],
      });
      Toast("success", res?.message || "User updated successfully");
    },

    onError: (error: any) => {
      Toast("error", "Error updating user", error); // 👈
    },
  });
};

export const useUserDataUpdateTokenMutationQuery = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["trs_app_mngr_usr_list_update"],
    mutationFn: updateUser,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["trs_app_mngr_usr_list_get"],
      });
    },
  });
};

export const useUserDataDeleteMutationQuery = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["trs_app_mngr_usr_list_delete"],
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["trs_app_mngr_usr_list_get"],
      });
    },
  });
};

export const useCurrentUser = () => {
  const token = getCookie("token");
  const tenant = useTenant();
  return useQuery({
    queryKey: ["trs_app_mngr_current_user", `${token}`],
    queryFn: () => getCurrentUser(tenant, token),
    enabled: () => (token ? true : false),
  });
};

export const usegetUsersPermission = () => {
  const tenant = useTenant();
  return useQuery({
    queryKey: ["user-permission"],
    queryFn: () => getUserPermission(tenant),


  });
};
