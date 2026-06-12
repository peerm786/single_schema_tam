import { AxiosService } from "@/lib/utils/axiosService";
import { getCookie } from "@/lib/utils/cookiemgmt";

const authHeader = () => ({
    headers: {
        Authorization: `Bearer ${getCookie("token")}`,
        "Content-Type": "application/json",
    },
});

export interface CreateSchJobPayload {
    schjt_id: number;                // required: template reference
    status: string;                  // required: must match status enum
    trs_tenant_id?: string;
    trs_app_code?: string;
    trs_product_code?: string;
    trs_created_by?: string;
    // trs_modified_by and trs_modified_date intentionally excluded — set by backend
}

export interface CreateSchJobResponse {
    success: boolean;
    message: string;
    data?: any;          // sch_scheduled_jobEntity on direct create
    recordId?: string;   // CDC approval flow
}

// CREATE SCHEDULED JOB

export const createSchJob = async (
    tenant: string,
    body: CreateSchJobPayload
): Promise<CreateSchJobResponse> => {
    try {
        const res = await AxiosService.post<CreateSchJobResponse>(
            `${tenant}/sJob/post-scheduled-job?tableName=tam_sch_scheduled_job`,
            body,
            authHeader()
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
    tableName = "tam_sch_scheduled_job",
    search = "",
    page = 1,
    limit = 10,
    app,
    product,
}: {
    tenant: string;
    tableName: string,
    search?: string;
    page?: number;
    limit?: number;
    app?: string;
    product?: string;
}) => {
    try {
        const params = new URLSearchParams();
        if (search) params.append("search", search);
        if (page) params.append("page", page.toString());
        if (limit) params.append("limit", limit.toString());
        if (app) params.append("app", app);
        if (product) params.append("product", product);
        if (tableName) params.append("tableName", tableName.toString());

        const res = await AxiosService.get(
            `${tenant}/sJob/get-scheduled-job?${params.toString()}`,
            authHeader(),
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
}: {
    tenant: string;
    body: { scheduledJobId: string | string[]; action: "START" | "STOP" }; // ✅ string
}) => {
    try {
        const res = await AxiosService.post(
            `${tenant}/sJob/jobAction`,
            body,
            authHeader()
        );

        return res.data;
    } catch (error) {
        console.error("jobAction error:", error);
        throw error;
    }
};

//   UPDATE SCHEDULED JOB

export const updateSchJob = async ({
    tenant,
    id,
    username,
    remarks,
    body
}: {
    tenant: string;
    id: bigint;
    username: string;
    remarks: string;
    body: Record<string, any>;
}) => {
    try {
        const payload = {
            ...body,       // ✅ FLATTEN HERE
            username,
            remarks,
        };

        const res = await AxiosService.patch(
            `${tenant}/sJob/scheduled-job/${id}?tableName=tam_sch_scheduled_job`,
            payload,
            authHeader()
        );

        return res.data;
    } catch (error) {
        console.error("updateSchJob error:", error);
        throw error;
    }
};



// STOP ALL RUNNING JOBS
export const stopAllJobs = async (tenant: string) => {
    try {
        const res = await AxiosService.post(
            `${tenant}/sJob/stopAll`,
            {},
            authHeader()
        );
        return res.data;
    } catch (error) {
        console.error("stopAllJobs error:", error);
        throw error;
    }
};


//   DELETE SCHEDULED JOB

export const deleteSchJob = async ({
    tenant,
    id,
}: {
    tenant: string;
    id: number;
}) => {
    try {
        const res = await AxiosService.delete(
            `${tenant}/sJob/scheduled-job/${id}`,
            authHeader()
        );

        return res.data;
    } catch (error) {
        console.error("deleteSchJob error:", error);
        throw error;
    }
};