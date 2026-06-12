import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createSchemaField,
  deleteSchemaField,
  getAllSchemaFields,
  getSearchAllSchemaField,
  updateSchemaField,
} from "../../api/message/messageSchemaField.api";
import { Toast } from "@/components/Toast";
import { useAppSelectorStore } from "../../store/appSelector";
import { useProductSelectorStore } from "../../store/product";
import { decodeToken, getCookie } from "../../utils/cookiemgmt";
import { useTenant } from "@/app/[tenant]/TenantProvider";

const QK = "tam_message_schema_field";

export const useGetAllSchemaFields = ({
  schemaId,
  search,
  page,
  limit,
}: {
  schemaId?: string;
  search?: string;
  page?: number;
  limit?: number;
}) => {
  const token = getCookie("token");
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const tenant = useTenant();

  return useQuery({
    queryKey: [QK, schemaId, search, page, limit, selectedAppCode, selectedProductCode],
    queryFn: () =>
      getAllSchemaFields({
        tenant,
        token,
        search,
        page,
        limit,
        app: selectedAppCode ?? "",
        product: selectedProductCode ?? "",
        schemaId,
      }),
    select: (res: any) => ({
      rows: (res?.data ?? []).map((item: any) => ({
        ...item,
        id: String(item.tammsf_id),
      })),
      totalPages: res?.totalPages ?? 1,
      page: res?.page ?? 1,
    }),
    enabled: !!token && !!selectedAppCode,
    staleTime: 0,
    refetchOnMount: true,
  });
};

export const useCreateSchemaField = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const decoded = decodeToken(token);
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationFn: (payload: Record<string, any>) =>
      createSchemaField({
        tenant,
        token,
        payload: {
          ...payload,
          trs_created_by: decoded?.loginId,
          ...(tenant && { trs_tenant_id: tenant }),
          ...(selectedAppCode && { trs_app_code: selectedAppCode }),
          ...(selectedProductCode && { trs_product_code: selectedProductCode }),
        },
      }),
    onSuccess: () => {
      Toast("success", "Schema field created successfully!");
      queryClient.invalidateQueries({ queryKey: [QK] });
    },
    onError: () => Toast("error", "Failed to create schema field!"),
  });
};

export const useUpdateSchemaField = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const decoded = decodeToken(token);
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, any> }) =>
      updateSchemaField({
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
      Toast("success", "Schema field updated successfully!");
      queryClient.invalidateQueries({ queryKey: [QK] });
    },
    onError: () => Toast("error", "Failed to update schema field!"),
  });
};

export const useDeleteSchemaField = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const tenant = useTenant();

  return useMutation({
    mutationFn: (id: string) => deleteSchemaField({ tenant, token, id }),
    onSuccess: () => {
      Toast("success", "Schema field deleted successfully!");
      queryClient.invalidateQueries({ queryKey: [QK] });
    },
    onError: () => Toast("error", "Failed to delete schema field!"),
  });
};


export const useSearchAllSchemaFields = ({ search }: { search: string }) => {
  const token = getCookie("token");
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const tenant = useTenant();

  return useQuery({
    queryKey: [QK, search, selectedAppCode, selectedProductCode],
    queryFn: () =>
      getSearchAllSchemaField({
        tenant,
        token,
        search,
        app: selectedAppCode ?? "",
        product: selectedProductCode ?? "",
      }),
    enabled: !!token && !!selectedAppCode,
    staleTime: 0,
    refetchOnMount: true,
  });
}
