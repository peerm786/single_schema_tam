import { useTenant } from "@/app/[tenant]/TenantProvider";
import { Toast } from "@/components/Toast";
import {
  createInterface,
  deleteInterface,
  getInterface,
  updateInterface,
} from "@/lib/api/processFlowSetup/interface.api";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// ─── Fetch ────────────────────────────────────────────────
export const useFetchInterface = (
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
    queryKey: ["tam_interface", search, page, limit, appCode, product],
    queryFn: () => getInterface({ tenant, tableName, search, page, limit, appCode, product }),
    select: (data: any) =>
    ({
      ...data, data: data?.data
        ?.map((item: any) => ({ ...item, id: item.i_id }))
        .sort((a: any, b: any) => a.id - b.id)
    }),

    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    enabled: tableName === "tam_interface" || !!appCode,
  });
};

// ─── Create ───────────────────────────────────────────────
export const useInterfacePostMutationQuery = () => {
  const tenant = useTenant();
  const { selectedCategory, selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  const queryClient = useQueryClient();
  const token = getCookie("token");
  const { loginId } = decodeToken(token) ?? {};

  return useMutation({
    mutationKey: ["trs_app_mngr_interface_pst"],
    mutationFn: (payload: {
      type: string;
      code: string;
      param?: any;
      [key: string]: any;
    }) =>
      createInterface(tenant, {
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

    onSettled: (data, error) => {
      if (error) {
        console.error("Create interface error:", error);
        Toast("error", "Failed to create interface.");
        return;
      }
      queryClient.invalidateQueries({
        queryKey: ["tam_interface"],
      });
      Toast("success", "Interface created successfully!");
    },
  });
};

// ─── Update ───────────────────────────────────────────────
export const useInterfaceUpdateMutationQuery = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const { loginId } = decodeToken(token) ?? {};
  const tenant = useTenant();
  const { selectedCategory, selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationKey: ["trs_app_mngr_interface_upd"],
    mutationFn: ({
      id,
      payload,
    }: {
      id: number | string;
      payload: {
        type?: string;
        code?: string;
        param?: any;
        [key: string]: any;
      };
    }) =>
      updateInterface({
        tenant,
        tableName: "tam_interface",
        recordId: id,
        username: loginId,
        remarks: "no marks added",
        data: {
          i_id: Number(id),
          ...payload,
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
          Toast("error", "Failed to update interface.");
        }

        return;
      }

      if (data) {
        queryClient.invalidateQueries({
          queryKey: ["tam_interface", token],
        });
        Toast("success", "Interface updated successfully!");

      }
    },

  });
};

// ─── Delete ───────────────────────────────────────────────
export const useInterfaceDeleteMutationQuery = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const tenant = useTenant();

  return useMutation({
    mutationKey: ["trs_app_mngr_interface_del"],
    mutationFn: (id: number | string) => deleteInterface(tenant, Number(id)),

    onSettled: (data, error) => {
      if (error) {
        console.error("Delete interface error:", error);
        Toast("error", "Failed to delete interface.");
        return;
      }
      if (data) {
        queryClient.invalidateQueries({
          predicate: (query) =>
            query.queryKey.includes("tam_interface"),
        });
        // Toast("success", "Interface deleted successfully!");
      }
      Toast("success", "Interface deleted successfully!");
    },
  });
};
