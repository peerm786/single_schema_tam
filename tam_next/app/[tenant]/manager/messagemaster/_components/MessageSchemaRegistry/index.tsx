import React, { useEffect, useState } from "react";
import TorusButton from "@/components/button";
import { PlusIcon } from "@/app/[tenant]/constants/SVGApplications";
import { Pagination } from "@/components/Pagination";
import { useMessageSetup } from "../../messagesMasterContext";
import MessageSchemaRegistryTable from "./MessageSchemaRegistryTable";
import {
  useDeleteMessageSchemaRegistry,
  useGetAllMessageSchemaRegistryData,
} from "@/lib/query/message/messageSchemaRegistry.query";
import MessageSchemaRegistryModal from "./MessageSchemaRegistryModal";

const MessageSchemaRegistry = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [page, setPage] = useState(1);
  const { search, topTab } = useMessageSetup();
  const { data: tableDataResult, isLoading: messageSchemaRegistryLoading } =
    useGetAllMessageSchemaRegistryData({
      search,
      page,
      limit: 12,
    });
  const { mutate: deleteMessageSchemaRegistry } =
    useDeleteMessageSchemaRegistry();
  const totalPages = tableDataResult?.totalPages ?? 1;

  useEffect(() => {
    setPage(1);
  }, [search, topTab]);

  const handleAdd = () => {
    setSelectedRow(null);
    setIsModalOpen(true);
  };

  const handleEdit = (row: any) => {
    setSelectedRow(row);
    setIsModalOpen(true);
  };

  const handleDelete = (row: any) => {
    deleteMessageSchemaRegistry(String(row.tammsr_id));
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
          Message Schema Registry
        </h2>
        <TorusButton
          fontStyle="text-torus-accent-text-color text-torus-md px-0 py-[0.62vw]"
          buttonClassName={`w-[14vw] h-full px-3 bg-torus-accent-color border border-torus-border-line disabled:opacity-50`}
          Children={
            <div className="w-full flex justify-center items-center gap-[.5vw]">
              <PlusIcon fill="var(--torus-accent-text-color)" />
              <span
                className="whitespace-nowrap"
                style={{
                  color: "var(--torus-accent-text-color)",
                  fontSize: "0.75vw",
                }}
              >
                Add Message Schema Registry
              </span>
            </div>
          }
          onPress={handleAdd}
        />
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <MessageSchemaRegistryTable
          data={tableDataResult?.data ?? []}
          isLoading={messageSchemaRegistryLoading}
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

      {/* Modal */}
      <MessageSchemaRegistryModal
        isOpen={isModalOpen}
        onClose={closeModal}
        editData={selectedRow}
      />
    </div>
  );
};

export default MessageSchemaRegistry;
