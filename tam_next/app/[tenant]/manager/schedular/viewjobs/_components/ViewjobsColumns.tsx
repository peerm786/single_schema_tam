import { TableColumn } from "@/components/TorusTable_v2";
import { JobLog } from "@/lib/types/viewjobs.types"; 

export const ViewJobColumns: TableColumn<JobLog>[] = [
  {
    id: "schjl_id",
    label: "Log ID",
    isRowHeader: true,
  }, 
  {
    id: "name",
    label: "Job Name",
    isRowHeader: true,
    renderCell: (item) => (item as any)?.job_name ?? "—",
  },
  {
    id: "status",
    label: "Status",
    renderCell: (item) => {
      const status = item?.status;

      const textColor =
        status === "ACTIVE"
          ? "text-green-600"
          : status === "FAILED"
          ? "text-red-500"
          : "text-gray-500";

      const dotColor =
        status === "ACTIVE"
          ? "bg-green-600"
          : status === "FAILED"
          ? "bg-red-500"
          : "bg-gray-400";

      return (
        <div className="flex items-center gap-1">
          <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
          <span className={`text-[0.7vw] font-medium ${textColor}`}>
            {status ?? "-"}
          </span>
        </div>
      );
    },
  },
  {
    id: "last_run_at",
    label: "Last Run",
    renderCell: (item) => {
      if (!item.last_run_at) return "-";

      const date = new Date(item.last_run_at);
      if (isNaN(date.getTime())) return "-";

      return new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
    },
  },
  {
    id: "thread_status",
    label: "Thread Status",
    renderCell: (item) =>
      item.sch_job_thread_log?.[0]?.status ?? "-",
  },
  {
    id: "attempt_number",
    label: "Attempt",
    renderCell: (item) =>
      item.sch_job_thread_log?.[0]?.attempt_number ?? "-",
  },
  {
    id: "started_at",
    label: "Started At",
    renderCell: (item) => {
      const val = item.sch_job_thread_log?.[0]?.started_at;

      if (!val || typeof val !== "string") return "-";

      const date = new Date(val);
      if (isNaN(date.getTime())) return "-";

      return new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
    },
  },
  {
    id: "completed_at",
    label: "Completed At",
    renderCell: (item) => {
      const val = item.sch_job_thread_log?.[0]?.completed_at;

      if (!val) return "-";

      const date = new Date(val);
      if (isNaN(date.getTime())) return "-";

      return new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
    },
  },
  {
    id: "duration_ms",
    label: "Duration (ms)",
    renderCell: (item) =>
      item.sch_job_thread_log?.[0]?.duration_ms ?? "-",
  },
];