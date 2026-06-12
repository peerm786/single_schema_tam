import { AxiosService } from "../utils/axiosService";

// CREATE JOB TEMPLATE
export const createSchJobTemplate = async ({
  tenant,
  body,
  token,
}: {
  tenant: string;
  body: any;
  token: string;
}) => {
  try {
    const res = await AxiosService.post(
      `${tenant}/sTemplateJob/post-job-template`,
      body,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return res.data;
  } catch (error) {
    console.error("createSchJobTemplate error:", error);
    throw error;
  }
};


// GET ALL JOB TEMPLATES
export const getAllSchJobTemplate = async ({
  tenant,
  token,
}: {
  tenant: string;
  token: string;
}) => {
  try {
    const res = await AxiosService.get(
      `${tenant}/sTemplateJob/get-job-template`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return res.data;
  } catch (error) {
    console.error("getAllSchJobTemplate error:", error);
    throw error;
  }
};


// CREATE SCHEDULED JOB
export const createSchJob = async ({
  tenant,
  body,
  token,
}: {
  tenant: string;
  body: any;
  token: string;
}) => {
  try {
    const res = await AxiosService.post(
      `${tenant}/sJob/post-scheduled-job`,
      body,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return res.data;
  } catch (error) {
    console.error("createSchJob error:", error);
    throw error;
  }
};


// GET ALL SCHEDULED JOBS
export const getAllSchJob = async ({
  tenant,
  token,
}: {
  tenant: string;
  token: string;
}) => {
  try {
    const res = await AxiosService.get(
      `${tenant}/sJob/get-scheduled-job`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return res.data;
  } catch (error) {
    console.error("getAllSchJob error:", error);
    throw error;
  }
};


// JOB ACTION (START / STOP)
export const jobAction = async ({
  tenant,
  body,
  token,
}: {
  tenant: string
  body: { scheduledJobId: number | number[]; action: "START" | "STOP" };
  token: string;
}) => {
  try {
    const res = await AxiosService.post(
      `${tenant}/sJob/jobAction`,
      body,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return res.data;
  } catch (error) {
    console.error("jobAction error:", error);
    throw error;
  }
};