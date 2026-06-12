"use client";

import { useEffect, useState } from "react";
import TorusModal from "@/components/modal";
import TorusTextInput from "@/components/textInput";
import {
  useCreateMessageSchemaRegistry,
  useUpdateMessageSchemaRegistry,
} from "@/lib/query/message/messageSchemaRegistry.query";
import { useProductSelectorStore } from "@/lib/store/product";
import { Toast } from "@/components/Toast";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  editData?: any;
}

const FIELDS: {
  key: string;
  label: string;
  required?: boolean;
  maxLength: number;
}[] = [
  { key: "short_name", label: "Short Name", required: true, maxLength: 32 },
  { key: "full_name", label: "Full Name", required: true, maxLength: 64 },
  {
    key: "schema_definition",
    label: "Schema Definition",
    required: true,
    maxLength: Infinity,
  },
];

function FormRow({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <label className="text-[0.75vw] font-medium text-torus-text">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      </div>
      {children}
    </div>
  );
}

export default function MessageSchemaRegistryModal({
  isOpen,
  onClose,
  editData,
}: Props) {
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const isEdit = !!editData;
  const [schemaFile, setSchemaFile] = useState<File | null>(null);

  const { mutate: create, isPending: isCreating } =
    useCreateMessageSchemaRegistry();
  const { mutate: update, isPending: isUpdating } =
    useUpdateMessageSchemaRegistry();
  const isPending = isCreating || isUpdating;
  const { selectedProductCode } = useProductSelectorStore();

  useEffect(() => {
    if (isOpen) {
      setForm(
        editData
          ? {
              short_name: editData.short_name ?? "",
              full_name: editData.full_name ?? "",
              schema_definition: editData.schema_definition ?? "",
              trs_created_date: editData.trs_created_date ?? "",
              trs_modified_date: editData.trs_modified_date ?? "",
            }
          : {},
      );
      setError("");
    }
  }, [isOpen, editData]);

  const set = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleConfirm = () => {
    const missing = FIELDS.filter((f) => f.required && !form[f.key]?.trim());

    if (missing.length) {
      setError(`Required: ${missing.map((f) => f.label).join(", ")}`);
      return;
    }

    const formData = new FormData();

    formData.append("short_name", form.short_name);
    formData.append("full_name", form.full_name);

    if (schemaFile) {
      formData.append("schema_definition", schemaFile);
    }

    if (isEdit) {
      update(
        {
          id: String(editData.tammsr_id),
          data: formData,
        },
        { onSuccess: onClose },
      );
    } else {
      if (!selectedProductCode) {
        Toast("warning", "please select product code");
        return;
      }
      create(formData, {
        onSuccess: onClose,
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const isXsd =
      file.name.toLowerCase().endsWith(".xsd") ||
      file.type === "application/xml" ||
      file.type === "text/xml";

    if (!isXsd) {
      setError("Only .xsd files are allowed");
      return;
    }
    setSchemaFile(file);
    set("schema_definition", file.name);
  };

  return (
    <TorusModal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={
        isEdit ? "Edit Message Schema Registry" : "Add Message Schema Registry"
      }
      modelClassName="w-[50vw]"
      bodyStyle="py-4"
      confirmButton={isPending ? "Saving..." : isEdit ? "Update" : "Save"}
      cancelButton="Cancel"
      confirmButtonStyle="bg-torus-accent-color text-torus-accent-text-color"
      cancelButtonStyle="bg-torus-bg-card text-torus-text"
      onConfirm={handleConfirm}
      onCancel={onClose}
      conformBtnProps={{ isDisabled: isPending }}
      cancelButtonProps={{ isDisabled: isPending }}
      body={
        <div className="flex flex-col gap-4 px-1">
          {error && (
            <p className="text-[0.7vw] text-red-500 bg-red-50 border border-red-200 rounded-md px-3 py-1.5">
              {error}
            </p>
          )}
          <div className="grid grid-cols-2 gap-[0.85vw]">
            {FIELDS.map(({ key, label, required, maxLength }) => {
              const current = form[key]?.length ?? 0;

              if (key === "schema_definition") {
                return (
                  <FormRow key={key} label={label} required={required}>
                    <div
                      className={`flex items-center justify-between w-full h-[4vh] px-[0.8vw]
                    rounded-md bg-torus-bg-card border
                    ${
                      error.includes("xsd")
                        ? "border-red-400"
                        : "border-torus-border-line"
                    }`}
                    >
                      <span className="text-[0.7vw] text-torus-text truncate">
                        {schemaFile?.name ?? "Upload XSD File"}
                      </span>

                      <label
                        htmlFor="xsd-upload"
                        className="cursor-pointer px-[0.8vw] py-[0.3vh]
                        rounded-md bg-torus-accent-color
                        text-torus-accent-text-color text-[0.7vw]"
                      >
                        Browse
                      </label>

                      <input
                        id="xsd-upload"
                        type="file"
                        accept=".xsd"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </div>
                  </FormRow>
                );
              }

              return (
                <FormRow key={key} label={label} required={required}>
                  <TorusTextInput
                    value={form[key] ?? ""}
                    onChange={(v) => set(key, v)}
                    placeholder={label}
                    wrapperClass={`rounded-md bg-torus-bg-card border ${
                      current > maxLength
                        ? "border-red-400"
                        : "border-torus-border-line"
                    }`}
                    inputClassName="text-torus-md border-none"
                  />
                </FormRow>
              );
            })}
          </div>
        </div>
      }
    />
  );
}
