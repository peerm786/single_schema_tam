import { useTenant } from "@/app/[tenant]/TenantProvider";
import { Toast } from "@/components/Toast";
import {
  createProcess,
  deleteProcess,
  searchProductDataList,
  getProcess,
  searchHandler,
  updateProcess,
} from "@/lib/api/processFlowSetup/process.api";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";


export const useFetchProcess = (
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
    queryKey: ["tam_process", search, page, limit, appCode, product],
    queryFn: () => getProcess({ tenant, tableName, search, page, limit, appCode, product }),
    select: (data: any) =>
    ({
      ...data, data: data?.data
        ?.map((item: any) => ({ ...item, id: Number(item.p_id) }))
        .sort((a: any, b: any) => a.id - b.id)
    }),
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    enabled: tableName === "tam_process" && !!appCode,
  });
};



export const useProcessPostMutationQuery = (tableName: string) => {
  const tenant = useTenant();
  const { selectedCategory, selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const { loginId } = decodeToken(token) ?? {};

  return useMutation({
    mutationKey: ["trs_app_mngr_process_pst"],

    mutationFn: (payload: any) =>
      createProcess({
        tenant,
        tableName,
        payload: {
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
        },
      }),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["tam_process"],
      });

      Toast("success", "Process created successfully!");
    },

    onError: (error) => {
      console.error("Create process error:", error);
      Toast("error", "Failed to create process.");
    },
  });
};



export const useProcessUpdateMutationQuery = (tableName: string) => {
  const tenant = useTenant();
  const { selectedCategory, selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  const queryClient = useQueryClient();
  const token = getCookie("token");
  const { loginId } = decodeToken(token) ?? {};

  return useMutation({
    mutationKey: ["trs_app_mngr_process_upd"],

    mutationFn: ({
      recordId,
      payload,
      remarks,
    }: {
      recordId: number | string;
      payload: any;
      remarks?: string;
    }) =>
      updateProcess(tenant, {
        tableName,
        recordId,
        remarks,
        username: loginId,
        data: {
          ...payload,
          p_id: Number(recordId),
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
        queryKey: ["tam_process"],
      });
      Toast("success", "Process updated successfully!");
    },

    onError: (error) => {
      console.error("Update process error:", error);
      Toast("error", "Failed to update process.");
    },
  });
};



export const useProcessDeleteMutationQuery = () => {
  const queryClient = useQueryClient();
  const tenant = useTenant();

  return useMutation({
    mutationKey: ["trs_app_mngr_process_del"],
    mutationFn: (id: number | string) => deleteProcess(tenant, Number(id)),

    onSuccess: () => {
      queryClient.invalidateQueries({
        // queryKey: ["tam_process"],
        predicate: (query) => query.queryKey.includes("tam_process")
      });

      Toast("success", "Process deleted successfully!");
    },

    onError: (error) => {
      console.error("Delete process error:", error);
      Toast("error", "Failed to delete process.");
    },
  });
};

export const useSearchProductDataList = (search?: string) => {
  const token = getCookie("token");
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const tenant = useTenant();

  return useQuery({
    queryKey: ["tam_process", search, selectedAppCode, selectedProductCode],
    queryFn: () =>
      searchProductDataList({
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


export const useSearchHandlerQuery = ({ search }: { search: string }) => {
  const token = getCookie("token");
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const tenant = useTenant();

 return useQuery({
     queryKey: ["tam_handler", search, selectedAppCode, selectedProductCode],
     queryFn: () =>
       searchHandler(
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