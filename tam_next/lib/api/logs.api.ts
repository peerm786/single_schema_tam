import { LogPayload, LogResponse } from "../types/logsTypes";
import { AxiosService } from "../utils/axiosService";

export const getPrcLog = async ({
  tenant,
  token,
  payload,
}: {
  tenant: string;
  token: string;
  payload: LogPayload;
}): Promise<LogResponse> => {
  try {
    const response = await AxiosService.post(`${tenant}/logs/prcLog`, { ...payload, tenant: tenant.toUpperCase()}, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 201) {
      const result = response.data?.data?.map((item: any) => {
        const processId = Object.keys(item.AFSK || {})[0];

        const nodes = processId ? item.AFSK[processId] : [];

        let overallStatus = "Success";

        const nodeDetails = nodes.map((nodeObj: any) => {
          const { processInfo, DateAndTime, errorDetails } = nodeObj;

          const nodeStatus = processInfo?.status;

          if (nodeStatus === "Failed") {
            overallStatus = "Failed";
          }

          return {
            name: processInfo?.nodeName,
            queue: processInfo?.queue,
            request: processInfo?.request,
            response: processInfo?.response,
            subFlowInfo: processInfo?.subFlowInfo,
            time: DateAndTime,
            status: nodeStatus,
            exception: errorDetails,
            processId,
          };
        });

        return {
          ...item,
          id: processId ?? item.CK ?? "",
          status: overallStatus,
          node: nodeDetails,
          time: nodeDetails.map((n: any) => n.time),
        };
      });

      return {
        ...response.data,
        data: result,
      };
    }

    return response.data;
  } catch (error) {
    console.error("Get process logs error:", error);
    throw error;
  }
};

export const getPrcSTELog = async ({
  tenant,
  token,
  payload,
}: {
  tenant: string;
  token: string;
  payload: LogPayload;
}): Promise<LogResponse> => {
  try {
    const response = await AxiosService.post(
      `${tenant}/logs/getEngineLog`,
      { ...payload, tenant:tenant.toUpperCase(), type: "TPL" },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (response.status === 201) {
      const result = response.data?.data?.map((item: any) => {
        const processId = Object.keys(item.AFSK || {})[0];

        const nodes = processId ? item.AFSK[processId] : [];

        let overallStatus = "Success";

        const nodeDetails = nodes.map((nodeObj: any) => {
          const { processInfo, DateAndTime, errorDetails } = nodeObj;

          const nodeStatus = processInfo?.status;

          if (nodeStatus === "Failed") {
            overallStatus = "Failed";
          }

          return {
            name: processInfo?.nodeName,
            queue: processInfo?.queue,
            request: processInfo?.request,
            response: processInfo?.response,
            subFlowInfo: processInfo?.subFlowInfo,
            time: DateAndTime,
            status: nodeStatus,
            exception: errorDetails,
            processId,
          };
        });

        return {
          ...item,
          id: processId ?? item.CK ?? "",
          status: overallStatus,
          node: nodeDetails,
          time: nodeDetails.map((n: any) => n.time),
        };
      });

      return {
        ...response.data,
        data: result,
      };
    }

    return response.data;
  } catch (error) {
    console.error("Get process logs error:", error);
    throw error;
  }
};

export const getExpLog = async ({
  tenant,
  token,
  payload,
}: {
  tenant: string;
  token: string;
  payload: LogPayload;
}): Promise<LogResponse> => {
  try {
    const res = await AxiosService.post(`${tenant}/logs/expLog`, { ...payload, tenant: tenant.toUpperCase()}, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  } catch (error) {
    console.error("Get exception logs error:", error);
    throw error;
  }
};

export const getExpSTELog = async ({
  tenant,
  token,
  payload,
}: {
  tenant: string;
  token: string;
  payload: LogPayload;
}): Promise<LogResponse> => {
  try {
    const res = await AxiosService.post(
      `${tenant}/logs/getEngineLog`,
      { ...payload, tenant:tenant.toUpperCase(), type: "TSL" },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    return res.data;
  } catch (error) {
    console.error("Get exception logs error:", error);
    throw error;
  }
};
