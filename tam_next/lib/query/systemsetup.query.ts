import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createSystemSetup,
  deleteSystemSetup,
  getAllSystemSetup,
  getFieldsForKeys,
  getRuleSetupListApi,
  getSetupCode,
  updateSystemSetup,
} from "../api/systemsetups.api";

import { Toast } from "@/components/Toast";
import { useAppSelectorStore } from "../store/appSelector";
import { useProductSelectorStore } from "../store/product";
import { decodeToken, getCookie } from "../utils/cookiemgmt";
import { useTenant } from "@/app/[tenant]/TenantProvider";

export interface Field {
  type: string;
  label: string;
  defaultValue: string;
  placeholder: string;
}

export interface Dataset {
  type: string;
  label: string;
  fields: Record<string, Field>;
}

export interface NodeData {
  nodeId: string;
  nodeName: string;
  nodeType: string;
  dataset: Record<string, Dataset>;
}

export interface ApiResponse {
  success: boolean;
  message: string;
  data: NodeData;
}



export const useGetFieldsForKeys = ({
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
    queryKey: ["system-setup-fields", key],
    queryFn: () => getFieldsForKeys({ tenant, token, key }),

    select: (data: ApiResponse) => {
      const node = data?.data;

      const lower = node?.nodeName?.toLowerCase();
      const upper = node?.nodeName?.toUpperCase();

      const fields =
        node?.dataset?.[lower]?.fields ??
        node?.dataset?.[upper]?.fields ??
        Object.values(node?.dataset ?? {})?.[0]?.fields ??
        {};

      return {
        nodeId: node?.nodeId,
        nodeName: node?.nodeName,
        nodeType: node?.nodeType,
        dataset: node?.dataset,
        fields,
      };
    },

    enabled: !!token && !!key && enabled,
  });
}

export const useGetAllSystemSetup = (
  {
    token,
    enabled = true,
  }: {
    token: string;
    enabled?: boolean;
  },
  tableName: string,
  search?: string,
  currentPage?: number,
  limit?: number,
  appCode = "",
  product = "",
) => {
  const tenant = useTenant();
  return useQuery({
    queryKey: [
      token,
      "tam_system_setup",
      search,
      currentPage,
      limit,
      appCode,
      product,
    ],

    queryFn: () =>
      getAllSystemSetup({
        tenant,
        token,
        tableName,
        search,
        currentPage,
        limit,
        appCode,
        product,
      }),

    select: (res: any) => ({
      rows: (res?.data ?? [])
        .map((item: any) => ({ id: Number(item?.ss_id), ...item }))
        .sort((a: any, b: any) => a.id - b.id),
      totalPages: res?.totalPages ?? 1,
      page: res?.page ?? 1,
    }),

    enabled: !!token && enabled && !!appCode,
    staleTime: 0,
    refetchOnMount: true,
  });
}

export const useCreateSystemSetup = (
  { token }: { token: string },
  tableName: string
) => {
  const tenant = useTenant();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const queryClient = useQueryClient();

  const cookieToken = getCookie("token");
  const decoded = decodeToken(cookieToken);
  const loginId = decoded?.loginId;

  return useMutation({
    mutationKey: ["trs_app_mngr_sys_set_pst"],

    mutationFn: (payload: {
      product: string;
      setup_code: string;
      interface_product: string;
      category: string;
      sub_category: string;
      purpose: string;
      setup_value: Record<string, any>[];
    }) => {
      const finalPayload = {
        ...payload,
        trs_created_by: loginId,
        ...(tenant && { trs_tenant_id: tenant }),
        ...(selectedAppCode && { trs_app_code: selectedAppCode }),
        ...(selectedProductCode && { trs_product_code: selectedProductCode })
      };

      return createSystemSetup({
        tenant,
        token: cookieToken,
        tableName,
        payload: finalPayload, // ✅ correct key
      });
    },

    onSuccess: () => {
      Toast("success", "System Setup created successfully!");
      queryClient.invalidateQueries({
        queryKey: ["tam_system_setup"],
      });
    },

    onError: (error) => {
      console.error(error);
      Toast("error", "System Setup creation failed!");
    },
  });
};

