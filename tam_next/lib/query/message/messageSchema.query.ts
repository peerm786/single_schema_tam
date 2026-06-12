import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createMessageSchema,
  createMessageSchemaDataType,
  deleteMessageSchema,
  deleteMessageSchemaDataType,
  getAllMessageSchemas,
  getAllMessageSchemasDataType,
  getAllXmlData,
  getSearchAllMessageDataType,
  getSearchAllMessageSchemas,
  updateMessageSchema,
  updateMessageSchemaDataType,
} from "../../api/message/messageSchema.api";
import { Toast } from "@/components/Toast";
import { useAppSelectorStore } from "../../store/appSelector";
import { useProductSelectorStore } from "../../store/product";
import { decodeToken, getCookie } from "../../utils/cookiemgmt";
import { useTenant } from "@/app/[tenant]/TenantProvider";

const QK = "tam_message_schema";

export const useGetAllMessageSchemas = ({
  search,
  page,
  limit,
}: {
  search?: string;
  page?: number;
  limit?: number;
}) => {
  const token = getCookie("token");
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const tenant = useTenant();

  return useQuery({
    queryKey: [QK, search, page, limit, selectedAppCode, selectedProductCode],
    queryFn: () =>
      getAllMessageSchemas({
        tenant,
        token,
        search,
        page,
        limit,
        app: selectedAppCode ?? "",
        product: selectedProductCode ?? "",
      }),
    select: (res: any) => ({
      rows: (res?.data ?? []).map((item: any) => ({
        ...item,
        id: String(item.tamms_id),
      })),
      totalPages: res?.totalPages ?? 1,
      page: res?.page ?? 1,
    }),
    enabled: !!token && !!selectedAppCode,
    staleTime: 0,
    refetchOnMount: true,
  });
};

export const useCreateMessageSchema = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const decoded = decodeToken(token);
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationFn: (payload: Record<string, any>) =>
      createMessageSchema({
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
      Toast("success", "Message schema created successfully!");
      queryClient.invalidateQueries({ queryKey: [QK] });
    },
    onError: () => Toast("error", "Failed to create message schema!"),
  });
};

export const useUpdateMessageSchema = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const decoded = decodeToken(token);
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, any> }) =>
      updateMessageSchema({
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

export const useDeleteMessageSchema = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const tenant = useTenant();

  return useMutation({
    mutationFn: (id: string) => deleteMessageSchema({ tenant, token, id }),
    onSuccess: () => {
      Toast("success", "Message schema deleted successfully!");
      queryClient.invalidateQueries({ queryKey: [QK] });
    },
    onError: () => Toast("error", "Failed to delete message schema!"),
  });
};

export const useGetAllMessageSchemasDataType = ({
  search,
  page,
  limit,
}: {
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
      "tam_message_schema_data_type",
      selectedAppCode,
      selectedProductCode,
      search,
      page,
      limit,
    ],
    queryFn: () =>
      getAllMessageSchemasDataType(
        tenant,
        search as string,
        page as number,
        limit as number,
        token,
        selectedAppCode ?? "",  
        selectedProductCode ?? ""
      ),
    enabled: !!token && !!selectedAppCode,
    staleTime: 0,
    refetchOnMount: true,
  });
};

export const useCreateMessageSchemaDataType = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const decoded = decodeToken(token);
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationFn: (payload: Record<string, any>) =>
      createMessageSchemaDataType({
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
      Toast("success", "Message schema created successfully!");
      queryClient.invalidateQueries({
        queryKey: ["tam_message_schema_data_type"],
      });
    },
    onError: () => Toast("error", "Failed to create message schema!"),
  });
};

export const useUpdateMessageSchemaDataType = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const decoded = decodeToken(token);
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, any> }) =>
      updateMessageSchemaDataType({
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
      queryClient.invalidateQueries({
        queryKey: ["tam_message_schema_data_type"],
      });
    },
    onError: () => Toast("error", "Failed to update message schema!"),
  });
};

export const useDeleteMessageSchemaDataType = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const tenant = useTenant();

  return useMutation({
    mutationFn: (id: string) => deleteMessageSchemaDataType({ tenant, token, id }),
    onSuccess: () => {
      Toast("success", "Message schema deleted successfully!");
      queryClient.invalidateQueries({
        queryKey: ["tam_message_schema_data_type"],
      });
    },
    onError: () => Toast("error", "Failed to delete message schema!"),
  });
};

export const useSearchAllMessageSchemas = ({ search }: { search: string }) => {
  const token = getCookie("token");
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const tenant = useTenant();

  return useQuery({
    queryKey: [QK, search, selectedAppCode, selectedProductCode],
    queryFn: () =>
      getSearchAllMessageSchemas({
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
};

export const useSearchAllMessageDataTypes = ({
  search,
}: {
  search: string;
}) => {
  const token = getCookie("token");
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const tenant = useTenant();

  return useQuery({
    queryKey: [
      "tam_message_schema_data_type",
      search,
      selectedAppCode,
      selectedProductCode,
    ],
    queryFn: () =>
      getSearchAllMessageDataType({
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
};

export const useGetAllXmlData = (id: number) => {
  const token = getCookie("token");
  const tenant = useTenant();
  return useQuery({
    queryKey: ["tam_message_schema_xml_data"],
    queryFn: () => getAllXmlData(tenant, id, token),
    staleTime: 0,
    refetchOnMount: true,
  });
};
