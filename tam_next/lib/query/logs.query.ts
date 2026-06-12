import { useQuery } from "@tanstack/react-query";
import {
  getExpLog,
  getExpSTELog,
  getPrcLog,
  getPrcSTELog,
} from "../api/logs.api";
import { LogPayload, LogResponse } from "../types/logsTypes";
import { useTenant } from "@/app/[tenant]/TenantProvider";

const buildLogQueryKey = (type: string, payload: LogPayload) => [
  type,
  payload.tenant,
  payload.user,
  payload.FromDate,
  payload.ToDate,
  payload.fabric,
  payload.appgroup?.code,
  payload.app?.code,
  payload.searchParam,
  payload.page,
  payload.limit,
  payload.sortOrder,
  payload.isSTE,
];

export const useGetAllProcessLogs = ({
  token,
  payload,
  enabled = true,
}: {
  token: string;
  payload: LogPayload;
  enabled?: boolean;
}) => {
  const tenant = useTenant();
  return useQuery({
    queryKey: ["get-all-processlog", payload],

    queryFn: () => {
      if (payload.isSTE) {
        return getPrcSTELog({ tenant: tenant.toUpperCase(), token, payload });
      }
      return getPrcLog({ tenant: tenant.toUpperCase(), token, payload });
    },
    enabled: !!token && !!payload.tenant && enabled,
    select: (data) => ({
      ...data,
      data: data.data
        .map((item: any) => ({
          ...item,
          id: item.id,
        }))
        .sort((a: any, b: any) => a.id - b.id),
    }),
  });
};

export const useGetAllExpLogs = ({
  token,
  payload,
  enabled = true,
}: {
  token: string;
  payload: LogPayload;
  enabled?: boolean;
}) => {
  const tenant = useTenant();
  return useQuery({
    queryKey: buildLogQueryKey("get-all-exceptionlog", payload),

    queryFn: () => {
      if (payload.isSTE) {
        return getExpSTELog({ tenant: tenant.toUpperCase(), token, payload });
      }
      return getExpLog({ tenant: tenant.toUpperCase(), token, payload });
    },
    enabled: !!token && !!payload.tenant && enabled,
    select: (data): LogResponse => ({
      ...data,
      data:
        data?.data?.map((item) => ({
          ...item,
          id: item?.DateAndTime,
        })) ?? [],
    }),
  });
};
