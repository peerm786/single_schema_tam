import { useTenant } from "@/app/[tenant]/TenantProvider";
import { Toast } from "@/components/Toast";
import {
  createMessageSchemaRegistry,
  deleteMessageSchemaRegistry,
  getAllMessageSchemaRegistryData,
  updateMessageSchemaRegistry,
} from "@/lib/api/message/MessageSchemaRegistry.api";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const QK = "tam_Message_Schema_Registry";

export const useGetAllMessageSchemaRegistryData = ({
  search,
  page,
  limit,
}: {
  search?: string;
  page?: number;
  limit?: number;
}) => {
  const token = getCookie("token");
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useQuery({
    queryKey: [QK, search, page, limit, selectedAppCode, selectedProductCode],
    queryFn: () =>
      getAllMessageSchemaRegistryData({
        tenant,
        token,
        search,
        page,
        limit,
        app: selectedAppCode ?? "",
        product: selectedProductCode ?? "",
      }),
    select: (res: any) => ({
      data: (res ?? []).map((item: any) => ({
        ...item,
        id: String(item.id),
      })),
      totalPages: res?.totalPages ?? 1,
      page: res?.page ?? 1,
    }),
    enabled: !!token && !!selectedAppCode,
    staleTime: 3000,
    refetchOnMount: true,
  });
};

export const useCreateMessageSchemaRegistry = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationFn: (formData: FormData) =>
      createMessageSchemaRegistry({
        tenant,
        token,
        payload: formData,
        selectedAppCode,
        selectedProductCode,
      }),

    onSuccess: () => {
      Toast("success", "Message schema created successfully!");
      queryClient.invalidateQueries({ queryKey: [QK] });
    },

    onError: () => {
      Toast("error", "Failed to create message schema!");
    },
  });
};

export const useUpdateMessageSchemaRegistry = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const decoded = decodeToken(token);
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, any> }) =>
      updateMessageSchemaRegistry({
        tenant,
        token,
        id,
        data: {
          ...data,
          trs_modified_by: decoded?.loginId,
          ...(tenant && { trs_tenant_id: tenant }),
          ...(selectedAppCode && { trs_app_code: selectedAppCode }),
          ...(selectedProductCode && { trs_product_code: selectedProductCode }),
        },
      }),
    onSuccess: () => {
      Toast("success", "Message schema updated successfully!");
      queryClient.invalidateQueries({ queryKey: [QK] });
    },
    onError: () => Toast("error", "Failed to update message schema!"),
  });
};

export const useDeleteMessageSchemaRegistry = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const tenant = useTenant();

  return useMutation({
    mutationFn: (id: string) =>
      deleteMessageSchemaRegistry({ tenant, token, id }),
    onSuccess: () => {
      Toast("success", "Message schema deleted successfully!");
      queryClient.invalidateQueries({ queryKey: [QK] });
    },
    onError: () => Toast("error", "Failed to delete message schema!"),
  });
};
 