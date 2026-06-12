"use client";

import TorusTextInput from "@/components/textInput";
import React from "react";
import DynamicFieldsForm from "./DymanicFieldsForm";
import RuleSetupDropDown from "./RuleSetupCodeDropDown";
import { SetupCodeDropDown } from "./SetupCodeDropdown";
import { SchemaItem, SearchableDropdown } from "./SearchableDropdown";
// import { SchemaItem, SearchableDropdown } from "@/components/SearchableDropdown";

interface ProductSetupFormProps {
  form: {
    product: string;
    setup_code: string;
    interface_product: string;
    category: string;
    sub_category: string;
    purpose: string;
    rule_setup: number[];
  };
  activeSetupCode: string;
  dynamicValues: Record<string, string>;
  setDynamicValues: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  onFieldChange: (key: string, value: any) => void;
  isEditMode: boolean;

  setupCodeData: any;
  setActiveSetupCode: React.Dispatch<React.SetStateAction<string>>;
  fetchNextPageSetupCode: () => void;
  hasNextPageSetupCode: boolean;
  isFetchingNextPageSetupCode: boolean;
  isSetupCodeLoading: boolean;

  ruleSetupData: any;
  fetchNextPageRule: () => void;
  hasNextPageRule: boolean;
  isFetchingNextPageRule: boolean;
  isRuleLoading: boolean;
  isSetupCodeError: boolean;
  setupCodeError: any;

  schemaData: SchemaItem[];
  schemaLoading: boolean;
  onSchemaSearchChange: (v: string) => void;
}

