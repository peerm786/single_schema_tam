import { useQuery } from "@tanstack/react-query";
import { getJobActions } from "../api/viewjobs.api";
import { useTenant } from "@/app/[tenant]/TenantProvider";

export const useGetJobActions = ({
    token,
    enabled = false
}: {
    token: string;
    enabled?: boolean;
}) => {
    const tenant = useTenant();
    return useQuery({
        queryKey: ["job-actions"],
        queryFn: () =>
            getJobActions({
                tenant,
                token,
            }),
        select: (data) => {
            return data?.data
                ?.map((item: any) => ({
                    id: Number(item?.schjl_id),
                    ...item,
                }))
                ?.sort((a: any, b: any) => a.id - b.id);
        },
        enabled: enabled,
        staleTime: 0,
        refetchOnMount: true
    });
};