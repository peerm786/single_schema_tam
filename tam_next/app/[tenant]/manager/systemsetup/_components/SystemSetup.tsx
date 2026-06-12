"use client";

import { PlusIcon, SearchEndIcon } from "@/app/[tenant]/constants/SVGApplications";
import TorusButton from "@/components/button";
import TorusModal from "@/components/modal";
import {
  useCreateSystemSetup,
  useDeleteSystemSetup,
  useGetAllProductDataList,
  useGetAllSystemSetup,
  useRuleSetupInfinite,
  useSetupCodeInfinite,
  useUpdateSystemSetup,
} from "@/lib/query/systemsetup.query";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import { useEffect, useState } from "react";
import { Input, SearchField } from "react-aria-components";
import { IoSearchOutline } from "react-icons/io5";
import ProductSetupForm from "./ProductSetupForm";
import SystemSetupDatatable from "./SystemsetupDataTable";
import React from "react";
import { useManager } from "../../managerContext";
import TorusDropDown from "@/components/dropdown";
import { Pagination } from "@/components/Pagination";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";
import { SchemaItem } from "./SearchableDropdown";
// import { SchemaItem } from "@/components/SearchableDropdown";

const EMPTY_FORM = {
  rule_setup: [] as number[],
  product: "",
  setup_code: "",
  interface_product: "",
  category: "",
  sub_category: "",
  purpose: "",
};

interface Props {
  isOpen: boolean;
  onClose: () => void;
  editData?: any;
}

export interface SystemSetupScreenContextType {
  currentPage: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  totalPages: number;
  setTotalPages: React.Dispatch<React.SetStateAction<number>>;
}

export const SystemSetupScreenContext =
  React.createContext<SystemSetupScreenContextType | null>(null);

export const useDebounce = (value: string, delay: number = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
};

