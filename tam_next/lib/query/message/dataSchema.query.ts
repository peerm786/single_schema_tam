import { useTenant } from "@/app/[tenant]/TenantProvider";
import { pendingToast, Toast, updateToast } from "@/components/Toast";
import { createDataSchema, deleteDataSchema, getAllDataSchema, updateDataSchema } from "@/lib/api/message/dataSchema.api";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const QK = "tam_prodcut_data_schema";

export const useGetAllDataSchemas = ({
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
            getAllDataSchema({
                tenant,
                token,
                search,
                page,
                limit,
                app: selectedAppCode ?? "",
                product: selectedProductCode ?? "",
            }),
        select: (res: any) => ({
            data: (res?.data ?? []).map((item: any) => ({
                ...item,
                id: String(item.tampds_id),
            })),
            totalPages: res?.totalPages ?? 1,
            page: res?.page ?? 1,
        }),
        enabled: !!token && !!selectedAppCode && !!selectedProductCode,
        staleTime: 3000,
        refetchOnMount: true,
    });
};


export const useCreateDataSchema = () => {
    const queryClient = useQueryClient();
    const token = getCookie("token");
    const decoded = decodeToken(token);
    const { selectedAppCode } = useAppSelectorStore();
    const { selectedProductCode } = useProductSelectorStore();
    const tenant = useTenant();

    return useMutation({
        mutationFn: (payload: Record<string, any>) =>
            createDataSchema({
                tenant,
                token,
                payload: {
                    ...payload,
                    trs_created_by: decoded?.loginId,
                    ...(selectedAppCode && { trs_app_code: selectedAppCode }),
                    ...(selectedProductCode && { trs_product_code: selectedProductCode }),
                },
            }),
        onMutate: () => {
            return pendingToast("Saving data schema...");
        },
        onSettled(data, error, variables, toastId, context) {
            if (error) {
                updateToast(toastId as string, "error", "Save data schema failed", error);
                return;
            }
            if (data) {
                updateToast(toastId as string, "success", "Data schema saved successfully");
                queryClient.invalidateQueries({ queryKey: [QK] });
            }
        },

    });
};

export const useUpdateDataSchema = () => {
    const queryClient = useQueryClient();
    const token = getCookie("token");
    const decoded = decodeToken(token);
    const { selectedAppCode } = useAppSelectorStore();
    const { selectedProductCode } = useProductSelectorStore();
    const tenant = useTenant();

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Record<string, any> }) =>
            updateDataSchema({
                tenant,
                token,
                id,
                payload: {
                    ...data,
                    trs_created_by: decoded?.loginId,
                    ...(selectedAppCode && { trs_app_code: selectedAppCode }),
                    ...(selectedProductCode && { trs_product_code: selectedProductCode }),
                },
            }),
        onMutate: () => {
            return pendingToast("Updating data schema...");
        },
        onSettled(data, error, variables, toastId, context) {
            if (error) {
                updateToast(toastId as string, "error", "Data schema updation failed", error);
                return;
            }
            if (data) {
                updateToast(toastId as string, "success", "Data schema updated successfully");
                queryClient.invalidateQueries({ queryKey: [QK] });
            }
        },

    });
};

export const useDeleteDataSchemaDataType = () => {
    const queryClient = useQueryClient();
    const token = getCookie("token");
    const tenant = useTenant();

    return useMutation({
        mutationFn: (id: string) => deleteDataSchema({ tenant, token, id }),
        onSuccess: () => {
            Toast("success", "Message schema deleted successfully!");
            queryClient.invalidateQueries({ queryKey: [QK] });
        },
        onError: () => Toast("error", "Failed to delete message schema!"),
    });
};