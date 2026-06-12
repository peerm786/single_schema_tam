"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Pagination } from "@/components/Pagination";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import {
  useDeleteMessageSchema,
  useGetAllMessageSchemas,
} from "@/lib/query/message/messageSchema.query";
import { useMessageSetup } from "../messagesMasterContext";
import MessageSchemaModal from "./MessageSchemaModal";
import MessageSchemaDataTable from "./MessageSchemaDataTable";
import MessageSchemaDataTypeSetup from "./MessageSchemaDataTypeSetup";
import TorusButton from "@/components/button";
import { PlusIcon } from "@/app/[tenant]/constants/SVGApplications";
import DataSchema from "./DataSchema";
import { useTenant } from "@/app/[tenant]/TenantProvider";
import MessageSchemaRegistry from "./MessageSchemaRegistry";

export default function MessageMaster() {
  const router = useRouter();
  const { search, topTab } = useMessageSetup();
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any | null>(null);

  const { selectedAppCode } = useAppSelectorStore();
  const isAppSelected = !!selectedAppCode;

  useEffect(() => {
    setPage(1);
  }, [search, topTab]);

  const { data: result, isLoading } = useGetAllMessageSchemas({
    search,
    page,
    limit: 12,
  });

  const { mutate: deleteSchema } = useDeleteMessageSchema();
  const tenant = useTenant();
  const tableData = isLoading ? [] : (result?.rows ?? []);
  const totalPages = result?.totalPages ?? 1;

  const handleAdd = () => {
    setSelectedRow(null);
    setIsModalOpen(true);
  };
  const handleEdit = (row: any) => {
    setSelectedRow(row);
    setIsModalOpen(true);
  };
  const handleDelete = (row: any) => {
    deleteSchema(String(row.tamms_id));
  };
  const handleView = (row: any) => {
    router.push(`/${tenant}/manager/messagemaster/${row.tamms_id}`);
  };
  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedRow(null);
  };

  if (topTab === "Message Schema Data Type") {
    return <MessageSchemaDataTypeSetup />;
  }

  if (topTab === "Product Data Schema") {
    return <DataSchema />;
  }

  if (topTab === "Message Schema Registry") {
    return <MessageSchemaRegistry />
  }

  return (
    <div className="h-full flex flex-col">
      {/* Sub-header: title + add button */}
      <div
        className="flex items-center justify-between px-3 py-2.5 border-b shrink-0"
        style={{ borderColor: "var(--torus-border-line)" }}
      >
        <h2 className="text-[0.9vw] text-torus-text font-semibold">
          Message Schema
        </h2>

        <TorusButton
          isDisabled={!isAppSelected}
          fontStyle="text-torus-accent-text-color text-torus-md px-0 py-[0.62vw]"
          buttonClassName={`max-w-[12vw] w-[11vw] h-full px-3 bg-torus-accent-color border border-torus-border-line${!isAppSelected ? " opacity-50 cursor-not-allowed" : ""}`}
          Children={
            <div className="w-full flex justify-center items-center gap-1">
              <PlusIcon fill="var(--torus-accent-text-color)" />
              <span
                className="whitespace-nowrap"
                style={{
                  color: "var(--torus-accent-text-color)",
                  fontSize: "0.75vw",
                }}
              >
                Add Message Schema
              </span>
            </div>
          }
          onPress={handleAdd}
        />
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <MessageSchemaDataTable
          data={tableData}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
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

      <MessageSchemaModal
        isOpen={isModalOpen}
        onClose={closeModal}
        editData={selectedRow}
      />
    </div>
  );
}
