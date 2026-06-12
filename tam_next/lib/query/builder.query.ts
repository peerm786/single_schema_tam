import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteApplicationTenantsInfo,
  getAllArtifactWithVersion,
  getApplicationTenantsInfo,
  getSelectedApplicationTenantsInfo,
  postApplicationTenantsInfo,
} from "../api/builder.api";
import { getImageIcons } from "../api/builder.api";
import { useTenant } from "@/app/[tenant]/TenantProvider";

export const useFetchArtifactWithVersionQuery = (
  selectedAppGroup: string,
  app: string,
  isAllFabrics: boolean = false,
  bldcData: any,
  fabric?: Set<string>,
  sortOrder?: string,
  tenantParam?: string,
) => {
  const tenant = tenantParam;
  const appGrp = selectedAppGroup;

  return useQuery({
    queryKey: [
      "fetchArtifactWithVersions",
      bldcData.deploy_id,
      fabric ? Array.from(fabric).join(",") : "",
      tenant,
      appGrp,
      app,
      isAllFabrics,
      sortOrder,
    ],
    queryFn: async () =>
      await getAllArtifactWithVersion(
        tenant as string,
        appGrp as string,
        app as string,
        isAllFabrics,
        fabric as Set<string>,
        sortOrder as string,
      ),
    enabled: selectedAppGroup !== null && app !== null,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};

export const useImageIconsQuery = (headers: Record<string, string>) => {
  const tenant = useTenant();
  return useQuery({
    queryKey: ["imageIcons", headers],
    queryFn: async () => await getImageIcons(tenant, headers),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};

export const useFetchApplicationTenantsInfo = (tenant: string) => {
  return useQuery({
    queryKey: ["application_tenants_info", tenant],
    queryFn: () => getApplicationTenantsInfo(tenant),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
};

export const usePostApplicationTenantsInfo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["application_tenants_post_info"],
    mutationFn: postApplicationTenantsInfo,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["application_tenants_info"],
      });
    },
  });
};

export const useDeleteApplicationTenantsInfo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["application_tenants_delete_info"],
    mutationFn: deleteApplicationTenantsInfo,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["application_tenants_info"],
      });
    },
  });
};

export const useFetchSelectedApplicationTenants = (
  tenant: string,
  ag: string,
  app: string,
  isSaasApplication: boolean,
) => {
  return useQuery({
    queryKey: ["selected_application_tenants_info", tenant, ag, app],
    queryFn: () => getSelectedApplicationTenantsInfo(tenant, ag, app),
    enabled: Boolean(app && isSaasApplication),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
};
