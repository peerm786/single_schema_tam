import { TableColumn } from "@/components/TorusTable_v2";

interface JobTemplate {
  schjt_id: number;
  name: string;
  description: string;
  job_type: string;
  is_active: boolean;
  trs_created_by: string | null;
  trs_created_date: any;
  trs_modified_by: string | null;
}

export const TemplateJobColumns: TableColumn<JobTemplate>[] = [
  {
    id: "schjt_id",
    label: "Template ID",
    isRowHeader: true,
  },
  {
    id: "name",
    label: "Template Name",
  },
  {
    id: "job_type",
    label: "Job Type",
  },
  {
    id: "is_active",
    label: "Status",
    renderCell: (item) => (
      <span
        className={`px-2 py-1 rounded-md text-[0.65vw] ${
          item.is_active
            ? "bg-green-100 text-green-700"
            : "bg-red-100 text-red-600"
        }`}
      >
        {item.is_active ? "ACTIVE" : "INACTIVE"}
      </span>
    ),
  },
  {
    id: "trs_created_by",
    label: "Created By",
  },
  {
    id: "trs_created_date",
    label: "Created Date",
    renderCell: (item) => {
      const value = item?.trs_created_date;

      if (!value || typeof value !== "string") return "-";

      const date = new Date(value);
      if (isNaN(date.getTime())) return "-";

      return new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
    },
  },
  {
    id: "trs_modified_by",
    label: "Modified By",
  },
];