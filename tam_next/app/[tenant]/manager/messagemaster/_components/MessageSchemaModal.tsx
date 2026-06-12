"use client";

import { useEffect, useState } from "react";
import TorusModal from "@/components/modal";
import TorusTextInput from "@/components/textInput";
import {
  useCreateMessageSchema,
  useUpdateMessageSchema,
} from "@/lib/query/message/messageSchema.query";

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
    { key: "short_name", label: "Action Short Name", required: true, maxLength: 16 },
    { key: "schema_type", label: "Schema Type", required: true, maxLength: 255 },
    { key: "full_name", label: "Full Name", required: true, maxLength: 128 },
    { key: "xml_root_tag", label: "XML Root Tag", maxLength: 64 },
    { key: "iso_version", label: "ISO Version", maxLength: 16 },
    { key: "description", label: "Description", maxLength: 128 },
  ];

function FormRow({
  label,
  required,
  maxLength,
  currentLength,
  children,
}: {
  label: string;
  required?: boolean;
  maxLength: number;
  currentLength: number;
  children: React.ReactNode;
}) {
  const over = currentLength > maxLength;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label className="text-[0.75vw] font-medium text-torus-text">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
        {/* <span
          className="text-[0.65vw]"
          style={{ color: over ? "var(--torus-error, #ef4444)" : "var(--torus-text-opacity-50)" }}
        >
          {currentLength}/{maxLength}
        </span> */}
      </div>
      {children}
    </div>
  );
}

export default function MessageSchemaModal({ isOpen, onClose, editData }: Props) {
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const isEdit = !!editData;

  const { mutate: create, isPending: isCreating } = useCreateMessageSchema();
  const { mutate: update, isPending: isUpdating } = useUpdateMessageSchema();
  const isPending = isCreating || isUpdating;

  useEffect(() => {
    if (isOpen) {
      setForm(
        editData
          ? {
            short_name: editData.short_name ?? "",
            schema_type: editData.schema_type ?? "",
            full_name: editData.full_name ?? "",
            xml_root_tag: editData.xml_root_tag ?? "",
            iso_version: editData.iso_version ?? "",
            description: editData.description ?? "",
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

    const tooLong = FIELDS.filter(
      (f) => (form[f.key]?.trim().length ?? 0) > f.maxLength,
    );
    if (tooLong.length) {
      setError(
        tooLong
          .map((f) => `${f.label} must be ≤ ${f.maxLength} characters`)
          .join(" · "),
      );
      return;
    }

    const payload: Record<string, any> = {};
    FIELDS.forEach(({ key }) => {
      if (form[key]?.trim()) payload[key] = form[key].trim();
    });

    if (isEdit) {
      update({ id: String(editData.tamms_id), data: payload }, { onSuccess: onClose });
    } else {
      create(payload, { onSuccess: onClose });
    }
  };

  return (
    <TorusModal
      isOpen={isOpen}
      onOpenChange={(open) => { if (!open) onClose(); }}
      title={isEdit ? "Edit Message Schema" : "Add Message Schema"}
      modelClassName="w-[50vw]"
      bodyStyle="py-4"
      confirmButton={isPending ? "Saving..." : isEdit ? "Update" : "Save"}
      cancelButton="Cancel"
      confirmButtonStyle="bg-torus-accent-color text-torus-accent-text-color"
      cancelButtonStyle="bg-torus-bg-card text-torus-text text-torus-md"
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
              return (
                <FormRow
                  key={key}
                  label={label}
                  required={required}
                  maxLength={maxLength}
                  currentLength={current}
                >
                  <TorusTextInput
                    value={form[key] ?? ""}
                    onChange={(v) => set(key, v)}
                    placeholder={label}
                    wrapperClass={`rounded-md bg-torus-bg-card border ${current > maxLength ? "border-red-400" : "border-torus-border-line"}`}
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
