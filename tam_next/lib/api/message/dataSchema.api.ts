import { AxiosService } from "@/lib/utils/axiosService"

export const getAllDataSchema = async ({
    tenant,
    token,
    limit,
    page,
    search,
    app,
    product
}: {
    tenant: string
    token: string,
    page?: number,
    limit?: number,
    search?: string,
    app?: string,
    product?: string
}) => {
    const res = await AxiosService.get(`${tenant}/tam-product-data-schema`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            },
            params: {
                page: page ?? 1,
                limit: limit ?? 10,
                search: search ?? "",
                app: app ?? "",
                product: product ?? ""
            },
            validateStatus: () => true
        }
    )

    if (res.status === 200) {
        return res.data
    } else {
        return {
            "data": [],
            "count": 0,
            "totalPages": 1,
            "page": 1,
            "limit": 10
        }
    }
}

export const createDataSchema = async ({
    tenant,
    token,
    payload,
}: {
    tenant: string;
    token: string;
    payload: Record<string, any>;
}) => {
    try {
        const res = await AxiosService.post(
            `${tenant}/tam-product-data-schema`,
            payload, {
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });
        if (res.status == 201) {
            return res.data
        }

    } catch (error) {
        throw error
    }

};

export const updateDataSchema = async ({
    tenant,
    token,
    id,
    payload,
}: {
    tenant: string;
    token: string;
    id: string | number;
    payload: Record<string, any>;
}) => {
    try {
        const res = await AxiosService.patch(
            `${tenant}/tam-product-data-schema/${id}`,
            payload, {
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });
        if (res.status == 200) {
            return res.data
        }

    } catch (error) {
        throw error
    }
};

export const deleteDataSchema = async ({
    tenant,
    token,
    id,
}: {
    tenant: string
    token: string;
    id: string;
}) => {
    try {
        const res = await AxiosService.delete(`${tenant}/tam-product-data-schema/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return res.data;
    } catch (error) {
        throw error

    }

};