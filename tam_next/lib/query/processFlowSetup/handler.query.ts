import { useTenant } from "@/app/[tenant]/TenantProvider";
import { Toast } from "@/components/Toast";
import {
  createHandler,
  deleteHandler,
  getHandler,
  updateHandler,
} from "@/lib/api/processFlowSetup/handler.api";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// ─── Fetch ────────────────────────────────────────────────
export const useFetchHlr = (
  tableName: string = "tam_handler",
  search: string = "",
  page: number = 1,
  limit: number = 10,
  appCode = "",
  product = "",
) => {
  const token = getCookie("token");
  const tenant = useTenant();

  return useQuery({
    queryKey: ["tam_handler", tableName, search, page, limit, appCode, product],
    queryFn: () => getHandler({ tenant, tableName, search, page, limit, appCode, product }),
    select: (data) =>
    ({
      ...data, data: data?.data
        ?.map((hlr: any) => ({ ...hlr, id: Number(hlr.h_id) }))
        .sort((a: any, b: any) => a.id - b.id)
    }),
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    // enabled: tableName === "trs_handler_mst" && !!appCode,
    enabled: tableName === "tam_handler" && !!appCode,
  });
};

// ─── Create ───────────────────────────────────────────────
export const useHlrPostMutationQuery = () => {
  const tenant = useTenant();
  const { selectedCategory, selectedAppCode } =
    useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const { loginId } = decodeToken(token) ?? {};

  return useMutation({
    mutationKey: ["trs_app_mngr_hlr_pst"],

    mutationFn: (payload: {
      type: string;
      code: string;
      queue_name?: string;
      param?: any;
      [key: string]: any;
    }) =>
      createHandler(tenant, {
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
        queryKey: ["tam_handler"],
      });

      Toast("success", "Handler created successfully!");
    },

    onError: (error) => {
      console.error("Create handler error:", error);
      Toast("error", "Failed to create handler.");
    },
  });
};

// ─── Update ───────────────────────────────────────────────
export const useHlrUpdateMutationQuery = () => {
  const queryClient = useQueryClient();
  const tenant = useTenant();
  const { selectedCategory, selectedAppCode } =
    useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const token = getCookie("token");
  const { loginId } = decodeToken(token) ?? {};

  return useMutation({
    mutationKey: ["trs_app_mngr_hlr_upd"],
    mutationFn: ({
      id,
      payload,
      remarks,
    }: {
      id: number | string;
      payload: any;
      remarks?: string;
    }) =>
      updateHandler({
        tenant,
        recordId: id,
        username: loginId,
        remarks: remarks ?? "Updating handler",
        data: {
          ...payload,
          h_id: Number(id),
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

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["tam_handler"],
      });

      Toast("success", "Handler updated successfully!");
    },

    onError: (error) => {
      console.error("Update handler error:", error);
      Toast("error", "Failed to update handler.");
    },
  });
};

// ─── Delete ───────────────────────────────────────────────
export const useHlrDeleteMutationQuery = () => {
  const queryClient = useQueryClient();
  const tenant = useTenant();

  return useMutation({
    mutationKey: ["trs_app_mngr_hlr_del"],
    mutationFn: (id: number | string) => deleteHandler(tenant, Number(id)),

    onSuccess: () => {
      queryClient.invalidateQueries({
        // queryKey: ["tam_handler"],
        predicate: (query) => query.queryKey.includes("tam_handler")
      });

      Toast("success", "Handler deleted successfully!");
    },

    onError: (error) => {
      console.error("Delete handler error:", error);
      Toast("error", "Failed to delete handler.");
    },
  });
};

