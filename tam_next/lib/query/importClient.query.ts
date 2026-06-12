import { useMutation } from "@tanstack/react-query";
import { importClientApi, ImportClientPayload } from "../api/importClient.api";
import { Toast } from "@/components/Toast";
import { useTenant } from "@/app/[tenant]/TenantProvider";

export const useImportClient = () => {
  const tenant = useTenant();
  return useMutation({
    mutationFn: (payload: ImportClientPayload) =>
      importClientApi({...payload ,tenant}),

    onSuccess: () => {
      Toast("success", "Client imported successfully!");
    },

    onError: () => {
      Toast("error", "Import failed!");
    },
  });
};