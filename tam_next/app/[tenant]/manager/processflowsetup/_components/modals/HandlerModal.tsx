"use client";

import { useState, useEffect } from "react";
import TorusModal from "@/components/modal";
import TorusTextInput from "@/components/textInput";
import { useHlrPostMutationQuery, useHlrUpdateMutationQuery } from "@/lib/query/processFlowSetup/handler.query";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    editData?: any;
}

const FIELDS = [
    { key: "type", label: "Type", required: true },
    { key: "code", label: "Code", required: true },
    { key: "queue_name", label: "Queue Name", required: false },
];

function FormRow({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
    return (
        <div className="flex flex-col gap-1.5">
            <label className="text-[0.75vw] font-medium text-torus-text">
                {label}{required && <span className="text-red-500 ml-0.5">*</span>}
            </label>
            {children}
        </div>
    );
}

export default function HandlerModal({ isOpen, onClose, editData }: Props) {
    const [form, setForm] = useState<Record<string, any>>({});
    const [error, setError] = useState("");
    const isEdit = !!editData;

    const { mutate: createMutate, isPending: isCreating } = useHlrPostMutationQuery();
    const { mutate: updateMutate, isPending: isUpdating } = useHlrUpdateMutationQuery();
    const isPending = isCreating || isUpdating;

    useEffect(() => {
        if (isOpen) {
            setForm(editData ?? {});
            setError("");
        }
    }, [isOpen, editData]);

    const set = (key: string, value: any) => setForm((p) => ({ ...p, [key]: value }));

    const handleConfirm = () => {
        const missing = FIELDS.filter((f) => f.required && !form[f.key]?.toString().trim());
        if (missing.length) {
            setError(`Required: ${missing.map((f) => f.label).join(", ")}`);
            return;
        }
        let payload: any = { ...form };
        if (typeof form.param === "string") {
            try { payload.param = JSON.parse(form.param); } catch { /* keep as string */ }
        }
        if (isEdit) {
            const { h_id, id, ...rest } = payload;
            updateMutate({ id: editData.h_id, payload: rest }, { onSuccess: onClose });
        } else {
            createMutate(payload, { onSuccess: onClose });
        }
    };

    return (
        <TorusModal
            isOpen={isOpen}
            onOpenChange={(open) => { if (!open) onClose(); }}
            title={isEdit ? "Edit Handler" : "Add Handler"}
            modelClassName="w-[45vw]"
            bodyStyle="py-4"
            confirmButton={isPending ? "Saving..." : isEdit ? "Update" : "Save"}
            cancelButton="Cancel"
            confirmButtonStyle="bg-torus-accent-color text-torus-accent-text-color"
            cancelButtonStyle="bg-torus-bg-card text-torus-text"
            onConfirm={handleConfirm}
            onCancel={onClose}
            conformBtnProps={{ isDisabled: isPending }}
            body={
                <div className="flex flex-col gap-4 px-1">
                    {error && (
                        <p className="text-[0.7vw] text-red-500 bg-red-50 border border-red-200 rounded-md px-3 py-1.5">
                            {error}
                        </p>
                    )}
                    <div className="grid grid-cols-2 gap-[0.85vw]">
                        {FIELDS.map(({ key, label, required }) => (
                            <FormRow key={key} label={label} required={required}>
                                <TorusTextInput
                                    value={form[key] ?? ""}
                                    onChange={(v) => set(key, v)}
                                    placeholder={label}
                                    wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
                                    inputClassName="text-torus-md border-none"
                                />
                            </FormRow>
                        ))}
                    </div>
                    <FormRow label="Param (JSON)">
                        <textarea
                            value={typeof form.param === "object" ? JSON.stringify(form.param, null, 2) : (form.param ?? "")}
                            onChange={(e) => set("param", e.target.value)}
                            rows={4}
                            placeholder='{"key": "value"}'
                            className="w-full rounded-md border border-torus-border-line bg-torus-bg-card px-3 py-2 text-[0.75vw] text-torus-text outline-none focus:ring-1 ring-torus-accent-color resize-none"
                        />
                    </FormRow>
                </div>
            }
        />
    );
}
