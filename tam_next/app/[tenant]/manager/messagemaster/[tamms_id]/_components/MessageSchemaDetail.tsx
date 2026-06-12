"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Tab, TabList, Tabs } from "react-aria-components";
import { LuArrowLeft } from "react-icons/lu";
import { PlusIcon } from "@/app/[tenant]/constants/SVGApplications";
import TorusButton from "@/components/button";
import { Pagination } from "@/components/Pagination";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import {
  useDeleteSchemaField,
  useGetAllSchemaFields,
} from "@/lib/query/message/messageSchemaField.query";
import {
  useDeleteSchemaConstraint,
  useGetAllSchemaConstraints,
} from "@/lib/query/message/messageSchemaConstraint.query";
import { useMessageSetup } from "../../messagesMasterContext";
import SchemaFieldDataTable from "./SchemaFieldDataTable";
import SchemaConstraintDataTable from "./SchemaConstraintDataTable";
import SchemaFieldModal from "./SchemaFieldModal";
import SchemaConstraintModal from "./SchemaConstraintModal";
import { useTenant } from "@/app/[tenant]/TenantProvider";

type TabKey = "Fields" | "Constraints";
const TABS: TabKey[] = ["Fields", "Constraints"];

interface Props {
  schemaId: string;
}

export default function MessageSchemaDetail({ schemaId }: Props) {
  const router = useRouter();
  const { search } = useMessageSetup();
  const [selectedTab, setSelectedTab] = useState<TabKey>("Fields");
  const [page, setPage] = useState(1);
  const [isTabSwitching, setIsTabSwitching] = useState(false);
  const [isFieldModalOpen, setIsFieldModalOpen] = useState(false);
  const [isConstraintModalOpen, setIsConstraintModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const { selectedAppCode } = useAppSelectorStore();
  const isAppSelected = !!selectedAppCode;
  const tenant = useTenant()

  useEffect(() => {
    setPage(1);
  }, [search, selectedTab]);

  const { data: fieldsResult, isLoading: fieldsLoading } =
    useGetAllSchemaFields({
      schemaId,
      search,
      page,
      limit: 12,
    });

  const { data: constraintsResult, isLoading: constraintsLoading } =
    useGetAllSchemaConstraints({
      schemaId,
      search,
      page,
      limit: 12,
    });

  const { mutate: deleteField } = useDeleteSchemaField();
  const { mutate: deleteConstraint } = useDeleteSchemaConstraint();

  const isLoading =
    selectedTab === "Fields"
      ? fieldsLoading || isTabSwitching
      : selectedTab === "Constraints"
      && constraintsLoading || isTabSwitching

  const tableData =
    selectedTab === "Fields"
      ? isLoading
        ? []
        : (fieldsResult?.rows ?? [])
      : selectedTab === "Constraints"
        && isLoading
        ? []
        : (constraintsResult?.rows ?? [])

  const totalPages =
    selectedTab === "Fields"
      ? (fieldsResult?.totalPages ?? 1)
      : (constraintsResult?.totalPages ?? 1)

  const handleTabChange = (tab: TabKey) => {
    setPage(1);
    setIsTabSwitching(true);
    setSelectedTab(tab);
    setTimeout(() => setIsTabSwitching(false), 300);
  };

  const handleAdd = () => {
    setSelectedRow(null);
    if (selectedTab === "Fields") {
      setIsFieldModalOpen(true);
    } else if (selectedTab === "Constraints") {
      setIsConstraintModalOpen(true);
    }
  };

  const handleEdit = (row: any) => {
    setSelectedRow(row);
    if (selectedTab === "Fields") {
      setIsFieldModalOpen(true);
    } else if (selectedTab === "Constraints") {
      setIsConstraintModalOpen(true);
    }
  };

  const handleDelete = (row: any) => {
    if (selectedTab === "Fields") deleteField(String(row.tammsf_id));
    else if (selectedTab === "Constraints")
      deleteConstraint(String(row.tammsc_id));
  };

  return (
    <div
      className="h-full flex flex-col"
      style={{ backgroundColor: "var(--torus-bg)" }}
    >
      {/* Secondary Header: Back | Fields/Constraints tabs | Add button */}
      <div
        className="flex items-center justify-between px-3 py-2.5 border-b gap-[0.85vw] shrink-0"
        style={{ borderColor: "var(--torus-border-line)" }}
      >
        <div className="flex gap-[0.95vw]">
          {/* Back button */}
          <Button
            onPress={() => router.push(`/${tenant}/manager/messagemaster`)}
            className="flex items-center justify-center w-[2vw] h-[2vw] rounded-full border border-torus-border-line bg-torus-bg-card hover:bg-torus-bg transition-colors shrink-0"
          >
            <LuArrowLeft
              style={{ color: "var(--torus-text)", fontSize: "1vw" }}
            />
          </Button>

          {/* Fields / Constraints tabs — centered */}
          <div className="flex-1 flex justify-center">
            <Tabs
              selectedKey={selectedTab}
              onSelectionChange={(key) => handleTabChange(key as TabKey)}
            >
              <TabList
                className="flex p-[0.1vw] gap-[0.58vw] items-center border text-nowrap rounded-full"
                style={{
                  backgroundColor: "var(--torus-bg-card)",
                  borderColor: "var(--torus-border)",
                  color: "var(--torus-text)",
                }}
              >
                {TABS.map((tab) => (
                  <Tab
                    id={tab}
                    key={tab}
                    className="outline-none cursor-pointer rounded-full font-semibold transition-colors"
                    style={{
                      padding: "0.35vw 0.75vw",
                      fontSize: "0.75vw",
                      backgroundColor:
                        tab === selectedTab ? "var(--torus-bg)" : "transparent",
                      color:
                        tab === selectedTab
                          ? "var(--torus-text)"
                          : "var(--torus-text-opacity-50)",
                      border:
                        tab === selectedTab
                          ? "1px solid var(--torus-border)"
                          : "1px solid transparent",
                    }}
                  >
                    {tab}
                  </Tab>
                ))}
              </TabList>
            </Tabs>
          </div>
        </div>

        {/* Add button */}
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
                {selectedTab === "Fields"
                  ? "Add Field"
                  : selectedTab === "Constraints"
                    ? "Add Constraint"
                    : "Field Mapping"}
              </span>
            </div>
          }
          onPress={handleAdd}
        />
      </div>

      {/* Table */}
      <div
        className={`flex-1 overflow-auto transition-opacity duration-300 ${isTabSwitching ? "opacity-0" : "opacity-100"}`}
      >
        {selectedTab === "Fields" ? (
          <SchemaFieldDataTable
            data={tableData}
            isLoading={isLoading}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ) : selectedTab === "Constraints" && (
          <SchemaConstraintDataTable
            data={tableData}
            isLoading={isLoading}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </div>

      {/* Pagination */}
      <div className="flex justify-center py-3 shrink-0">
        <Pagination
          currentPage={page}
          setCurrentPage={setPage}
          totalPages={totalPages}
        />
      </div>

      <SchemaFieldModal
        isOpen={isFieldModalOpen}
        onClose={() => {
          setIsFieldModalOpen(false);
          setSelectedRow(null);
        }}
        editData={selectedTab === "Fields" ? selectedRow : undefined}
        schemaId={schemaId}
      />
      <SchemaConstraintModal
        isOpen={isConstraintModalOpen}
        onClose={() => {
          setIsConstraintModalOpen(false);
          setSelectedRow(null);
        }}
        editData={selectedTab === "Constraints" ? selectedRow : undefined}
        schemaId={schemaId}
      />
    </div>
  );
}
