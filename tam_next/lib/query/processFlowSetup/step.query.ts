import { useTenant } from "@/app/[tenant]/TenantProvider";
import { Toast } from "@/components/Toast";
import {
  createStep,
  deleteStep,
  searchDropDownList,
  getStep,
  getStepByFlow,
  updateStep,
  searchFlow,
} from "@/lib/api/processFlowSetup/step.api";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useFetchStep = (
  tableName: string = "",
  search: string = "",
  page: number = 1,
  limit: number = 10,
  appCode = "",
  product = "",
) => {
  const token = getCookie("token");
  const tenant = useTenant();

  return useQuery({
    queryKey: ["tam_step", search, page, limit, appCode, product],
    queryFn: () => getStep({ tenant, tableName, search, page, limit, appCode, product }),

    select: (data: any) =>
    ({
      ...data, data: data?.data
        ?.map((item: any) => ({ ...item, id: Number(item.s_id) }))
        .sort((a: any, b: any) => a.id - b.id)
    }),
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    enabled: tableName === "tam_step" && !!appCode
  });
};

// ─── Fetch By Flow ────────────────────────────────────────
export const useFetchStepByFlow = (flow_code: string) => {
  const token = getCookie("token");
  const tenant = useTenant();

  return useQuery({
    queryKey: ["trs_app_mngr_step_by_flow", flow_code, token],
    queryFn: () => getStepByFlow(tenant, flow_code),
    enabled: !!flow_code,
    select: (res: any) => {
      const data = res?.data ?? res;
      return data
        ?.map((step: any) => ({
          ...step,
          id: Number(step.s_id),
        }))
        .sort((a: any, b: any) => a.id - b.id);
    },
  });
};

export const useStepPostMutationQuery = (tableName: string) => {
  const tenant = useTenant();
  const { selectedCategory, selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const { loginId } = decodeToken(token) ?? {};

  return useMutation({
    mutationKey: ["trs_app_mngr_step_pst"],

    mutationFn: (payload: any) =>
      createStep(
        tenant,
        tableName,
        {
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
        }
      ),

    onSettled: (data, error) => {
      if (error) {
        console.error("Create step error:", error);
        Toast("error", "Failed to create step.");
        return;
      }
      if (data) {
        queryClient.invalidateQueries({
          queryKey: ["tam_step"],
          refetchType: "all", // refetches even inactive/unmounted queries
        });
      }

      Toast("success", "Step created successfully!");
    },
  });
};

export const useStepUpdateMutationQuery = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const { loginId } = decodeToken(token) ?? {};
  const tenant = useTenant();
  const { selectedCategory, selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationKey: ["trs_app_mngr_step_upd"],

    mutationFn: ({
      s_id,
      recordId,
      remarks,
      payload,
    }: {
      s_id: number | string;
      recordId: number;
      remarks?: string;
      payload: any;
    }) =>
      updateStep({
        tenant,
        s_id,
        recordId,
        username: loginId,
        remarks: remarks ?? "Updating step",
        payload: {
          ...payload,
          trs_modified_by: loginId,
          trs_modified_date: new Date(),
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
      }),

    onSettled: (data, error) => {

      if (error) {
        const err = error as any;

        if (err?.message === "Network Error") {
          Toast("error", "Server not reachable");
        } else if (err?.response?.data?.message) {
          Toast("error", err.response.data.message);
        } else {
          Toast("error", "Failed to update step.");
        }

        return;
      }

      if (data) {
        queryClient.invalidateQueries({
          queryKey: ["tam_step", token],
        });
        queryClient.invalidateQueries({
          queryKey: ["tam_interface", token],
        });
        Toast("success", "Step updated successfully!");

      }
    },
  });
};


export const useStepDeleteMutationQuery = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const tenant = useTenant();

  return useMutation({
    mutationKey: ["trs_app_mngr_step_del"],

    mutationFn: (id: number | string) => deleteStep(tenant, Number(id)),

    onSettled: (data, error) => {
      if (error) {
        console.error("Delete step error:", error);
        Toast("error", "Failed to delete step.");
        return;
      }

      if (data) {
        queryClient.invalidateQueries({
          predicate: (query) =>
            query.queryKey.includes("tam_step"),
        });
        Toast("success", "Step deleted successfully!");
      }
    },
  });
};

export const useSearchDropDownList = (search?: string) => {
  const token = getCookie("token");
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const tenant = useTenant();

  return useQuery({
    queryKey: ["tam_step", search, selectedAppCode, selectedProductCode],
    queryFn: () =>
      searchDropDownList({
        tenant,
        token,
        search,
        app: selectedAppCode ?? "",
        product: selectedProductCode ?? "",
      }),
    staleTime: 0,
    // enabled: selectedAppCode && selectedProductCode ? true : false,
    enabled: !!selectedAppCode, 
    refetchOnMount: true,
  });
};

export const useSearchFlowQuery = ({ search }: { search: string }) => {
  const token = getCookie("token");
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const tenant = useTenant();

 return useQuery({
     queryKey: ["tam_step", search, selectedAppCode, selectedProductCode],
     queryFn: () =>
       searchFlow(
         tenant,
         token,
         search,
         selectedAppCode ?? "",
         selectedProductCode ?? "",
       ),
     enabled: !!token && !!selectedAppCode,
     staleTime: 0,
     refetchOnMount: true,
   });
};