import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  approveChange,
  approveChangeByRecord,
  codeGeneration,
  createAppDeployDetail,
  getApprovalList,
  getReleaseManagementData,
  getSystemSetup,
  syncToRedis,
  updateAppDeployDetail,
} from "../api/manager.api";
import { pendingToast, Toast, updateToast } from "@/components/Toast";
import { useTenant } from "@/app/[tenant]/TenantProvider";

export const useCodeGenerationMutation = () => {
  return useMutation({
    mutationFn: async ({
      primaryKey,
      tenant,
    }: {
      primaryKey: string;
      tenant: string;
    }) => {
      return await codeGeneration(primaryKey, tenant);
    },
    onMutate: () => {
      return pendingToast("Generating code...");
    },
    onSettled: (data, error, _, toastId) => {
      if (error) {
        updateToast(
          toastId as string,
          "error",
          "Code generation failed",
          error,
        );
        return;
      }
      if (data) {
        updateToast(toastId as string, "success", "Code generation completed successfully");
      }
    },
  });
};

export const useChangeApprovalTableData = (
  approval_tablename: any,
  role: string,
) => {
  const queryClient = useQueryClient();
  const tenant = useTenant();

  const query = useQuery({
    queryKey: ["changeApproval_tableData", approval_tablename, role],
    queryFn: async () => {
      return await getSystemSetup(tenant, approval_tablename, role);
    },
    enabled: !!approval_tablename,
    select: (data: any) => {
      return data.data
        .map((item: any) => ({
          id: Number(item?.approval_id),
          ...item,
        }))
        .sort((a: any, b: any) => a.id - b.id);
    },
    staleTime: 0,
    refetchOnMount: true,
  });

  // Invalidate function to call manually when needed
  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: ["changeApproval_tableData", approval_tablename, role],
    });
  };

  return { ...query, invalidate };
};

export const useReleaseManagementTableData = (
  tableName: string,
  page?: number,
  limit?: number,
  search?: string,
  enabled = true,
  appCode = "",
  product = "",
) => {
  const tenant = useTenant();
  return useQuery({
    queryKey: ["tam_app_deploy_dtl", page, limit, search, appCode, product],

    queryFn: async () => {
      return await getReleaseManagementData(
        tenant,
        tableName,
        page,
        limit,
        search,
        appCode,
        product,
      );
    },
    // enabled: enabled && !!appCode,
    enabled: enabled && !!appCode && appCode !== "0000",

    select: (data) => {
      const result = (data?.data ?? [])
        .map((item: any) => ({
          id: Number(item?.deploy_id || item?.id),
          ...item,
        }))
        .sort((a: any, b: any) => b.id - a.id);
      return {
        ...data,
        data: result,
      };
    },
  });
};

export const useChangeApprovalTableNameList = () => {
  const tenant = useTenant();
  return useQuery({
    queryKey: ["approval_list_TableNameList"],

    queryFn: async () => {
      return await getApprovalList(tenant);
    },

    select: (response: any) => {
      const list = response?.data?.data ?? response?.data ?? response ?? [];

      if (!Array.isArray(list)) return [];

      return list.map((item: string) => ({
        key: item,
        label: item.split("_").join(" "),
      }));
    },

    enabled: true,
    staleTime: 0,
    refetchOnMount: true,
  });
};

export const useApproveByInsert = (approval_tablename: any) => {
  const queryClient = useQueryClient();
  const tenant = useTenant();

  return useMutation({
    mutationKey: ["approve_change_by_insert"],
    mutationFn: approveChange,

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
          queryKey: ["changeApproval_tableData"],
        });
        queryClient.invalidateQueries({
          queryKey: approval_tablename,
          refetchType: "all", // refetches even inactive/unmounted queries
        });
        queryClient.resetQueries({
          queryKey: approval_tablename,
        });
      }
    },
  });
};

export const useApprovedByUpdate = (selectedApproval: any) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["approve_change_by_update"],
    mutationFn: approveChangeByRecord,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["changeApproval_tableData"],
      });
      queryClient.invalidateQueries({
        queryKey: selectedApproval,
        refetchType: "all",
      });
      queryClient.resetQueries({
        queryKey: selectedApproval,
      });
    },

    onError: (error) => {
      console.error("Approval mutation failed:", error); // ✅ error handle
    },
  });
};

export const useCreateAppDeployDetail = () => {
  const queryClient = useQueryClient();
  const tenant = useTenant();

  return useMutation({
    mutationKey: ["create_app_deploy_detail"],
    mutationFn: async (data: any) => {
      if (data?.status == "UPDATE") {
        return await updateAppDeployDetail(tenant, data);
      }
      return await createAppDeployDetail(tenant, data);
    },

    onSuccess: (data) => {
      if (data?.success) {
        queryClient.invalidateQueries({
          queryKey: ["tam_app_deploy_dtl"],
          refetchType: "all",
        });

        queryClient.resetQueries({
          queryKey: ["tam_app_deploy_dtl"],
        });
      } else {
        console.error("Approval failed");
      }
    },

    onError: (error) => {
      console.error("Create App Deploy Detail failed:", error);
    },
  });
};

export const useSyncToRedis = () => {
  const tenant = useTenant();
  return useMutation({
    mutationKey: ["sync_to_redis"],
    mutationFn: async (deploy_id: number) => {
      return await syncToRedis(tenant, deploy_id);
    },
    onMutate: () => {
      return pendingToast("Syncing AMD Keys to the target redis...");
    },
    onSettled: (data, error, _, toastId) => {
      if (error) {
        updateToast(toastId as string, "error", "AMD Keys sync failed", error);
        return;
      }
      if (data) {
        updateToast(toastId as string, "success", "AMD Keys successfully synced");
      }
    },
  });
};
