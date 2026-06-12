import { PlusIcon } from "@/app/[tenant]/constants/SVGApplications";
import TorusButton from "@/components/button";
import { useEffect, useState } from "react";
import { Pagination } from "@/components/Pagination";
import { useMessageSetup } from "../../messagesMasterContext";
import { useProductSelectorStore } from "@/lib/store/product";
import DataSchemaDataTable from "./DataSchemaDataTable";
import { useDeleteDataSchemaDataType, useGetAllDataSchemas } from "@/lib/query/message/dataSchema.query";
import DataSchemaModal from "./DataSchemaModal";

const DataSchema = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState<any | null>(null);
    const { selectedProduct } = useProductSelectorStore()
    const [page, setPage] = useState(1);
    const isProductSelected = !!selectedProduct?.psCode;
    const { search, topTab } = useMessageSetup();
    const { data: tableDataResult, isLoading: dataSchemaLoading } =
        useGetAllDataSchemas({
            search,
            page,
            limit: 12,
        });
    const { mutate: deleteDataSchema } = useDeleteDataSchemaDataType();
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
        deleteDataSchema(String(row.tampds_id));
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
                    Data Schema
                </h2>
                <TorusButton
                    isDisabled={!isProductSelected}
                    fontStyle="text-torus-accent-text-color text-torus-md px-0 py-[0.62vw]"
                    buttonClassName={`max-w-[12vw] w-[11vw] h-full px-3 bg-torus-accent-color border border-torus-border-line disabled:opacity-50`}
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
                                Add Product Data Schema
                            </span>
                        </div>
                    }
                    onPress={handleAdd}
                />
            </div>

            {/* Table */}
            <div className="flex-1 overflow-auto">
                <DataSchemaDataTable
                    data={tableDataResult?.data ?? []}
                    isLoading={dataSchemaLoading}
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
            <DataSchemaModal
                isOpen={isModalOpen}
                onClose={closeModal}
                editData={selectedRow}
            />

        </div>
    );
};

export default DataSchema;
