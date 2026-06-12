"use client";

import { useEffect, useState } from "react";
import { Pagination } from "@/components/Pagination";
import MessageSchemaTable from "./MessageSchemaTable";
import { useMessageSetup } from "../../messagemaster/messagesMasterContext";
import SchemaMapper from "./xmlConnectionLink";
import { useGetAllMessageSchemas } from "@/lib/query/message/messageSchema.query";

export default function MessageSetup() {
  const { search, topTab } = useMessageSetup();
  const [page, setPage] = useState(1);
  const [selectedSchemaData, setSelectedSchemaData] = useState<any | null>(
    null,
  );

  const handleView = (row: any) => {
    setSelectedSchemaData(row);
  };

  useEffect(() => {
    setPage(1);
  }, [search, topTab]);

  const { data: result, isLoading } = useGetAllMessageSchemas({
    search,
    page,
    limit: 12,
  });

  const tableData = isLoading ? [] : (result?.rows ?? []);
  const totalPages = result?.totalPages ?? 1;

  return (
    <div className="h-full flex flex-col">
      {/* Sub-header: title + add button */}
      {selectedSchemaData ? (
        <>
          <SchemaMapper
            selectedSchemaData={selectedSchemaData}
            setSelectedSchemaData={setSelectedSchemaData}
          />
        </>
      ) : (
        <>
          <div
            className="flex items-center justify-between px-3 py-2.5 border-b shrink-0"
            style={{ borderColor: "var(--torus-border-line)" }}
          >
            <h2 className="text-[0.9vw] text-torus-text font-semibold">
              Message Setup
            </h2>
          </div>

          {/* Table */}
          <div className="flex-1 overflow-auto">
            <MessageSchemaTable
              data={tableData}
              isLoading={isLoading}
              onView={handleView}
            />
          </div>

          {/* Pagination */}
          <div className="flex justify-center py-3 shrink-0">
            <Pagination
              currentPage={page}
              setCurrentPage={setPage}
              totalPages={totalPages}
            />
          </div>
        </>
      )}
    </div>
  );
}
