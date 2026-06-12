import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { decodeToken, getCookie } from "../../utils/cookiemgmt";
import { useAppSelectorStore } from "../../store/appSelector";
import { useProductSelectorStore } from "../../store/product";
import { Toast } from "@/components/Toast";
import {
  createSchemaXmlMapping,
  deleteSchemaXmlMapping,
  getAllSchemaXmlMapping,
  updateSchemaXmlMapping,
} from "@/lib/api/message/messageSchemaXmlMapping.api";
import { useTenant } from "@/app/[tenant]/TenantProvider";

const QK = "tam_message_schema_xml_mapping";

export const useGetAllSchemaXmlMapping = ({
  fieldId,
  schemaId,
}: {
  fieldId: any;
  schemaId: any;
}) => {
  const token = getCookie("token");
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const tenant = useTenant();

  return useQuery({
    queryKey: [QK, fieldId, schemaId, selectedAppCode, selectedProductCode],
    queryFn: () =>
      getAllSchemaXmlMapping({
        tenant,
        token,
        app: selectedAppCode ?? "",
        fieldId,
        schemaId,
      }),
    staleTime: 0,
    refetchOnMount: true,
  });
};

export const useCreateSchemaXmlMapping = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const decoded = decodeToken(token);
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationFn: (payload: Record<string, any>) =>
      createSchemaXmlMapping({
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
      Toast("success", "Xml mapping created successfully!");
      queryClient.invalidateQueries({ queryKey: [QK] });
    },
    onError: () => Toast("error", "Failed to create xml mapping!"),
  });
};

export const useUpdateSchemaXmlMapping = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const decoded = decodeToken(token);
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, any> }) =>
      updateSchemaXmlMapping({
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

export const useDeleteSchemaXmlMapping = () => {
  const queryClient = useQueryClient();
  const token = getCookie("token");
  const tenant = useTenant();

  return useMutation({
    mutationFn: (id: number) => deleteSchemaXmlMapping({ tenant, token, id }),
    onSuccess: () => {
      Toast("success", "Field mapping deleted successfully!");
      queryClient.invalidateQueries({ queryKey: [QK] });
    },
    onError: () => Toast("error", "Failed to delete field mapping!"),
  });
};
