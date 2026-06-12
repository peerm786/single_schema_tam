import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllRuleSetupApi,
  updateRuleSetupApi,
  deleteRuleSetupApi,
  getRuleSetupByIdApi,
} from "../api/ruleSetup.api";
import { Toast } from "@/components/Toast";
import { decodeToken, getCookie } from "../utils/cookiemgmt";
import { useTenant } from "@/app/[tenant]/TenantProvider";

export const RULE_SETUP_QUERY_KEY = "tam_rule_setup";

export interface RuleSetup {
  rule_id: number;
  rule_name: string;
  rule_version: string;
  rule_type: string;
  rule_key: string;
  rule_json: any;
}

interface GetRuleSetupParams {
  search?: string;
  page?: number;
  limit?: number;
  tenant?: string;
  category?: string;
  appCode?: string;
  product?: string;
}

export const useRuleSetups = ({
  search,
  page = 1,
  limit = 10,
  enabled = true,
  appCode = "",
  product = "",
}: GetRuleSetupParams & { enabled?: boolean } = {}) => {
  const tenant = useTenant();
  return useQuery({
    queryKey: [RULE_SETUP_QUERY_KEY, search, page, limit, appCode, product],

    queryFn: () =>
      getAllRuleSetupApi({
        tenant,
        search,
        page,
        limit,
        appCode,
        product,
      }),

    enabled: enabled && !!appCode,


    select: (response: any) => {
      const list =
        response?.data?.data ??
        response?.data ??
        [];

      return list.map((item: any) => ({
        id: Number(item.rule_id),
        ...item,
      }))
        .sort((a: any, b: any) => a.id - b.id);
    },
    staleTime: 0,
    refetchOnMount: true,
  });
};




export const useUpdateRuleSetup = () => {
  const queryClient = useQueryClient();
  const tenant = useTenant();

  return useMutation({
    mutationFn: async ({
      id,
      remarks,
      data,
    }: {
      id: number;
      remarks: string;
      data: Partial<RuleSetup>;
    }) => {
      const token = getCookie("token");
      const decoded = token ? decodeToken(token) : null;
      const username = decoded?.loginId ?? "";

      return updateRuleSetupApi({
        tenant,
        id,
        username,
        remarks,
        data: {
          rule_name: data.rule_name ?? "",
          rule_version: data.rule_version ?? "",
          rule_type: data.rule_type ?? "",
          rule_key: data.rule_key ?? "",
          rule_json: data.rule_json ?? {},
        },
      });
    },

    onSettled: (data, error, variables) => {
      if (error) {
        const err = error as any;

        if (err?.message === "Network Error") {
          Toast("error", "Server not reachable");
        } else if (err?.response?.data?.message) {
          Toast("error", err.response.data.message);
        } else {
          Toast("error", "Failed to update rule");
        }

        return;
      }

      if (data) {
        queryClient.invalidateQueries({ queryKey: ["tam_rule_setup"] });
        queryClient.invalidateQueries({
          queryKey: ["rule-setup-by-id", variables.id],
        });

        Toast("success", "Rule updated successfully!");
      }
    },
  });
};

export const useRuleSetupById = (id?: number) => {
  const tenant = useTenant();
  return useQuery({
    queryKey: ["rule-setup-by-id", id],
    queryFn: () => getRuleSetupByIdApi(tenant, id!),
    enabled: !!id,
    select: (res: any) => res?.data,
    staleTime: 0,
    refetchOnMount: true
  });
};



export const useDeleteRuleSetup = () => {
  const queryClient = useQueryClient();
  const tenant = useTenant();

  return useMutation({
    mutationFn: (id: number) => deleteRuleSetupApi(tenant, id),

    onSuccess: (_, id) => {

      // refresh list
      queryClient.invalidateQueries({
        queryKey: [RULE_SETUP_QUERY_KEY],
      });

      // remove cached detail
      queryClient.removeQueries({
        queryKey: ["rule-setup-by-id", id],
      });

      Toast("success", "Rule deleted successfully!");
    },

    onError: (error: any) => {
      if (error?.message === "Network Error") {
        Toast("error", "Server not reachable");
      } else if (error?.response?.data?.message) {
        Toast("error", error.response.data.message);
      } else {
        Toast("error", "Failed to delete rule");
      }
    },
  });
};