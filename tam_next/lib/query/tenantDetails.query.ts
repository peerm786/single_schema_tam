import { useQuery } from "@tanstack/react-query";
import { useTenant } from "@/app/[tenant]/TenantProvider";
import { getTenantDetails } from "../api/tenantDetails.api";
import { getCookie } from "../utils/cookiemgmt";

export const useGetTenantDetails = () => {
  const tenant = useTenant();
  const token = getCookie("token");
  return useQuery({
    queryKey: ["tenant-details", tenant],
    queryFn: () =>
      getTenantDetails({
        tenant,
        token,
      }),
    enabled: tenant ? true : false,
  });
};