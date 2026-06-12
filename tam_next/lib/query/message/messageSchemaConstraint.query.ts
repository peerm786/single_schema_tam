import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createSchemaConstraint,
  deleteSchemaConstraint,
  getAllSchemaConstraints,
  updateSchemaConstraint,
} from "../../api/message/messageSchemaConstraint.api";
import { getAllSchemaFields } from "../../api/message/messageSchemaField.api";
import { Toast } from "@/components/Toast";
import { useAppSelectorStore } from "../../store/appSelector";
import { useProductSelectorStore } from "../../store/product";
import { decodeToken, getCookie } from "../../utils/cookiemgmt";
import { useTenant } from "@/app/[tenant]/TenantProvider";

const QK = "tam_message_schema_field_constraint";

export const useInfiniteSchemaFieldsForConstraint = (schemaId?: string) => {
  const token = getCookie("token");
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const tenant = useTenant();

  return useInfiniteQuery({
    queryKey: ["tam_message_schema_field_infinite", schemaId, selectedAppCode, selectedProductCode],
    queryFn: ({ pageParam = 1 }) =>
      getAllSchemaFields({
        tenant,
        token,
        page: pageParam as number,
        limit: 20,
        schemaId,
        app: selectedAppCode ?? "",
        product: selectedProductCode ?? "",
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage: any, allPages) => {
      const total = lastPage?.count;
      const fetched = allPages.flatMap((p: any) => p.data ?? []).length;
      if (total !== undefined) {
        return fetched < total ? allPages.length + 1 : undefined;
      }
      return (lastPage?.data?.length ?? 0) < 20 ? undefined : allPages.length + 1;
    },
    enabled: !!token && !!selectedAppCode && !!schemaId,
  });
};

export const useGetAllSchemaConstraints = ({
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
    queryKey: [QK, fieldId, schemaId, search, page, limit, selectedAppCode, selectedProductCode],
    queryFn: () =>
      getAllSchemaConstraints({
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
        id: String(item.tammsc_id),
      })),
      totalPages: res?.totalPages ?? 1,
      page: res?.page ?? 1,
    }),
    enabled: !!token && !!selectedAppCode,
    staleTime: 0,
    refetchOnMount: true,
  });
};

export const useCreateSchemaConstraint = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const decoded = decodeToken(token);
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationFn: (payload: Record<string, any>) =>
      createSchemaConstraint({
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
      Toast("success", "Field constraint created successfully!");
      queryClient.invalidateQueries({ queryKey: [QK] });
    },
    onError: () => Toast("error", "Failed to create field constraint!"),
  });
};

export const useUpdateSchemaConstraint = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const decoded = decodeToken(token);
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, any> }) =>
      updateSchemaConstraint({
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
      Toast("success", "Field constraint updated successfully!");
      queryClient.invalidateQueries({ queryKey: [QK] });
    },
    onError: () => Toast("error", "Failed to update field constraint!"),
  });
};

export const useDeleteSchemaConstraint = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const tenant = useTenant();

  return useMutation({
    mutationFn: (id: string) => deleteSchemaConstraint({ tenant, token, id }),
    onSuccess: () => {
      Toast("success", "Field constraint deleted successfully!");
      queryClient.invalidateQueries({ queryKey: [QK] });
    },
    onError: () => Toast("error", "Failed to delete field constraint!"),
  });
};
