"use client";
import TorusTable, { TableColumn } from "@/components/TorusTable_v2";
import { columns, ProcessLog } from "./ProcessLogsTableColumn";
import { useAppSelectorStore } from "@/lib/store/appSelector";

interface ProcessLogsDataTableProps {
  data?: any;
  isLoading?: boolean;
  logsSortOrder: string;
  onEdit?: (row: ProcessLog) => void;
  onView?: (row: ProcessLog) => void;
  onDelete?: (row: ProcessLog) => void;
}

export default function ProcessLogsDataTable({
  data: tableData = [],
  isLoading = false,
  logsSortOrder,
  onEdit,
  onView,
  onDelete,
}: ProcessLogsDataTableProps) {
  const { selectedApp } = useAppSelectorStore();
  return (
    <div className="table-wrapper w-full">
      <TorusTable
        data={tableData}
        columns={columns as TableColumn<ProcessLog>[]}
        selectionMode="multiple"
        stickyHeader
        striped={false}
        isLoading={isLoading}
        showSkeleton
        tableLayout="fixed"
        horizontalAlign="start"
        className="w-full max-h-[75vh] overflow-y-auto"
        emptyMessage={
          !selectedApp
            ? "Please select an application to view logs"
            : "No process logs found"
        }
        onRowClick={(row) => {
          onView?.(row);
        }}
      />
    </div>
  );
}
