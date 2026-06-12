"use client";

import { useEffect, useState } from "react";
import TorusModal from "@/components/modal";
import TorusTextInput from "@/components/textInput";
import {
  useCreateSchemaConstraint,
  useInfiniteSchemaFieldsForConstraint,
  useUpdateSchemaConstraint,
} from "@/lib/query/message/messageSchemaConstraint.query";
import RuleSetupDropDown from "../../../systemsetup/_components/RuleSetupCodeDropDown";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  editData?: any;
  schemaId?: string;
}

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

export default function SchemaConstraintModal({
  isOpen,
  onClose,
  editData,
  schemaId,
}: Props) {
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const isEdit = !!editData;

  const { mutate: create, isPending: isCreating } = useCreateSchemaConstraint();
  const { mutate: update, isPending: isUpdating } = useUpdateSchemaConstraint();
  const isPending = isCreating || isUpdating;

  const {
    data: fieldsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: fieldsLoading,
  } = useInfiniteSchemaFieldsForConstraint(schemaId);

  useEffect(() => {
    if (isOpen) {
      setForm(
        editData
          ? {
              type: editData.type ?? "",
              value: editData.value ?? "",
              field_id: editData.field_id != null ? String(editData.field_id) : "",
            }
          : {},
      );
      setError("");
    }
  }, [isOpen, editData]);

  const set = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleConfirm = () => {
    const errors: string[] = [];

    if (!form.type?.trim()) errors.push("Type is required");
    if (!form.field_id?.trim()) errors.push("Field ID is required");

    if ((form.type?.trim().length ?? 0) > 255)
      errors.push("Type must be ≤ 255 characters");
    if ((form.value?.trim().length ?? 0) > 128)
      errors.push("Value must be ≤ 128 characters");
    if (form.field_id?.trim() && isNaN(Number(form.field_id)))
      errors.push("Field ID must be a number");

    if (errors.length) {
      setError(errors.join(" · "));
      return;
    }

    const payload: Record<string, any> = {
      type: form.type.trim(),
      field_id: Number(form.field_id),
    };
    if (form.value?.trim()) payload.value = form.value.trim();

    if (isEdit) {
      update(
        { id: String(editData.tammsc_id), data: payload },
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
      title={isEdit ? "Edit Field Constraint" : "Add Field Constraint"}
      modelClassName="w-[50vw]"
      bodyStyle="py-4"
      confirmButton={isPending ? "Saving..." : isEdit ? "Update" : "Save"}
      cancelButton="Cancel"
      confirmButtonStyle="bg-torus-accent-color text-torus-accent-text-color text-torus-md"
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
            {/* Type */}
            <FormRow
              label="Type"
              required
              maxLength={255}
              currentLength={form.type?.length ?? 0}
            >
              <TorusTextInput
                value={form.type ?? ""}
                onChange={(v) => set("type", v)}
                placeholder="Type"
                wrapperClass={`rounded-md bg-torus-bg-card border ${(form.type?.length ?? 0) > 255 ? "border-red-400" : "border-torus-border-line"}`}
                inputClassName="text-torus-md border-none"
              />
            </FormRow>

            {/* Value */}
            <FormRow
              label="Value"
              maxLength={128}
              currentLength={form.value?.length ?? 0}
            >
              <TorusTextInput
                value={form.value ?? ""}
                onChange={(v) => set("value", v)}
                placeholder="Value"
                wrapperClass={`rounded-md bg-torus-bg-card border ${(form.value?.length ?? 0) > 128 ? "border-red-400" : "border-torus-border-line"}`}
                inputClassName="text-torus-md border-none"
              />
            </FormRow>

            {/* Field */}
            <FormRow
              label="Field"
              required
              maxLength={0}
              currentLength={0}
            >
              <RuleSetupDropDown
                selected={form.field_id ? [form.field_id] : []}
                setSelected={(keys:any) => set("field_id", keys[0] ?? "")}
                data={fieldsData}
                fetchNextPage={fetchNextPage}
                hasNextPage={hasNextPage}
                isFetchingNextPage={isFetchingNextPage}
                isLoading={fieldsLoading}
                keyField="tammsf_id"
                labelField="name"
                label="Select Field"
                classNames={{ popoverClassName: "mt-1" }}
              />
            </FormRow>
          </div>
        </div>
      }
    />
  );
}
