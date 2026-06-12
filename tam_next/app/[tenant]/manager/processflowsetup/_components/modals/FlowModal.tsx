"use client";

import { useState, useEffect } from "react";
import TorusModal from "@/components/modal";
import TorusTextInput from "@/components/textInput";
import {
    usePrcFlowPostMutationQuery,
    usePrcFlowUpdateMutationQuery,
} from "@/lib/query/processFlowSetup/flow.query";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    editData?: any;
}

const FIELDS = [
    { key: "type", label: "Type", required: true },
    { key: "code", label: "Code", required: true },
    { key: "description", label: "Description", required: false },
    { key: "version", label: "Version", required: false },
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
        <div className="flex flex-col gap-1.5">
            <label className="text-[0.75vw] font-medium text-torus-text">
                {label}
                {required && <span className="text-red-500 ml-0.5">*</span>}
            </label>
            {children}
        </div>
    );
}

export default function FlowModal({
    isOpen,
    onClose,
    editData,
}: Props) {
    const [form, setForm] = useState<Record<string, any>>({});
    const [error, setError] = useState("");

    const isEdit = !!editData;

    const { mutate: createMutate, isPending: isCreating } =
        usePrcFlowPostMutationQuery();

    const { mutate: updateMutate, isPending: isUpdating } =
        usePrcFlowUpdateMutationQuery();

    const isPending = isCreating || isUpdating;


    useEffect(() => {
        if (isOpen) {
            setForm(editData ?? {});
            setError("");
        }
    }, [isOpen, editData]);

    const set = (key: string, value: any) =>
        setForm((p) => ({ ...p, [key]: value }));


    const handleConfirm = () => {
        const missing = FIELDS.filter(
            (f) => f.required && !form[f.key]?.toString().trim()
        );

        if (missing.length) {
            setError(`Required: ${missing.map((f) => f.label).join(", ")}`);
            return;
        }

        if (isEdit) {
            const { f_id, id, ...payload } = form;

            updateMutate(
                {
                    f_id: editData.f_id,
                    // recordId: editData.recordId ?? editData.f_id, 
                    remarks: "Updating flow details",
                    payload,
                },
                { onSuccess: onClose }
            );
        }


        else {
            createMutate(
                {
                    type: form.type,
                    code: form.code,
                    description: form.description,
                    version: form.version,
                },
                { onSuccess: onClose }
            );
        }
    };

    return (
        <TorusModal
            isOpen={isOpen}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
            title={isEdit ? "Edit Flow" : "Add Flow"}
            modelClassName="w-[45vw]"
            bodyStyle="py-4"
            confirmButton={
                isPending ? "Saving..." : isEdit ? "Update" : "Save"
            }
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
                </div>
            }
        />
    );
}