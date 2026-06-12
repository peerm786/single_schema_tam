"use client";

import TorusTable, { TableColumn } from "@/components/TorusTable_v2";
import { messageSchemaColumns } from "../../messagemaster/_components/MessageSchemaTableColumn";

interface MessageSchemaTableProps {
  data?: any[];
  isLoading?: boolean;
  onView?: (row: any) => void;
}

export default function MessageSchemaTable({
  data: tableData = [],
  isLoading = false,
  onView,
}: MessageSchemaTableProps) {
  return (
    <div className="table-wrapper w-full">
      <TorusTable
        data={tableData}
        columns={messageSchemaColumns as TableColumn<any>[]}
        selectionMode="multiple"
        stickyHeader
        striped={false}
        isLoading={isLoading}
        showSkeleton
        tableLayout="fixed"
        horizontalAlign="start"
        className="w-full max-h-[75vh] overflow-y-auto"
        emptyMessage="No message schema records found"
        onRowClick={(row) => {
          onView?.(row);
        }}
      />
    </div>
  );
}
