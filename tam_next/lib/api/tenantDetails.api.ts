import { AxiosService } from "../utils/axiosService";

export const getTenantDetails = async ({
    tenant,
    token,
}: {
    tenant: string
    token: string;
}) => {
    try {
        const res = await AxiosService.get(
            `${tenant}/getTenantInfo?tenant=${tenant.toUpperCase()}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            },
        );

        return res.data;
    } catch (error) {
        console.error("getTenantDetails error:", error);
        throw error;
    }
};