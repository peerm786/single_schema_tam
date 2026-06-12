import { useQuery } from "@tanstack/react-query";
import { getAppAgDetails } from "../api/appAgDetails.api";
import { useTenant } from "@/app/[tenant]/TenantProvider";

export const useGetAppAgDetails = ({
  token,
  key,
  enabled = false,
}: {
  token: string;
  key: string;
  enabled?: boolean;
}) => {
  const tenant = useTenant();
  return useQuery({
    queryKey: ["app-ag-details", key],
    queryFn: () =>
      getAppAgDetails({
        tenant,
        token,
        key,
      }),
    enabled: enabled,
  });
};