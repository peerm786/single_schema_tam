

import { useMutation } from "@tanstack/react-query";
import { exportAllClientApi, ExportAllClientParams, exportClientApi, ExportClientParams } from "../api/exportClient.api";
import { Toast } from "@/components/Toast";
import { useTenant } from "@/app/[tenant]/TenantProvider";

export const downloadFile = (
  bufferData: number[],
  fileName: string,
  type = "application/json"
) => {
  const uint8Array = new Uint8Array(bufferData);

  const blob = new Blob([uint8Array], { type });

  const url = window.URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;

  document.body.appendChild(link);
  link.click();

  link.remove();
  window.URL.revokeObjectURL(url);
};

const downloadSQL = (fileName: string, content: string) => {
  const blob = new Blob([content], { type: "application/sql" });
  const url = window.URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();

  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};


export const useExportClient = () => {
  const tenant = useTenant();
  return useMutation({
    mutationFn: async (params: ExportClientParams) => {
      const {
        buffer,
        fileName,
        pgScriptBuffer,
        pgScriptFileName,
      } = await exportClientApi({ ...params, tenant: tenant });

      downloadFile(buffer, fileName);

      downloadFile(pgScriptBuffer, pgScriptFileName);

      return true;
    },

    onSettled(data, error) {
      if (error) {
        Toast("error", "Export failed!");
      }

      if (data) {
        Toast("success", "Exported successfully!");
      }
    },
  });
};

export const useAllExportClient = () => {
  const tenant = useTenant();
  return useMutation({
    mutationFn: async (params: ExportAllClientParams) => {
      const responseData = await exportAllClientApi({...params , tenant});

      responseData.forEach((item: any) => {
        downloadSQL(
          item.pgScriptFileName,
          item.pgScriptBuffer
        );
      });

      return responseData;
    },

    onSettled(data, error) {
      if (error) {
        Toast("error", "Export failed!");
      }

      if (data) {
        Toast("success", "Exported successfully!");
      }
    },
  });
};