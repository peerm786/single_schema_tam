import { TableColumn } from "@/components/TorusTable_v2";

interface Deployment {
    deploy_id: number;
    client_code: string;
    ag_code: string;
    app_code: string;
    tenant_code: string;
    build_version: string;
    log_type: string;
    comments: string;
    trs_status: string;
    app_info?: {
        name?: string;
        lastBuildOn?: string;
    };
    trs_modified_date:string
}

export const columns: TableColumn<Deployment>[] = [
    {
        id: "deploy_id",
        label: "Deploy ID",
        isRowHeader: true,
    },
    {
        id: "ag_code",
        label: "App Group",
    },
    {
        id: "app_code",
        label: "App Code",
    },
    {
        id: "tenant_code",
        label: "Tenant",
    },
    {
        id: "build_version",
        label: "Build Version",
    },
    {
        id: "log_type",
        label: "Log Type",
    },
    {
        id: "app_name",
        label: "Application",
        renderCell: (item) => item?.app_info?.name ?? "-",
    },
    {
        id: "lastBuildOn",
        label: "Last Build",
        renderCell: (item) => {
            const value = item?.app_info?.lastBuildOn;

            if (!value) return "-";

            const date = new Date(value);
            if (isNaN(date.getTime())) return "-";

            return new Intl.DateTimeFormat("en-GB", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
            }).format(date);
        },
    },
    {
    id: "trs_modified_date",
    label: "Updated Time",
    renderCell: (item) => {
      const value = item?.trs_modified_date;

      if (
        !value ||
        typeof value !== "string" ||
        value.trim() === ""
      ) {
        return "-";
      }

      const date = new Date(value);

      if (isNaN(date.getTime())) {
        return "-";
      }

      return new Intl.DateTimeFormat("en-GB", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(date);
    },
  }
    // {
    //     id: "trs_status",
    //     label: "Status",
    //     renderCell: (item) => (
    //         <span
    //             className={`px-2 py-1 rounded-md text-[0.65vw]
    //     ${item.trs_status === "ACTIVE"
    //                     ? "bg-green-100 text-green-700"
    //                     : "bg-gray-100 text-gray-600"
    //                 }`}
    //         >
    //             {item.trs_status || "N/A"}
    //         </span>
    //     ),
    // },
];
