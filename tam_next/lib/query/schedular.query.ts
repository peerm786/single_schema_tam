import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createSchJobTemplate,
  getAllSchJobTemplate,
  createSchJob,
  getAllSchJob,
  jobAction,
} from "../api/schedular.api";
import { Toast } from "@/components/Toast";
import { useTenant } from "@/app/[tenant]/TenantProvider";

// GET JOB TEMPLATES
export const useGetAllSchJobTemplate = ({
  token,
  enabled = true,
}: {
  token: string;
  enabled?: boolean;
}) => {
  const tenant = useTenant();
  return useQuery({
    queryKey: ["schedular", "templates"],
    queryFn: () => getAllSchJobTemplate({ tenant, token }),
    select: (data) => {
      return data?.data
        ?.map((item: any) => ({
          id: Number(item?.schjt_id),
          ...item,
        }))
        ?.sort((a: any, b: any) => a.id - b.id);
    },
    enabled,
  });
};


// CREATE JOB TEMPLATE
export const useCreateSchJobTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createSchJobTemplate,
    onSettled: (data, error) => {
      if (error) {
        const err = error as any;
        if (err?.message === "Network Error") {
          Toast("error", "Server not reachable");
        } else if (err?.response?.data?.message) {
          Toast("error", err.response.data.message);
        } else {
          Toast("error", "Job template creation failed!");
        }
        return;
      }
      if (data) {
        queryClient.invalidateQueries({ queryKey: ["schedular", "templates"] });
        Toast("success", "Job template created successfully!");
      }
    },

  });
};


// GET ALL SCHEDULED JOBS
export const useGetAllSchJob = ({
  token,
  enabled = true,
}: {
  token: string;
  enabled?: boolean;
}) => {
  const tenant = useTenant();
  return useQuery({
    queryKey: ["schedular", "jobs"],
    queryFn: () => getAllSchJob({ tenant, token }),
    select: (data) => {
      return data?.data
        ?.map((item: any) => ({
          id: Number(item?.schsj_id),
          ...item,
        }))
        ?.sort((a: any, b: any) => a.id - b.id);
    },
    enabled,
  });
};


// CREATE SCHEDULED JOB
export const useCreateSchJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createSchJob,


    onSettled: (data, error) => {

      if (error) {
        const err = error as any;

        if (err?.message === "Network Error") {
          Toast("error", "Server not reachable");
        } else if (err?.response?.data?.message) {
          Toast("error", err.response.data.message);
        } else {
          Toast("error", "Job creation failed!");
        }

        return;
      }

      if (data) {

        queryClient.invalidateQueries({ queryKey: ["schedular", "jobs"] });

        Toast("success", "Job created successfully!");
      }
    },

  });
};


// JOB ACTION (START / STOP)
export const useJobAction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: jobAction,

    onSettled: (data, error) => {

      if (error) {
        const err = error as any;

        if (err?.message === "Network Error") {
          Toast("error", "Server not reachable");
        } else if (err?.response?.data?.message) {
          Toast("error", err.response.data.message);
        } else {
          Toast("error", "Action failed!");
        }

        return;
      }

      if (data) {

        queryClient.invalidateQueries({ queryKey: ["schedular", "jobs"] });
        Toast("success", "Action performed successfully!");
      }
    },
  });
};