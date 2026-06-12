import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getAppSecurityData,
  getAppSecurityTemplate,
  postOrgData,
  saveOprMaster,
} from "../api/opr.api";
import { Toast } from "@/components/Toast";
import { useTenant } from "@/app/[tenant]/TenantProvider";

// Fetch App Security Data (orgMaster + orgMatrix + users + appearance)
export const useFetchAppSecurityData = (
  tenant: string,
  ag: string,
  app: any,
  token: string,
) => {
  return useQuery({
    queryKey: ["app_security_data", tenant, ag, app],
    queryFn: () => getAppSecurityData(tenant, ag, app.code, token),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    enabled: !!(tenant && ag && app && token),
  });
};

export const usePostOrganizationMutation = () => {
  const queryClient = useQueryClient();
  const tenant = useTenant();

  return useMutation({
    mutationKey: ["postOrgData"],
    mutationFn: ({
      ag,
      app,
      orgMasterData,
      orgMatrixData,
      token,
    }: {
      ag: string;
      app: any;
      token: string;
      orgMasterData: any[];
      orgMatrixData: any[];
    }) => postOrgData({ tenant, ag, app, orgMasterData, orgMatrixData, token }),
    onSettled(data, error) {
      if (error) {
        Toast("error", "Failed to post org data");
      }
      if (data) {
        Toast("success", "Org data posted successfully");
        queryClient.invalidateQueries({ queryKey: ["app_security_data"] });
      }
    },
    onError: (error) => {
      console.error("Error saving OPR master:", error);
      throw error;
    },
  });
};

// Fetch Security Template
export const useFetchSecurityTemplate = (
  tenant: string,
  ag: string,
  app: any,
  token: string,
) => {
  return useQuery({
    queryKey: ["opr_security_template", tenant, ag, app],
    queryFn: () => getAppSecurityTemplate(tenant, ag, app.code, token),
    enabled: !!(tenant && ag && app && token),
  });
};

// Save / Update OPR Master
export const useSaveOprMasterMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["opr_master_save"],
    mutationFn: async ({
      body,
      tenant,
      ag,
      app,
      token,
      username,
    }: {
      body: any[];
      tenant: string;
      ag: string;
      app: any;
      token: string;
      username: string;
    }) => {
      return await saveOprMaster(body, tenant, ag, app?.code, token, username);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["app_security_data"] });
    },
    onError: (error) => {
      console.error("Error saving OPR master:", error);
      throw error;
    },
  });
};
