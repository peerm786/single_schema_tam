
import { suffixes } from "@/app/[tenant]/manager/releasemanagement/_components/builder/Utils";
import { AxiosService } from "../utils/axiosService";
import { getCookie } from "../utils/cookiemgmt";

export const getAllArtifactWithVersion = async (
  tenant: string,
  selectedAppGroup: string,
  app: string,
  isAllFabrics: boolean,
  fabric?: Set<string>,
  sortOrder?: string,
) => {
  try {
    if (!selectedAppGroup || !tenant || !app) return;
    const response = await AxiosService.post(
      `${tenant}/getAllArtifactWithVersion`,
      {
        tenant,
        appgroup: selectedAppGroup,
        app,
        isAllFabrics: isAllFabrics,
        fabric: fabric
          ? fabric.has("ALL")
            ? undefined
            : fabric.size &&
              Array.from(fabric).flatMap((prefix: any) =>
                suffixes[prefix].map((suffix: any) => `${prefix}-${suffix}`),
              )
          : undefined,
        sortOrder,
      },
      {
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
        },
      },
    );
    if (response.status == 201) {
      return response.data;
    } else {
      return [];
    }
  } catch (error) {
    console.error("Error fetching artifactswithversion:", error);
  }
};

export const getImageIcons = async (tenant: string, headers: Record<string, string>) => {
  try {
    const res = await AxiosService.get(`${tenant}/get-Objects`, {
      headers: {
        ...headers,
        Authorization: `Bearer ${getCookie("token")}`,
      },
    });
    if (res.status === 200) {
      return res.data;
    }
  } catch (error) {
    console.error("Error fetching images:", error);
  }
};

export const getApplicationTenantsInfo = async (tenant: string) => {
  try {
    const res = await AxiosService.get(
      `${tenant}/releaseMmanagement/app-tenant?tenant=${tenant.toUpperCase()}`,
      {
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
        },
      },
    );
    if (res.status === 200) {
      return res.data;
    }
  } catch (error) {
    console.error("Error fetching application tenants details:", error);
  }
};

export const postApplicationTenantsInfo = async (tenant: string, data: any) => {
  try {
    const res = await AxiosService.post(`${tenant}/releaseMmanagement/app-tenant`, data, {
      headers: {
        Authorization: `Bearer ${getCookie("token")}`,
      },
    });
    if (res.status === 201) {
      return res.data;
    }
  } catch (error) {
    console.error("Error posting application tenants details:", error);
  }
};

export const deleteApplicationTenantsInfo = async ({
  tenant,
  id,
}: {
  tenant: string;
  id: any;
}) => {
  try {
    const res = await AxiosService.delete(`${tenant}/releaseMmanagement/app-tenant`, {
      data: { tenant: tenant.toUpperCase(), idList: [id] },
      headers: {
        Authorization: `Bearer ${getCookie("token")}`,
      },
    });

    if (res.status === 200) {
      return res.data;
    }
  } catch (error) {
    console.error("Error deleting application tenants details:", error);
    throw error;
  }
};

export const getSelectedApplicationTenantsInfo = async (
  tenant: string,
  ag: string,
  app: string,
) => {
  try {
    const res = await AxiosService.get(
      `${tenant}/releaseMmanagement/app-tenant-app?tenant=${tenant.toUpperCase()}&ag=${ag}&app=${app}`,
      {
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
        },
      },
    );
    if (res.status === 200) {
      return res.data;
    }
  } catch (error) {
    console.error(
      "Error fetching selected application tenants details:",
      error,
    );
  }
};
