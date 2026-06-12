import { useTenant } from "@/app/[tenant]/TenantProvider";
import { Toast } from "@/components/Toast";
import { createFlow, deleteFlow, getFlow, updateFlow } from "@/lib/api/processFlowSetup/flow.api";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useFetchPrcFlow = (
  tableName: string,
  search: string = "",
  page: number = 1,
  limit: number = 10,
  appCode = "",
  product = "",
) => {
  const token = getCookie("token");
  const tenant = useTenant();

  return useQuery({
    queryKey: ["tam_flow", tableName, search, page, limit, appCode, product],
    queryFn: () => getFlow({ tenant, tableName, search, page, limit, appCode, product }),
    select: (data) =>
    ({
      ...data, data: data?.data
        ?.map((flow: any) => ({ ...flow, id: flow.f_id }))
        .sort((a: any, b: any) => a.id - b.id)
    }),
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    enabled: tableName === "tam_flow" || !!appCode,
  });
};

export const usePrcFlowPostMutationQuery = () => {

  const { selectedCategory, selectedAppCode } = useAppSelectorStore();
  const tenant = useTenant();
  const { selectedProductCode } = useProductSelectorStore();
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const decoded = decodeToken(token);
  const loginId = decoded?.loginId;

  return useMutation({
    mutationKey: ["trs_app_mngr_prc_flow_pst"],
    mutationFn: (payload: {
      type: string;
      code: string;
      description?: string;
      version?: string;
      [key: string]: any;
    }) =>
      createFlow(tenant, {
        ...payload,
        trs_created_by: loginId,
        ...(tenant && {
          trs_tenant_id: tenant,
        }),

        ...(selectedAppCode && {
          trs_app_code: selectedAppCode,
        }),

        ...(selectedProductCode && {
          trs_product_code: selectedProductCode,
        }),
        trs_modified_date: null,
        trs_modified_by: null,
      }),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["tam_flow"],
      });
      Toast("success", "Flow created successfully!");
    },

    onError: (error) => {
      console.error("Create flow error:", error);
      Toast("error", "Failed to create flow.");
    },
  });
};

export const usePrcFlowUpdateMutationQuery = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const decoded = decodeToken(token);
  const loginId = decoded?.loginId;
  const tenant = useTenant();
  const { selectedCategory, selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationKey: ["trs_app_mngr_prc_flow_upd"],

    mutationFn: ({
      f_id,
      payload,
      remarks,
    }: {
      f_id: number | string;
      remarks?: string;
      payload: {
        type?: string;
        code?: string;
        description?: string;
        version?: string;
        [key: string]: any;
      };
    }) =>
      updateFlow({
        tenant,
        f_id,
        payload: {
          ...payload,
          trs_modified_date: new Date(),
          trs_modified_by: loginId,
          ...(tenant && {
            trs_tenant_id: tenant,
          }),

          ...(selectedAppCode && {
            trs_app_code: selectedAppCode,
          }),

          ...(selectedProductCode && {
            trs_product_code: selectedProductCode,
          }),
        },
        username: loginId,
        remarks,
      }),


    onSettled: (data, error) => {

      if (error) {
        const err = error as any;

        if (err?.message === "Network Error") {
          Toast("error", "Server not reachable");
        } else if (err?.response?.data?.message) {
          Toast("error", err.response.data.message);
        } else {
          Toast("error", "Failed to update flow.");
        }

        return;
      }

      if (data) {
        queryClient.invalidateQueries({
          queryKey: ["tam_flow"],
        });

        Toast("success", "Flow updated successfully!");

      }
    },

  });
};

export const usePrcFlowDeleteMutationQuery = () => {
  const queryClient = useQueryClient();
  const tenant = useTenant();

  return useMutation({
    mutationKey: ["trs_app_mngr_prc_flow_del"],
    mutationFn: (id: number | string) => deleteFlow(tenant, id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        predicate: (query) => query.queryKey.includes("tam_flow"),
      });
      Toast("success", "Flow deleted successfully!");
    },

    onError: (error) => {
      console.error("Delete flow error:", error);
      Toast("error", "Failed to delete flow.");
    },
  });
};