export default function ProductSetupForm({
  form,
  activeSetupCode,
  dynamicValues,
  setDynamicValues,
  onFieldChange,
  isEditMode,
  setupCodeData,
  setActiveSetupCode,
  fetchNextPageSetupCode,
  hasNextPageSetupCode,
  isFetchingNextPageSetupCode,
  isSetupCodeLoading,
  ruleSetupData,
  fetchNextPageRule,
  hasNextPageRule,
  isFetchingNextPageRule,
  isRuleLoading,
  isSetupCodeError,
  setupCodeError,
  schemaData,
  schemaLoading,
  onSchemaSearchChange,
}: ProductSetupFormProps) {

  const isFieldsDisabled = !form.rule_setup?.length;
  const isRuleDisabled = isEditMode || isRuleLoading;
  const isSetupCodeDisabled = isEditMode || !form.rule_setup?.length;

  const handleRuleChange = (key: string) => {
    onFieldChange("rule_setup", key ? [Number(key)] : []);
    onFieldChange("setup_code", "");
    setActiveSetupCode("");
  };

  const setupCodeDisplayLabel = form.setup_code || "Select Setup Code";

  return (
    <div className="w-full bg-torus-bg rounded-lg">

      {/* Rule Setup row — locked in edit mode */}
      <div className="grid grid-cols-3 gap-[0.85vw] p-[0.85vw] border-b border-torus-border-line">
        <ModalRow label="Rule Setup">
          {isEditMode ? (
            <TorusTextInput
              value={
                ruleSetupData?.pages
                  ?.flatMap((p: any) => p.data ?? [])
                  ?.find((r: any) => String(r.rule_id) === String(form.rule_setup[0]))
                  ?.rule_name ?? String(form.rule_setup[0] ?? "")
              }
              onChange={() => {}}
              placeholder="Rule Setup"
              wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line opacity-60"
              inputClassName="text-torus-md border-none cursor-not-allowed"
              isDisabled
            />
          ) : (
            <RuleSetupDropDown
              selected={form.rule_setup[0] ? [String(form.rule_setup[0])] : []}
              data={ruleSetupData}
              fetchNextPage={fetchNextPageRule}
              hasNextPage={hasNextPageRule}
              isFetchingNextPage={isFetchingNextPageRule}
              isLoading={isRuleLoading}
              selectionMode="single"
              fontStyle="w-full"
              classNames={{
                buttonClassName: `w-full h-full flex items-center bg-torus-bg-card border border-torus-border-line rounded-md px-1.5 py-2`,
                popoverClassName: "mt-1",
              }}
              isDisabled={isRuleDisabled}
              setSelected={(keys) => {
                const selectedKey = keys[0] as string;
                handleRuleChange(selectedKey);
              }}
            />
          )}
        </ModalRow>
      </div>

      {/* Other fields */}
      <div
        className={`grid grid-cols-3 gap-[0.85vw] mt-[0.85vw] p-[0.85vw]
          ${isFieldsDisabled ? "opacity-50 pointer-events-none select-none" : ""}`}
      >
        {/* Product */}
        <ModalRow label="Product">
          <SearchableDropdown
            value={form.product}
            onChange={(v) => onFieldChange("product", v)}
            schemaData={schemaData}
            isLoading={schemaLoading}
            onSearchChange={onSchemaSearchChange}
          />
          {/* <SearchableDropdown
            fieldKey="trs_product_code"
            value={form.product}
            onChange={(v) => onFieldChange("product", v)}
            schemaData={schemaData}
            isLoading={schemaLoading}
            onSearchChange={onSchemaSearchChange}
          /> */}

        </ModalRow>

        {/* Setup Code — locked in edit mode */}
        <ModalRow label="Setup Code">
          {isEditMode ? (
            <TorusTextInput
              value={setupCodeDisplayLabel}
              onChange={() => {}}
              placeholder="Setup Code"
              wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line opacity-60"
              inputClassName="text-torus-md border-none cursor-not-allowed"
              isDisabled
            />
          ) : (
            <SetupCodeDropDown
              rule_id={form.rule_setup[0]}
              selected={activeSetupCode ? [activeSetupCode] : []}
              data={setupCodeData}
              fetchNextPage={fetchNextPageSetupCode}
              hasNextPage={hasNextPageSetupCode}
              isFetchingNextPage={isFetchingNextPageSetupCode}
              isLoading={isSetupCodeLoading}
              setSelected={(keys) => {
                const selectedKey = keys[0] as string;
                const selectedLabel = setupCodeData?.items?.find(
                  (i: any) => i.key === selectedKey
                )?.label;
                onFieldChange("setup_code", selectedLabel ?? selectedKey);
                setActiveSetupCode(selectedKey);
              }}
              selectionMode="single"
              fontStyle="w-full"
              classNames={{
                buttonClassName: `w-full h-full flex items-center bg-torus-bg-card border border-torus-border-line rounded-md px-1.5 py-2`,
                popoverClassName: "mt-1",
              }}
              isDisabled={isSetupCodeDisabled}
              isError={isSetupCodeError}
              setupCodeError={setupCodeError}
            />
          )}
        </ModalRow>

        {/* Interface Product */}
        <ModalRow label="Interface Product">
          <TorusTextInput
            value={form.interface_product}
            onChange={(v) => onFieldChange("interface_product", v)}
            placeholder="Type here..."
            wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
            inputClassName="text-torus-md border-none"
            isDisabled={isFieldsDisabled}
          />
        </ModalRow>

        {/* Category */}
        <ModalRow label="Category">
          <TorusTextInput
            value={form.category}
            onChange={(v) => onFieldChange("category", v)}
            placeholder="Type here..."
            wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
            inputClassName="text-torus-md border-none"
            isDisabled={isFieldsDisabled}
          />
        </ModalRow>

        {/* Sub Category */}
        <ModalRow label="Sub Category">
          <TorusTextInput
            value={form.sub_category}
            onChange={(v) => onFieldChange("sub_category", v)}
            placeholder="Type here..."
            wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
            inputClassName="text-torus-md border-none"
            isDisabled={isFieldsDisabled}
          />
        </ModalRow>

        {/* Purpose */}
        <ModalRow label="Purpose">
          <TorusTextInput
            value={form.purpose}
            onChange={(v) => onFieldChange("purpose", v)}
            placeholder="Type here..."
            wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
            inputClassName="text-torus-md border-none"
            isDisabled={isFieldsDisabled}
          />
        </ModalRow>
      </div>

      {/* Dynamic fields */}
      {form.setup_code && (
        <div className="px-[0.85vw] pb-[0.85vw]">
          <DynamicFieldsForm
            setupCode={activeSetupCode}
            dynamicValues={dynamicValues}
            setDynamicValues={setDynamicValues}
            isEditMode={isEditMode}
          />
        </div>
      )}
    </div>
  );
}

function ModalRow({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 w-full">
      <div>
        <h1 className="text-torus-md font-medium text-torus-text">{label}</h1>
        {description && (
          <p className="text-torus-sm text-torus-text-opacity-50">{description}</p>
        )}
      </div>
      <div className="w-full">{children}</div>
    </div>
  );
}
