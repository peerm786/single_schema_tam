import { useTenant } from "@/app/[tenant]/TenantProvider";
import { Toast } from "@/components/Toast";
import { createSchJobTemplate, deleteSchJobTemplate, getAllSchJobTemplate, updateSchJobTemplate } from "@/lib/api/schedular/templatejobs/templatejobs.api";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";
import { JobTemplateForm } from "@/lib/types/schedulerTypes";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const SCH_JOB_TEMPLATE_KEY = ["tam_sch_job_template"];

export const useGetAllSchJobTemplate = ({
  tableName,
  search = "",
  page = 1,
  limit = 10,
  appCode = "",
  product = "",
  enabled = true,
}: {
  tableName: string,
  search?: string;
  page?: number;
  limit?: number;
  appCode?: string;
  product?: string;
  enabled?: boolean;
}) => {
  const tenant = useTenant();
  return useQuery({
    queryKey: [SCH_JOB_TEMPLATE_KEY, search, page, limit, appCode, product],

    queryFn: () =>
      getAllSchJobTemplate({ tenant, tableName, search, page, limit, appCode, product }),

    select: (data: any) => ({
      ...data,
      data:
        data?.data?.map((item: any) => ({
          id: Number(item.schjt_id),
          ...item,
        })).sort((a: any, b: any) => a.id - b.id) ?? [],
    }),
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    enabled: enabled && !!appCode,
  });
};

export const useCreateSchJobTemplate = () => {
  const queryClient = useQueryClient();
  const tenant = useTenant();
  const { selectedAppCode } =
    useAppSelectorStore();

  const { selectedProductCode } =
    useProductSelectorStore();

  const token = getCookie("token");
  const decoded = decodeToken(token);
  const loginId = decoded?.loginId;

  return useMutation({
    mutationKey: [SCH_JOB_TEMPLATE_KEY],

    // ✅ ONLY form values come here
    mutationFn: async (formData: any) => {

      const payload = {
        ...formData,

        // overwrite values always from state
        trs_tenant_id: tenant,
        trs_app_code: selectedAppCode ? selectedAppCode : undefined,
        trs_product_code: selectedProductCode ? selectedProductCode : undefined,
        trs_created_by: loginId,
        trs_modified_by: null,
        trs_modified_date: new Date().toISOString(),
      };
      return createSchJobTemplate(tenant, payload);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [SCH_JOB_TEMPLATE_KEY],
      });

      Toast("success", "Job template created successfully!");
    },

    onError: (error: any) => {
      Toast(
        "error",
        error?.response?.data?.message ||
        "Job template creation failed",
        error
      );
    },
  });
};


export const useUpdateSchJobTemplate = () => {
  const queryClient = useQueryClient();
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  const token = getCookie("token");
  const decoded = decodeToken(token);
  const loginId = decoded?.loginId;

  const EDITABLE_FIELDS: (keyof JobTemplateForm)[] = [
    "name",
    "description",
    "job_type",
    "is_active",
  ];

  return useMutation({
    mutationFn: ({
      id,
      body,
      remarks,
    }: {
      id: number;
      body: JobTemplateForm;
      remarks: string;
    }) => {
      const cleanBody: Partial<JobTemplateForm> = {};

      for (const key of EDITABLE_FIELDS) {
        const value = body[key];
        if (value !== undefined) {
          cleanBody[key] = value as any;
        }
      }

      return updateSchJobTemplate({
        tenant,
        id,
        ...cleanBody,
        username: loginId || "system",
        remarks,

        ...(tenant && { trs_tenant_id: tenant }),
        ...(selectedAppCode && { trs_app_code: selectedAppCode }),
        ...(selectedProductCode && {
          trs_product_code: selectedProductCode,
        }),
      });
    },

    onSettled: (data, error) => {
      if (error) {
        const err = error as any;

        if (err?.message === "Network Error") {
          Toast("error", "Server not reachable");
        } else {
          Toast(
            "error",
            err?.response?.data?.message ||
            "Failed to update template job."
          );
        }
        return;
      }

      queryClient.invalidateQueries({ queryKey: [SCH_JOB_TEMPLATE_KEY] });

      Toast("success", "Template updated successfully!");
    },
  });
};

export const useDeleteSchJobTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteSchJobTemplate,

    onSettled: (data, error) => {

      if (error) {
        const err = error as any;

        if (err?.message === "Network Error") {
          Toast("error", "Server not reachable");
        } else if (err?.response?.data?.message) {
          Toast("error", err.response.data.message);
        } else {
          Toast("error", "Failed to delete template job.");
        }

        return;
      }

      if (data) {
        queryClient.invalidateQueries({
          queryKey: [SCH_JOB_TEMPLATE_KEY],
        });
        Toast("success", "Template deleted successfully!");

      }
    },

  });
};