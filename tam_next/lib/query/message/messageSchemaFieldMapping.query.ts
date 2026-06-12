import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { decodeToken, getCookie } from "../../utils/cookiemgmt";
import { useAppSelectorStore } from "../../store/appSelector";
import { useProductSelectorStore } from "../../store/product";
import { Toast } from "@/components/Toast";
import {
  createSchemaFieldMapping,
  deleteSchemaFieldMapping,
  getAllSchemaFieldMapping,
  updateSchemaFieldMapping,
} from "../../api/message/messageSchemaFieldMapping.api";
import { useTenant } from "@/app/[tenant]/TenantProvider";

const QK = "tam_message_schema_field_mapping";

export const useGetAllSchemaFieldMapping = ({
  fieldId,
  schemaId,
  search,
  page,
  limit,
}: {
  fieldId?: string;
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
    queryKey: [
      QK,
      fieldId,
      schemaId,
      search,
      page,
      limit,
      selectedAppCode,
      selectedProductCode,
    ],
    queryFn: () =>
      getAllSchemaFieldMapping({
        tenant,
        token,
        search,
        page,
        limit,
        app: selectedAppCode ?? "",
        product: selectedProductCode ?? "",
        fieldId,
        schemaId,
      }),
    select: (res: any) => ({
      rows: (res?.data ?? []).map((item: any) => ({
        ...item,
        id: String(item.tammsfm_id),
      })),
      totalPages: res?.totalPages ?? 1,
      page: res?.page ?? 1,
    }),
    enabled: !!token && !!selectedAppCode,
    staleTime: 0,
    refetchOnMount: true,
  });
};

export const useCreateSchemaFieldMapping = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const decoded = decodeToken(token);
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationFn: (payload: Record<string, any>) =>
      createSchemaFieldMapping({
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
      Toast("success", "Field mapping created successfully!");
      queryClient.invalidateQueries({ queryKey: [QK] });
    },
    onError: () => Toast("error", "Failed to create field mapping!"),
  });
};

export const useUpdateSchemaFieldMapping = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const decoded = decodeToken(token);
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, any> }) =>
      updateSchemaFieldMapping({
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
      Toast("success", "Field mapping updated successfully!");
      queryClient.invalidateQueries({ queryKey: [QK] });
    },
    onError: () => Toast("error", "Failed to update field mapping!"),
  });
};

export const useDeleteSchemaFieldMapping = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const tenant = useTenant();

  return useMutation({
    mutationFn: (id: string) => deleteSchemaFieldMapping({ tenant, token, id }),
    onSuccess: () => {
      Toast("success", "Field mapping deleted successfully!");
      queryClient.invalidateQueries({ queryKey: [QK] });
    },
    onError: () => Toast("error", "Failed to delete field mapping!"),
  });
};
