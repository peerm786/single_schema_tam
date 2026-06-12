import { TableColumn } from "@/components/TorusTable_v2";

interface Approval {
  approval_id: string;
  parent_table: string;
  operation_type: string;
  status: string;
  maker_id: string;
  maker_ts: string;
  table_schema: string;
  trs_modified_date:string
}

export const columns: TableColumn<Approval>[] = [
  {
    id: "approval_id",
    label: "Approval ID",
    isRowHeader: true
  },
  {
    id: "parent_table",
    label: "Parent Table",
  },
  {
    id: "operation_type",
    label: "Operation",
  },
  {
    id: "status",
    label: "Status",
    renderCell: (item) => (
      <span
        className={`
      px-2 py-1 rounded-md text-[0.65vw]
      ${item.status === "CREATED"
            ? "bg-yellow-100 text-yellow-700"
            : "bg-green-100 text-green-700"
          }
    `}
      >
        {item.status}
      </span>
    ),
  },
  {
    id: "maker_id",
    label: "Maker",
  },
  {
    id: "maker_ts",
    label: "Created Time",
    renderCell: (item) => {
      const value = item?.maker_ts;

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
];
