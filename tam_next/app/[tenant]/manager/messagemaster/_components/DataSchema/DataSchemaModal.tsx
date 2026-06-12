"use client";

import { useEffect, useState } from "react";
import TorusModal from "@/components/modal";
import TorusTextInput from "@/components/textInput";
import { useCreateDataSchema, useUpdateDataSchema } from "@/lib/query/message/dataSchema.query";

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
        { key: "schema_code", label: "Schema Code", required: true, maxLength: 32 },
        { key: "schema_name", label: "Schema Name", required: true, maxLength: 64 },
        { key: "schema_condition", label: "Schema Condition", required: true, maxLength: 256 },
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

export default function DataSchemaModal({ isOpen, onClose, editData }: Props) {
    const [form, setForm] = useState<Record<string, string>>({});
    const [error, setError] = useState("");
    const isEdit = !!editData;

    const { mutate: create, isPending: isCreating } = useCreateDataSchema();
    const { mutate: update, isPending: isUpdating } = useUpdateDataSchema();
    const isPending = isCreating || isUpdating;

    useEffect(() => {
        if (isOpen) {
            setForm(
                editData
                    ? {
                        tampds_id: editData.tampds_id ?? "",
                        schema_code: editData.schema_code ?? "",
                        schema_name: editData.schema_name ?? "",
                        schema_json: editData.schema_json ?? "",
                        schema_condition: editData.schema_condition ?? "",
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
        if (typeof form.schema_json === "string") {
            try { payload.schema_json = JSON.parse(form.schema_json); } catch { /* keep as string */ }
        }

        if (isEdit) {
            update({ id: String(editData.tampds_id), data: payload }, { onSuccess: onClose });
        } else {
            create(payload, { onSuccess: onClose });
        }
    };

    return (
        <TorusModal
            isOpen={isOpen}
            onOpenChange={(open) => { if (!open) onClose(); }}
            title={isEdit ? "Edit Product Data Schema" : "Add Product Data Schema"}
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
                            return (
                                <FormRow
                                    key={key}
                                    label={label}
                                    required={required}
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
                    <FormRow label="Schema JSON">
                        <textarea
                            value={typeof form.schema_json === "object" ? JSON.stringify(form.schema_json, null, 2) : (form.schema_json ?? "")}
                            onChange={(e) => set("schema_json", e.target.value)}
                            rows={6}
                            placeholder='{"key": "value"}'
                            className="w-full rounded-md border border-torus-border-line bg-torus-bg-card px-3 py-2 text-[0.75vw] text-torus-text outline-none focus:ring-1 ring-torus-accent-color resize-none"
                        />
                    </FormRow>
                </div>
            }
        />
    );
}