export default function SystemSetup({ isOpen, onClose, editData }: Props) {
  const token = getCookie("token");
  const { loginId } = decodeToken(token) ?? {};
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [dynamicValues, setDynamicValues] = useState<Record<string, string>>({});
  const [activeSetupCode, setActiveSetupCode] = useState("");
  const [isEditMode, setIsEditMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const app = selectedAppCode ?? "";
  const isAppSelected = !!app;
  const [schemaSearch, setSchemaSearch] = useState("");
  // const { data: schemaResponse, isLoading: schemaLoading } =
  //   useGetAllProductDataList(schemaSearch);

  // const { data: schemaResponse, isLoading: schemaLoading } =
  // useGetAllProductDataList(schemaSearch);

  // const schemaData: SchemaItem[] = schemaResponse ?? [];

  const debouncedSchemaSearch = useDebounce(schemaSearch, 500);

  const { data: schemaData = [], isLoading: schemaLoading } = useGetAllProductDataList(
      selectedProductCode ?? "", // ag_code
      selectedAppCode ?? "",     // app_code
      isModalOpen,               // enabled
      debouncedSchemaSearch      // search
  );

  useEffect(() => {
    if (isOpen) {
      setForm(editData ?? {});
      setSchemaSearch("");
    }
  }, [isOpen, editData]);

  const search = useDebounce(searchTerm, 500);
  const { setSelectedType, selectedType } = useManager();

  const ruleId = form.rule_setup?.[0] ? String(form.rule_setup[0]) : undefined;

  const { mutate: createSetup, isPending: isCreating } = useCreateSystemSetup({ token }, "tam_system_setup");
  const { mutate: updateSetup, isPending: isUpdating } = useUpdateSystemSetup({ token });
  const { mutate: deleteSetup } = useDeleteSystemSetup({ token });
  const { data: tableResult, isLoading } = useGetAllSystemSetup(
    { token, enabled: true },
    "tam_system_setup",
    search,
    currentPage,
    12,
    selectedAppCode ?? undefined,
    selectedProductCode ?? undefined
  );
  const tableData = tableResult?.rows ?? [];
  const {
    data: setupCodeData,
    fetchNextPage: fetchNextPageSetupCode,
    hasNextPage: hasNextPageSetupCode,
    isFetchingNextPage: isFetchingNextPageSetupCode,
    isLoading: isSetupCodeLoading,
    isError: isSetupCodeError,
    error: setupCodeError,
  } = useSetupCodeInfinite(ruleId);
  const {
    data: ruleSetupData,
    fetchNextPage: fetchNextPageRule,
    hasNextPage: hasNextPageRule,
    isFetchingNextPage: isFetchingNextPageRule,
    isLoading: isRuleLoading,
  } = useRuleSetupInfinite();

  useEffect(() => {
    if (tableResult?.totalPages) setTotalPages(tableResult.totalPages);
  }, [tableResult?.totalPages]);

  useEffect(() => {
    if (!isEditMode) return;
    if (!setupCodeData?.items?.length || !form.setup_code) return;
    const matched = setupCodeData.items.find(
      (item: any) => String(item.label) === String(form.setup_code)
    );
    if (matched?.key) {
      setActiveSetupCode((prev) =>
        prev !== String(matched.key) ? String(matched.key) : prev
      );
    }
  }, [setupCodeData?.items, form.setup_code, isEditMode]);

  const isPending = isCreating || isUpdating;

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedRow(null);
    setForm({ ...EMPTY_FORM });
    setDynamicValues({});
    setActiveSetupCode("");
    setIsEditMode(false);
  };

  const handleAdd = () => {
    setSelectedRow(null);
    setForm({ ...EMPTY_FORM });
    setDynamicValues({});
    setActiveSetupCode("");
    setIsEditMode(false);
    setIsModalOpen(true);
  };

  const handleEdit = (row: any) => {
    const freshRow = tableData.find((r: any) => r.id === row.id) ?? row;
    setSelectedRow(freshRow);
    setIsEditMode(true);

    setForm({
      rule_setup: [Number(freshRow?.id)],
      product: freshRow?.product ?? "",
      setup_code: freshRow?.setup_code ?? "",
      interface_product: freshRow?.interface_product ?? "",
      category: freshRow?.category ?? "",
      sub_category: freshRow?.sub_category ?? "",
      purpose: freshRow?.purpose ?? "",
    });

    setDynamicValues(
      freshRow?.setup_value?.[0]
        ? Object.fromEntries(
            Object.entries(freshRow.setup_value[0]).map(([k, v]) => [
              k,
              String(v ?? ""),
            ])
          )
        : {}
    );

    setActiveSetupCode("");
    setIsModalOpen(true);
  };

  const handleConfirm = () => {
    const setupValue = Object.keys(dynamicValues).length > 0 ? [dynamicValues] : [];

    if (selectedRow) {
      updateSetup(
        {
          id: selectedRow.id,
          username: loginId ?? "",
          remarks: "Updating system setup",
          data: {
            product: form.product,
            setup_code: form.setup_code,
            interface_product: form.interface_product,
            category: form.category,
            sub_category: form.sub_category,
            purpose: form.purpose,
            setup_value: setupValue,
          },
        },
        { onSuccess: closeModal }
      );
    } else {
      createSetup(
        {
          product: form.product,
          setup_code: form.setup_code,
          interface_product: form.interface_product,
          category: form.category,
          sub_category: form.sub_category,
          purpose: form.purpose,
          setup_value: setupValue,
        },
        { onSuccess: closeModal }
      );
    }
  };

  const handleDelete = (row: any) => {
    deleteSetup(row?.id);
  };

  return (
    <SystemSetupScreenContext.Provider
      value={{ currentPage, setCurrentPage, totalPages, setTotalPages }}
    >
      <div className="h-full flex flex-col overflow-hidden">

        {/* HEADER */}
        <div className="flex justify-between items-center px-3 py-2.5">
          <div className="w-full flex justify-between">
            <h1 className="text-[1vw] text-torus-text font-bold">System Setup</h1>
            <div className="flex justify-end items-center gap-[0.85vw]">
              <SearchField className="flex items-center gap-2 bg-torus-bg-card border border-torus-border-line rounded-md px-4 py-[0.62vw] w-[20vw] cursor-pointer">
                <IoSearchOutline className="text-torus-text-opacity-50 shrink-0 size-[0.9vw]" />
                <Input
                  placeholder="Search"
                  className="bg-transparent outline-none w-full text-torus-text text-torus-md placeholder:text-torus-text-opacity-50"
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <SearchEndIcon
                  width="0.95vw"
                  height="0.95vw"
                  fill="var(--torus-text-opacity-50)"
                />
              </SearchField>

              <div className="flex items-center gap-3">
                <TorusDropDown
                  selected={selectedType}
                  setSelected={(keys) => setSelectedType(keys)}
                  selectionMode="single"
                />
              </div>

              <TorusButton
                isDisabled={!isAppSelected}
                fontStyle="text-torus-accent-text-color text-torus-md px-0 py-[0.62vw]"
                buttonClassName={`max-w-[10vw] w-[9vw] h-full px-3 bg-torus-accent-color border border-torus-border-line
                  ${!isAppSelected ? "opacity-50 cursor-not-allowed" : ""}
                `}
                Children={
                  <div className="w-full flex items-center gap-2">
                    <PlusIcon width="1vw" height="1vw" fill="var(--torus-accent-text-color)" />
                    <span className="flex whitespace-nowrap text-torus-text-md items-center text-torus-accent-text-color">
                      Add System Setup
                    </span>
                  </div>
                }
                onPress={handleAdd}
              />
            </div>
          </div>
        </div>

        {/* TABLE */}
        <div className="flex-1 overflow-hidden">
          <SystemSetupDatatable
            data={tableData}
            isLoading={isLoading}
            onEdit={handleEdit}
            onView={(row) => console.log("View:", row)}
            onDelete={handleDelete}
          />
        </div>

        <div className="flex justify-center py-3 text-torus">
          <Pagination
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            totalPages={totalPages}
          />
        </div>

        {/* MODAL */}
        <TorusModal
          isOpen={isModalOpen}
          onOpenChange={(open) => { if (!open) closeModal(); }}
          title={selectedRow ? "Edit System Setup" : "Add System Setup"}
          modelClassName="w-[70vw]"
          bodyStyle="py-3"
          confirmButton={isPending ? "Saving..." : selectedRow ? "Update" : "Save"}
          confirmButtonStyle="bg-torus-accent-color text-torus-accent-text-color"
          cancelButtonStyle="bg-torus-bg-card text-torus-text text-torus-md"
          cancelButton="Cancel"
          onConfirm={handleConfirm}
          onCancel={closeModal}
          conformBtnProps={{ isDisabled: isPending }}
          cancelButtonProps={{ isDisabled: isPending }}
          body={
            <ProductSetupForm
              form={form}
              activeSetupCode={activeSetupCode}
              dynamicValues={dynamicValues}
              setDynamicValues={setDynamicValues}
              isEditMode={isEditMode}
              onFieldChange={(key, value) =>
                setForm((prev) => ({ ...prev, [key]: value }))
              }
              setupCodeData={setupCodeData}
              setActiveSetupCode={setActiveSetupCode}
              fetchNextPageSetupCode={fetchNextPageSetupCode}
              hasNextPageSetupCode={hasNextPageSetupCode ?? false}
              isFetchingNextPageSetupCode={isFetchingNextPageSetupCode}
              isSetupCodeLoading={isSetupCodeLoading}
              ruleSetupData={ruleSetupData}
              fetchNextPageRule={fetchNextPageRule}
              hasNextPageRule={hasNextPageRule ?? false}
              isFetchingNextPageRule={isFetchingNextPageRule}
              isRuleLoading={isRuleLoading}
              isSetupCodeError={isSetupCodeError}
              setupCodeError={setupCodeError}
              schemaData={schemaData}
              schemaLoading={schemaLoading}
              onSchemaSearchChange={setSchemaSearch}
            />
          }
        />
      </div>
    </SystemSetupScreenContext.Provider>
  );
}
