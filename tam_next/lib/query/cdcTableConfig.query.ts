import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getCookie } from "../utils/cookiemgmt";
import {
  getCdcTableConfig,
  postCdcTableConfig,
} from "../api/cdcTableConfig.api";
import { Toast } from "@/components/Toast";
import { useTenant } from "@/app/[tenant]/TenantProvider";

export const useFetchCdcTableConfig = () => {
  const token = getCookie("token");
  const tenant = useTenant();
  return useQuery({
    queryKey: ["cdc_table_config", `${token}`],
    queryFn: () => getCdcTableConfig(tenant, token),
    enabled: () => (token ? true : false),
  });
};

export const useUpdateCdcTableConfig = () => {
  const token = getCookie("token");
  const queryClient = useQueryClient();
  const tenant = useTenant();

  return useMutation({
    mutationKey: ["cdc_table_config_update", `${token}`],
    mutationFn: (data) => postCdcTableConfig(tenant, token, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["cdc_table_config", `${token}`],
      });
    },
    onSettled: (data, error) => {
      if (error) {
        Toast("error", error.message ?? "Failed to update cdc table config");
        return;
      }
      Toast("success", "Cdc table configuration updated successfully!");
    },
  });
};
