"use client";

import { useState } from "react";
import { Input, SearchField } from "react-aria-components";
import { IoSearchOutline } from "react-icons/io5";
import { Pagination } from "@/components/Pagination";
import TorusModal from "@/components/modal";
import { SearchEndIcon } from "@/app/[tenant]/constants/SVGApplications";
import RuleSetupForm from "./RuleSetupForm";
import {
  useDeleteRuleSetup,
  useRuleSetups,
  useUpdateRuleSetup,
} from "@/lib/query/rulesetup.query";
import RuleSetupDatatable from "./RuleSetupDataTable";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";

const EMPTY_FORM = {
  rule_name: "",
  rule_version: "",
  rule_type: "",
  rule_key: "",
  rule_json: {},
};

export default function RuleSetup() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10; // rows per page
  const { selectedAppCode } = useAppSelectorStore();
  const app = selectedAppCode ?? "";
  const isAppSelected = !!app;
  const { selectedProductCode } = useProductSelectorStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [readOnly, setReadOnly] = useState(false);

  const { data: tableData = [], isLoading } = useRuleSetups({
    search: searchTerm,
    page: currentPage,
    limit: pageSize,
    enabled: true,
    appCode: selectedAppCode ?? undefined,
    product: selectedProductCode ?? undefined,
  });
  const totalPages = Math.ceil(tableData.length / pageSize);
  const { mutate: updateRule, isPending: isUpdating } = useUpdateRuleSetup();

  const { mutate: deleteRule } = useDeleteRuleSetup();

  const isPending = isUpdating;

  // MODAL HANDLING
  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedRow(null);
    setForm({ ...EMPTY_FORM });
    setReadOnly(false);
  };

  const handleEdit = (row: any) => {
    setSelectedRow(row);
    setForm({
      rule_name: row.rule_name ?? "",
      rule_version: row.rule_version ?? "",
      rule_type: row.rule_type ?? "",
      rule_key: row.rule_key ?? "",
      rule_json: row.rule_json ?? {},
    });
    setIsModalOpen(true);
    setReadOnly(false);
  };

  const handleView = (row: any) => {
    setSelectedRow(row);
    setForm({
      rule_name: row.rule_name ?? "",
      rule_version: row.rule_version ?? "",
      rule_type: row.rule_type ?? "",
      rule_key: row.rule_key ?? "",
      rule_json: row.rule_json ?? {},
    });
    setIsModalOpen(true);
    setReadOnly(true);
  };

  const handleConfirm = () => {
    if (!selectedRow) return;
    updateRule(
      { id: selectedRow.rule_id, data: form, remarks: "Updating rule setup" },
      { onSuccess: closeModal },
    );
  };

  const handleDelete = (row: any) => {
    deleteRule(row.rule_id);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/*  HEADER  */}
      <div className="flex justify-between items-center px-3 py-2.5">
        <div className="w-full flex justify-between">
          <h1 className="text-[1vw] text-torus-text font-bold">Rule Setup</h1>

          <div className="flex justify-end items-center gap-[0.85vw]">
            {/* SEARCH */}
            <SearchField className="flex items-center gap-2 bg-torus-bg-card border border-torus-border-line rounded-md px-4 py-[0.62vw] w-[20vw]">
              <IoSearchOutline className="text-torus-text-opacity-50 size-[0.9vw]" />
              <Input
                placeholder="Search"
                className="bg-transparent outline-none w-full text-torus-text text-torus-md"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {/* <SearchEndIcon
                width="0.95vw"
                height="0.95vw"
                fill="var(--torus-text-opacity-50)"
              /> */}
            </SearchField>
          </div>
        </div>
      </div>

      {/*  TABLE  */}
      <div className="flex-1 overflow-hidden">
        <RuleSetupDatatable
          data={!isAppSelected ? [] : tableData}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onView={handleView}
        />
      </div>

      <div className="flex justify-center py-3">
        <Pagination
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalPages={totalPages}
        />
      </div>

      {/*  MODAL  */}
      <TorusModal
        isOpen={isModalOpen}
        onOpenChange={(open) => !open && closeModal()}
        title={selectedRow ? "Edit Rule" : "Add Rule"}
        modelClassName="max-w-[85vw] h-[95vh]"
        confirmButton={
          isPending ? "Saving..." : selectedRow ? "Update" : "Save"
        }
        confirmButtonStyle="bg-torus-accent-color text-torus-accent-text-color"
        cancelButton="Cancel"
        onConfirm={handleConfirm}
        onCancel={closeModal}
        conformBtnProps={{ isDisabled: isPending }}
        cancelButtonProps={{ isDisabled: isPending }}
        body={
          <div className="h-full overflow-scroll">
            <RuleSetupForm
              form={form}
              onFieldChange={(key, value) =>
                setForm((prev) => ({ ...prev, [key]: value }))
              }
              readOnly={readOnly}
            />
          </div>
        }
      />
    </div>
  );
}
