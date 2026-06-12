import { AxiosService } from "@/lib/utils/axiosService";
import { getCookie } from "../utils/cookiemgmt";

const authHeader = () => ({
    headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getCookie("token")}`,
    },
});


export const getAllRuleSetupApi = async ({
    search,
    page = 1,
    limit = 10,
    appCode,
    product,
    tenant
}: {
    search?: string;
    page?: number;
    limit?: number;
    tenant: string;
    category?: string;
    appCode?: string;
    product?: string;
}) => {
    try {
        const params = new URLSearchParams();
        if (search) params.append("search", search);
        if (page) params.append("page", String(page));
        if (limit) params.append("limit", String(limit));
        if (appCode) params.append("app", appCode);
        if (product) params.append("product", product);

        const res = await AxiosService.get(
            `${tenant}/rule-setup/getall?${params.toString()}&tableName=tam_rule_setup`,
            authHeader()
        );

        return res.data;
    } catch (error) {
        console.error("getAllRuleSetupApi error:", error);
        throw error;
    }
};


export const getRuleSetupByIdApi = async (
    tenant: string,
    id: number,
    tableName: string = "tam_rule_setup"
) => {
    const res = await AxiosService.get(
        `${tenant}/rule-setup/${id}?tableName=${tableName}`,
        authHeader()
    );

    return res.data;
};



export const createRuleSetupApi = async ({
    tenant,
    rule_name,
    rule_version,
    rule_type,
    rule_key,
    data,
}: {
    tenant: string;
    rule_name: string;
    rule_version: string;
    rule_type: string;
    rule_key: string;
    data: Record<string, any>;
}) => {
    try {
        const res = await AxiosService.post(
            `${tenant}/rule-setup/createrule?tableName=tam_rule_setup`,
            {
                rule_name,
                rule_version,
                rule_type,
                rule_key,
                data,
            },
            authHeader()
        );

        return res.data;
    } catch (error) {
        console.error("createRuleSetupApi error:", error);
        throw error;
    }
};


export const updateRuleSetupApi = async ({
    tenant,
    id,
    username,
    remarks,
    data,
}: {
    tenant: string;
    id: number;
    username: string;
    remarks: string;
    data: {
        rule_name: string;
        rule_version: string;
        rule_type: string;
        rule_key: string;
        rule_json: Record<string, any>;
    };
}) => {
    try {
        const res = await AxiosService.put(
            `${tenant}/rule-setup/${id}?tableName=tam_rule_setup`,
            {
                username,
                remarks,
                data,
            },
            authHeader()
        );

        return res.data;
    } catch (error) {
        console.error("updateRuleSetupApi error:", error);
        throw error;
    }
};


export const deleteRuleSetupApi = async (tenant: string, id: number) => {
    try {
        const res = await AxiosService.delete(
            `${tenant}/rule-setup/${id}`,
            authHeader()
        );

        return res.data;
    } catch (error) {
        console.error("deleteRuleSetupApi error:", error);
        throw error;
    }
};