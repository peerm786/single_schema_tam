import { PlusIcon } from "@/app/[tenant]/constants/SVGApplications";
import TorusButton from "@/components/button";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import React, { useEffect, useState } from "react";
import MessageSchemaDataTypeModal from "./MessageSchemaDataTypeModal";
import MessageSchemaDataTypeTable from "./MessageSchemaDataTypeTable";
import { Pagination } from "@/components/Pagination";
import {
  useDeleteMessageSchemaDataType,
  useGetAllMessageSchemasDataType,
} from "@/lib/query/message/messageSchema.query";
import { useMessageSetup } from "../messagesMasterContext";

const MessageSchemaDataTypeSetup = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const { selectedAppCode } = useAppSelectorStore();
  const [page, setPage] = useState(1);
  const isAppSelected = !!selectedAppCode;
  const { search, topTab } = useMessageSetup();
  const { data: tableDataResult, isLoading: dataTypeLoading } =
    useGetAllMessageSchemasDataType({
      search,
      page,
      limit: 12,
    });
  const { mutate: deleteSchemaDataType } = useDeleteMessageSchemaDataType();
  const totalPages = tableDataResult?.meta?.totalPages ?? 1;

  useEffect(() => {
    setPage(1);
  }, [search, topTab, selectedAppCode]);

  const handleAdd = () => {
    setSelectedRow(null);
    setIsModalOpen(true);
  };

  const handleEdit = (row: any) => {
    setSelectedRow(row);
    setIsModalOpen(true);
  };

  const handleDelete = (row: any) => {
    deleteSchemaDataType(String(row.tammsdt_id));
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedRow(null);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Sub-header: title + add button */}
      <div
        className="flex items-center justify-between px-3 py-2.5 border-b shrink-0"
        style={{ borderColor: "var(--torus-border-line)" }}
      >
        <h2 className="text-[0.9vw] text-torus-text font-semibold">
          Data Type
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
                Add Data Type
              </span>
            </div>
          }
          onPress={handleAdd}
        />
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <MessageSchemaDataTypeTable
          data={tableDataResult?.data ?? []}
          isLoading={dataTypeLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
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

      <MessageSchemaDataTypeModal
        isOpen={isModalOpen}
        onClose={closeModal}
        editData={selectedRow}
      />
    </div>
  );
};

export default MessageSchemaDataTypeSetup;
