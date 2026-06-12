import { useQuery } from "@tanstack/react-query";
import { getOprMatrixProducts } from "../api/product.api";
import { useTenant } from "@/app/[tenant]/TenantProvider";

interface Params {
  token: string;
  ag_code: string;
  app_code: string;
  enabled?: boolean;
}

export const useGetOprMatrixProducts = ({
  token,
  ag_code,
  app_code,
  enabled = true,
}: Params) => {
  const tenant = useTenant();
  return useQuery({
    queryKey: ["oprMatrixProducts", token, ag_code, app_code],
    queryFn: () => getOprMatrixProducts(tenant, token, ag_code, app_code),
    enabled: !!(token && ag_code && app_code && enabled),
  });
};
