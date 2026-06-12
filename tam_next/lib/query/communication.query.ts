import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CommunicationPayload, deleteCommunicationInfo, getCommunicationInfo, patchCommunicationInfo, postCommunicationInfo } from "../api/communication.api";
import { useAppSelectorStore } from "../store/appSelector";
import { useProductSelectorStore } from "../store/product";
import { decodeToken, getCookie } from "../utils/cookiemgmt";
import { Toast } from "@/components/Toast";
import { useTenant } from "@/app/[tenant]/TenantProvider";

export const useFetchCommunicationInfo = ({
  token,
  tableName = "tam_communication_template",
  searchQuery,
  type,
  page = 1,
  limit = 10,
  appCode,
  product,
  enabled = true,
}: {
  token: string;
  tableName?: string;
  searchQuery?: string;
  type?: string;
  page?: number;
  limit?: number;
  appCode?: string;
  product?: string;
  enabled?: boolean;
}) => {
  const tenant = useTenant();
  return useQuery({
    queryKey: [
      "tam_communication_template",
      tableName,
      searchQuery,
      type,
      page,
      limit,
      appCode,
      product,
    ],

    queryFn: () =>
      getCommunicationInfo(
        tenant,
        token,
        tableName,
        searchQuery,
        type,
        page,
        limit,
        appCode,
        product
      ),

    enabled: !!token && enabled && !!appCode,
    staleTime: Infinity,
    refetchOnWindowFocus: false,

  });
};

export const usePostCommunicationInfo = () => {
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const queryClient = useQueryClient();

  const token = getCookie("token");
  const { loginId } = decodeToken(token) ?? {};

  return useMutation({
    mutationKey: ["comm_post_info"],

    mutationFn: ({
      payload,
      tableName,
    }: {
      payload: CommunicationPayload;
      tableName: string;
    }) =>
      postCommunicationInfo({
        tenant,
        token: token!,
        tableName, // ✅ NOW USED
        payload: {
          ...payload,
          trs_created_by: loginId,
          ...(tenant && { trs_tenant_id: tenant }),
          ...(selectedAppCode && { trs_app_code: selectedAppCode }),
          ...(selectedProductCode && {
            trs_product_code: selectedProductCode,
          }),
          trs_modified_date: null,
          trs_modified_by: null,
        },
      }),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["tam_communication_template"],
      });

      await queryClient.refetchQueries({
        queryKey: ["tam_communication_template"],
      });
    },

    onSettled: (data, error) => {
      if (error) {
        Toast("error", "Failed...");
        return;
      }
      Toast("success", "Created!");
    }
  });
};

export const usePatchCommunicationInfo = () => {
  const queryClient = useQueryClient();

  const token = getCookie("token");
  const { loginId } = decodeToken(token) ?? {};
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationKey: ["comm_patch_info"],

    mutationFn: ({
      tableName,
      payload,
      remarks,
    }: {
      tableName: string;
      payload: CommunicationPayload;
      remarks?: string;
    }) =>
      patchCommunicationInfo({
        tenant,
        token: token!,
        tableName,
        username: loginId!, // ✅ injected
        remarks,
        payload: {
          ...payload, // contains ct_id already
          trs_created_by: loginId,
          ...(tenant && { trs_tenant_id: tenant }),
          ...(selectedAppCode && { trs_app_code: selectedAppCode }),
          ...(selectedProductCode && {
            trs_product_code: selectedProductCode,
          }),
        },
      }),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["tam_communication_template"],
      });

      Toast("success", "Communication updated successfully!");
    },

    onError: (error: any) => {
      if (error?.message === "Network Error") {
        Toast("error", "Server not reachable");
      } else if (error?.response?.data?.message) {
        Toast("error", error.response.data.message);
      } else {
        Toast("error", "Failed to update communication.");
      }
    },
  });
};

export const useDeleteCommunicationInfo = () => {
  const queryClient = useQueryClient();
  const tenant = useTenant();

  return useMutation({
    mutationKey: ["comm_delete_info"],
    mutationFn: (id) => deleteCommunicationInfo(tenant, id!),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["tam_communication_template"]
      })
    }
  })
}