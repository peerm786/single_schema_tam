"use client";

import TorusTable, { TableColumn } from "@/components/TorusTable_v2";
import { columns, SystemLog } from "./SystemLogsTableColumn";
import { useAppSelectorStore } from "@/lib/store/appSelector";

interface SystemLogsDataTableProps {
  data?: SystemLog[];
  isLoading?: boolean;
  logsSortOrder: string;

  onEdit?: (row: SystemLog) => void;
  onView?: (row: SystemLog) => void;
  onDelete?: (row: SystemLog) => void;
}

export default function SystemLogsDataTable({
  data: tableData = [],
  isLoading = false,
  logsSortOrder,
  onEdit,
  onView,
  onDelete,
}: SystemLogsDataTableProps) {
  const { selectedApp } = useAppSelectorStore();
  return (
    <div className="table-wrapper w-full relative">
      <TorusTable
        data={tableData}
        columns={columns as TableColumn<SystemLog>[]}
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
            : "No system logs found"
        }
        onRowClick={(row) => {
          onView?.(row);
        }}
      />
    </div>
  );
}
