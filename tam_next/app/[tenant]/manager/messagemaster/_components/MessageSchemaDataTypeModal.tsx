"use client";

import { useEffect, useState } from "react";
import TorusModal from "@/components/modal";
import TorusTextInput from "@/components/textInput";
import TorusDropDown from "@/components/dropdown";
import {
  useCreateMessageSchemaDataType,
  useUpdateMessageSchemaDataType,
} from "@/lib/query/message/messageSchema.query";
import { IoIosArrowDown } from "react-icons/io";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  editData?: any;
}

const FIELDS: {
  key: string;
  label: string;
  required?: boolean;
  isNumberOnlyField?: boolean;
}[] = [
    { key: "name", label: "Name" },
    { key: "base_type", label: "Base Type" },
    { key: "pattern", label: "Pattern" },
    { key: "min_length", label: "Min Length", isNumberOnlyField: true },
    { key: "max_length", label: "Max Length", isNumberOnlyField: true },
    { key: "is_system", label: "Is System" },
  ];

const BASE_TYPE_OPTIONS = [
  { key: "string", label: "string" },
  { key: "number", label: "number" },
  { key: "date", label: "date" },
  { key: "datetime", label: "datetime" },
  { key: "enum", label: "enum" },
];

const IS_SYSTEM_OPTIONS = [
  { key: "true", label: "true" },
  { key: "false", label: "false" },
];

function FormRow({
  label,
  required,
  currentLength,
  children,
}: {
  label: string;
  required?: boolean;
  currentLength: number;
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

export default function MessageSchemaDataTypeModal({
  isOpen,
  onClose,
  editData,
}: Props) {
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const isEdit = !!editData;

  const { mutate: create, isPending: isCreating } = useCreateMessageSchemaDataType();
  const { mutate: update, isPending: isUpdating } = useUpdateMessageSchemaDataType();
  const isPending = isCreating || isUpdating;

  useEffect(() => {
    if (isOpen) {
      setForm(
        editData
          ? {
            name: editData.name ?? "",
            base_type: editData.base_type ?? "",
            pattern: editData.pattern ?? "",
            min_length: editData.min_length ?? "",
            max_length: editData.max_length ?? "",
            is_system: editData.is_system === true ? "true" : "false",
          }
          : {},
      );
      setError("");
    }
  }, [isOpen, editData]);

  const set = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleDropdownChange = (key: string, values: React.Key[]) => {
    set(key, values[0] as string);
  };

  const handleConfirm = () => {
    const payload = {
      name: form.name,
      base_type: form.base_type,
      pattern: form.pattern,
      min_length: parseInt(form.min_length),
      max_length: parseInt(form.max_length),
      is_system: form.is_system === "true",
    };

    if (isEdit) {
      update(
        { id: String(editData.tammsdt_id), data: payload },
        { onSuccess: onClose },
      );
    } else {
      create(payload, { onSuccess: onClose });
    }
  };

  return (
    <TorusModal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={isEdit ? "Edit Data Type" : "Add Data Type"}
      modelClassName="w-[50vw]"
      bodyStyle="py-4"
      confirmButton={isPending ? "Saving..." : isEdit ? "Update" : "Save"}
      cancelButton="Cancel"
      confirmButtonStyle="bg-torus-accent-color text-torus-accent-text-color"
      cancelButtonStyle="bg-torus-bg-card text-torus-text "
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
            {FIELDS.map(({ key, label, required, isNumberOnlyField }) => {

              const current = form[key]?.length ?? 0;

              return (
                <FormRow
                  key={key}
                  label={label}
                  required={required}
                  currentLength={current}
                >
                  {key === "base_type" ? (
                    <TorusDropDown
                      items={BASE_TYPE_OPTIONS}
                      selected={form[key] ? [form[key]] : []}
                      setSelected={(val) => handleDropdownChange(key, val)}
                      selectionMode="single"
                      fontStyle="w-full text-torus-md flex justify-between px-1.5 gap-1 items-center whitespace-nowrap font-medium text-torus-text"
                      title={
                        <>
                          {form[key] || "Select Base Type"}
                          <IoIosArrowDown
                            size={18}
                            className="text-torus-text-opacity-50"
                          />
                        </>
                      }
                      classNames={{
                        buttonClassName: `
                                                          w-full
                                                          flex items-center
                                                          justify-start
                                                          bg-torus-bg-card 
                                                          border 
                                                          border-torus-border-line 
                                                          rounded-md 
                                                          px-1.5 py-[.4vw]
                                                        `,
                        popoverClassName: "mt-1",
                      }}
                    />
                  ) : key === "is_system" ? (
                    <TorusDropDown
                      items={IS_SYSTEM_OPTIONS}
                      selectionMode="single"
                      selected={form[key] ? [form[key]] : []}
                      setSelected={(val) => handleDropdownChange(key, val)}
                      title={
                        <>
                          {form[key] || "Select Is System"}
                          <IoIosArrowDown
                            size={18}
                            className="text-torus-text-opacity-50"
                          />
                        </>
                      }
                      fontStyle="w-full text-torus-md flex justify-between px-1.5 gap-1 items-center whitespace-nowrap font-medium text-torus-text"
                      classNames={{
                        buttonClassName: `
                                      w-full
                                      flex items-center
                                      justify-start
                                      bg-torus-bg-card 
                                      border 
                                      border-torus-border-line 
                                      rounded-md 
                                      px-1.5 py-[0.4vw]
                                    `,
                        popoverClassName: "mt-1",
                      }}
                    />
                  ) : (
                    <TorusTextInput
                      value={form[key] ?? ""}
                      onChange={(v) => set(key, v)}
                      placeholder={label}
                      wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
                      inputClassName="text-torus-md border-none"
                      isNumberOnlyField={isNumberOnlyField}
                    />
                  )}
                </FormRow>
              );
            })}
          </div>
        </div>
      }
    />
  );
}