export const useUpdateSystemSetup = ({ token }: { token: string }) => {
  const queryClient = useQueryClient();
  token = getCookie("token");
  const decoded = decodeToken(token);
  const loginId = decoded?.loginId;
  const tenant = useTenant();
  const { selectedCategory, selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  return useMutation({
    mutationKey: ["trs_app_mngr_sys_set_upd"],
    mutationFn: ({
      id,
      username,
      remarks,
      data,
    }: {
      id: number | string;
      username: string;
      remarks: string;
      data: Record<string, any>;
    }) =>
      updateSystemSetup({
        tenant,
        token,
        id,
        username,
        remarks,
        data: {
          ...data,
          trs_modified_date: new Date(),
          trs_modified_by: loginId,
          ...(tenant && {
            trs_tenant_id: tenant,
          }),

          ...(selectedAppCode && {
            trs_app_code: selectedAppCode,
          }),

          ...(selectedProductCode && {
            trs_product_code: selectedProductCode,
          }),
        },
      }),

    onSettled: (data, error) => {
      if (error) {
        const err = error as any;

        if (err?.message === "Network Error") {
          Toast("error", "Server not reachable");
        } else if (err?.response?.data?.message) {
          Toast("error", err.response.data.message);
        } else {
          Toast("error", "System Setup update failed!");
        }

        return;
      }

      if (data) {
        queryClient.invalidateQueries({
          queryKey: ["tam_system_setup"],
        });
        Toast("success", "System Setup update successfully!");
      }
    },
  });
};

export const useDeleteSystemSetup = ({ token }: { token: string }) => {
  const queryClient = useQueryClient();
  const tenant = useTenant();

  return useMutation({
    mutationFn: (id: number | string) => deleteSystemSetup({ tenant, token, id }),

    onSettled: (data, error) => {
      if (error) {
        const err = error as any;

        if (err?.message === "Network Error") {
          Toast("error", "Server not reachable");
        } else if (err?.response?.data?.message) {
          Toast("error", err.response.data.message);
        } else {
          Toast("error", "System Setup delete failed!");
        }

        return;
      }

      // if (data) {
      //   queryClient.invalidateQueries({
      //     queryKey: ["tam_system_setup"],
      //   });
      //   Toast("success", "System Setup deleted successfully!");
      // }

      if (data) {
        queryClient.invalidateQueries({
          predicate: (query) =>
            query.queryKey.includes("tam_system_setup"),
        });
        Toast("success", "System Setup deleted successfully!");
      }

    },
  });
};

export const useSetupCodeInfinite = (rule_id?: string) => {
  const tenant = useTenant();
  return useInfiniteQuery({
    queryKey: ["setup-code-infinite", rule_id],

    queryFn: ({ pageParam = 1 }) =>
      getSetupCode(tenant, rule_id!, {
        page: pageParam,
        limit: 20,
      }),

    enabled: typeof rule_id === "string" && rule_id.trim().length > 0,

    initialPageParam: 1,

    getNextPageParam: (lastPage, allPages) => {
      const total = lastPage?.meta?.total;
      const fetched = allPages.flatMap((p) => p.data ?? []).length;

      if (total !== undefined) {
        return fetched < total ? allPages.length + 1 : undefined;
      }

      return (lastPage?.data?.length ?? 0) < 20
        ? undefined
        : allPages.length + 1;
    },

    select: (data) => {
      const seen = new Set<string>();

      const items = data.pages.flatMap((page, pageIndex) =>
        (page.data ?? [])
          .map((item: any, itemIndex: number) => {
            const label = Object.keys(item)[0];
            const value = item[label];

            const uniqueKey = `${pageIndex}-${itemIndex}-${label}`;

            if (seen.has(uniqueKey)) return null;
            seen.add(uniqueKey);

            return {
              key: value,
              label,
              listKey: uniqueKey,
            };
          })
          .filter(Boolean),
      );

      return {
        pages: data.pages,
        pageParams: data.pageParams,
        items,
      };
    },
  });
}
export const useRuleSetupInfinite = () => {
  const tenant = useTenant();
  return useInfiniteQuery({
    queryKey: ["rule-setup-infinite"],

    queryFn: ({ pageParam = 1 }) =>
      getRuleSetupListApi({
        tenant,
        page: pageParam,
        limit: 20,
      }),

    initialPageParam: 1,

    getNextPageParam: (lastPage, allPages) => {
      const total = lastPage?.count;

      const fetched = allPages.flatMap((p) => p.data ?? []).length;

      if (total !== undefined) {
        return fetched < total ? allPages.length + 1 : undefined;
      }

      return (lastPage?.data?.length ?? 0) < 20
        ? undefined
        : allPages.length + 1;
    },

    select: (data) => {
      const seen = new Set<string>();

      const items = data.pages.flatMap((page, pageIndex) =>
        (page.data ?? [])
          .map((rule: any, itemIndex: number) => {
            const uniqueKey = `${pageIndex}-${itemIndex}-${rule.rule_id}`;

            if (seen.has(uniqueKey)) return null;
            seen.add(uniqueKey);

            return {
              key: String(rule.rule_id),
              label: rule.rule_name,
              listKey: uniqueKey,
              rule,
            };
          })
          .filter(Boolean),
      );

      return {
        pages: data.pages,
        pageParams: data.pageParams,
        items,
      };
    },
    enabled: true,
    staleTime: 0,
    refetchOnMount: true,
  });
}