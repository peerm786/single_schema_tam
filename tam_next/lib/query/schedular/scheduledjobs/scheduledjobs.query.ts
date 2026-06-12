import { Toast } from "@/components/Toast";
import { createSchJob, CreateSchJobPayload, CreateSchJobResponse, deleteSchJob, getAllSchJob, jobAction, stopAllJobs, updateSchJob } from "@/lib/api/schedular/scheduledjobs/scheduledjobs.api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getAllSchJobTemplate } from "@/lib/api/schedular/templatejobs/templatejobs.api";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import { useTenant } from "@/app/[tenant]/TenantProvider";

export const useInfiniteSchJobTemplate = ({
    search = "",
    limit = 10,
    appCode = "",
    product = "",
    enabled = true,
}: {
    search?: string;
    limit?: number;
    appCode?: string;
    product?: string;
    enabled?: boolean;
}) => {
    const tenant = useTenant();
    return useInfiniteQuery({
        queryKey: [
            "template-jobs",
            search,
            limit,
            appCode,
            product,
        ],
        initialPageParam: 1,
        queryFn: ({ pageParam = 1 }) =>
            getAllSchJobTemplate({
                tenant,
                search,
                page: pageParam,
                limit,
                appCode,
                product,
            }),

        getNextPageParam: (lastPage, allPages) => {
            const total = lastPage?.meta?.total;
            const fetched = allPages
                .flatMap((p) => p.data ?? [])
                .length;

            if (total !== undefined) {
                return fetched < total
                    ? allPages.length + 1
                    : undefined;
            }

            return (lastPage?.data?.length ?? 0) < 20
                ? undefined
                : allPages.length + 1;
        },

        select: (data) => data,

        enabled,
        staleTime: 1000 * 60 * 5,
    });
};

// GET ALL SCHEDULED JOBS
export const useGetAllSchJob = ({
    tableName,
    search,
    page,
    limit,
    appCode,
    product,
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
        queryKey: [
            "schedular",
            "jobs",
            search,
            page,
            limit,
            appCode,
            product,
        ],

        queryFn: () =>
            getAllSchJob({
                tenant,
                tableName,
                search,
                page,
                limit,
                app: appCode,
                product,
            }),

        select: (res) => ({
            ...res,
            data: res.data
                ?.map((item: any) => ({
                    id: Number(item?.schsj_id),
                    ...item,
                }))
                ?.sort((a: any, b: any) => a.id - b.id),
        }),
        staleTime: 0,
        refetchOnMount: "always",
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        enabled: enabled && !!appCode,
    });
};


// CREATE SCHEDULED JOB
export const useCreateSchJob = () => {
    const queryClient = useQueryClient();
    const tenant = useTenant();
    const { selectedAppCode } = useAppSelectorStore();
    const { selectedProductCode } = useProductSelectorStore();

    const token = getCookie("token");
    const decoded = decodeToken(token);
    const loginId = decoded?.loginId;

    return useMutation<CreateSchJobResponse,   // TData
        Error,                  // TError
        CreateSchJobPayload     // TVariables — typed form data in
    >({
        mutationFn: async (formData: CreateSchJobPayload) => {
            const payload: CreateSchJobPayload = {
                ...formData,

                // ✅ Always overwrite with state values — not user input
                trs_tenant_id: tenant,
                trs_app_code: selectedAppCode || undefined,
                trs_product_code: selectedProductCode || undefined,
                trs_created_by: loginId,

                // ✅ Do NOT send trs_modified_by or trs_modified_date on create
                //    These are intentionally excluded from the payload
            };
            return createSchJob(tenant, payload);
        },

        onSuccess: (data) => {
            // ✅ Check for API-level failure even on HTTP 200
            if (!data.success) {
                Toast("error", data.message || "Job creation failed!");
                return;
            }

            // ✅ Invalidate the jobs list query so UI refreshes
            queryClient.invalidateQueries({ queryKey: ["schedular", "jobs"] });
            Toast("success", data.message || "Job created successfully!");
        },

        onError: (error: any) => {
            // ✅ Separated from onSuccess for clarity — no need for onSettled
            if (error?.message === "Network Error") {
                Toast("error", "Server not reachable");
            } else if (error?.response?.data?.message) {
                Toast("error", error.response.data.message);
            } else {
                Toast("error", "Job creation failed!");
            }
        },
    });
};


// JOB ACTION (START / STOP)
export const useJobAction = () => {
    const queryClient = useQueryClient();
    const tenant = useTenant();

    return useMutation({
        mutationFn: jobAction,

        onSettled: (data, error) => {

            if (error) {
                const err = error as any;

                if (err?.message === "Network Error") {
                    Toast("error", "Server not reachable");
                } else if (err?.response?.data?.message) {
                    Toast("error", err.response.data.message);
                } else {
                    Toast("error", "Action failed!");
                }

                return;
            }

            if (data) {
                queryClient.invalidateQueries({ queryKey: ["schedular", "jobs"], exact: false, refetchType: "active" });
                Toast("success", "Action performed successfully!");
            }
        },
    });
};

// UPDATE SCHEDULED JOB
export const useUpdateSchJob = () => {
    const queryClient = useQueryClient();
    const tenant = useTenant();
    const { selectedAppCode } = useAppSelectorStore();
    const { selectedProductCode } = useProductSelectorStore();

    const token = getCookie("token");
    const decoded = decodeToken(token);
    const loginId = decoded?.loginId;

    return useMutation({
        mutationFn: ({ id, body, remarks }: { id: bigint, body: Record<string, any>, remarks: string; }) => {

            return updateSchJob({
                tenant,
                id, body, username: loginId || "system",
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
                } else if (err?.response?.data?.message) {
                    Toast("error", err.response.data.message);
                } else {
                    Toast("error", "Job update failed!");
                }
                return;
            }

            if (data) {
                queryClient.invalidateQueries({
                    queryKey: ["schedular", "jobs"],
                });

                // ✅ dynamic message
                Toast("success", data?.message || "Success");
            }
        }
    });
};

// STOP ALL RUNNING JOBS
export const useStopAllJobs = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: stopAllJobs,

        onSettled: (data, error) => {
            if (error) {
                const err = error as any;
                if (err?.message === "Network Error") {
                    Toast("error", "Server not reachable");
                } else if (err?.response?.data?.message) {
                    Toast("error", err.response.data.message);
                } else {
                    Toast("error", "Stop all failed!");
                }
                return;
            }

            if (data) {
                queryClient.invalidateQueries({ queryKey: ["schedular", "jobs"] });
                const stopped = data?.data?.stopped ?? 0;
                Toast("success", stopped > 0 ? `Stopped ${stopped} job(s)` : "No running jobs found");
            }
        },
    });
};

// DELETE SCHEDULED JOB
export const useDeleteSchJob = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteSchJob,

        onSettled: (data, error) => {

            if (error) {
                const err = error as any;

                if (err?.message === "Network Error") {
                    Toast("error", "Server not reachable");
                } else if (err?.response?.data?.message) {
                    Toast("error", err.response.data.message);
                } else {
                    Toast("error", "Job delete failed!");
                }

                return;
            }

            if (data) {
                queryClient.invalidateQueries({
                    queryKey: ["schedular", "jobs"],
                });

                Toast("success", "Job deleted successfully!");
            }
        },
    });
};