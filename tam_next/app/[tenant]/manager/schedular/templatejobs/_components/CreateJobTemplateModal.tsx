"use client";

import { Information_icon } from "@/app/[tenant]/constants/SVGApplications";
import TorusCheckBox from "@/components/checkbox";
import TorusModal from "@/components/modal";
import TorusTextInput from "@/components/textInput";
import { useEffect, useState } from "react";
import { Key } from "@react-types/shared";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import { JobTemplateForm } from "@/lib/types/schedulerTypes";
import TorusDropDown from "@/components/dropdown";
import { IoIosArrowDown } from "react-icons/io";
import { Toast } from "@/components/Toast";

export default function CreateJobTemplateModal({
    isOpen,
    onOpenChange,
    onSubmit,
    mode = "create",
    initialData,
    isPending
}: {
    isOpen: boolean;
    onOpenChange: (val: boolean) => void;
    onSubmit: (data: JobTemplateForm) => void;
    mode?: "create" | "edit";
    initialData?: JobTemplateForm | null;
    isPending?:boolean
}) {

    const token = getCookie("token");
    const user = token ? decodeToken(token) : null;
    const loginId = user?.loginId ?? "";
    const JOB_TYPE_OPTIONS = [
        { key: "HTTP", label: "HTTP" },
        { key: "GRPC", label: "GRPC" },
        { key: "EVENT", label: "EVENT" },
    ];

    const defaultForm: JobTemplateForm = {
        name: "",
        description: "",
        job_type: "",
        is_active: true,
        trs_created_by: loginId,
    };

    const [form, setForm] = useState<JobTemplateForm>(defaultForm);

    useEffect(() => {
        if (mode === "edit" && initialData) {
            setForm(initialData);
        } else {
            setForm(defaultForm);
        }
    }, [initialData, mode]);

    const updateField = <K extends keyof JobTemplateForm>(
        key: K,
        value: JobTemplateForm[K]
    ) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const handleSubmit = () => {
        if (!form.name.trim())
            return Toast("warning", "Name is required");

        if (!form.job_type.trim())
            return Toast("warning", "Job Type is required");

        onSubmit(form);

        onOpenChange(false);
        setForm(defaultForm);
    };



    return (
        <TorusModal
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            title="Create Job Template"
            description={
                <div className="flex w-full items-center gap-2 text-torus-text text-torus-md">
                    <Information_icon className="w-4 h-4 text-torus-accent-color" />
                    <span> Fill details to create a new job template</span>
                </div>
            }

            modelClassName="w-full max-w-[40vw]"
            bodyStyle="flex flex-col gap-4 p-4"
            body={
                <>
                    {/* NAME */}
                    <ModalRow label="Name">
                        <TorusTextInput
                            value={form.name}
                            onChange={(val) => updateField("name", val)}
                            placeholder="Enter template name"
                            isClearable
                            wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
                            inputClassName="text-torus-md border-none"
                        />
                    </ModalRow>

                    {/* DESCRIPTION */}
                    <ModalRow label="Description">
                        <TorusTextInput
                            value={form.description}
                            onChange={(val) => updateField("description", val)}
                            placeholder="Enter description"
                            isClearable
                            wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
                            inputClassName="text-torus-md border-none"
                        />
                    </ModalRow>

                    {/* JOB TYPE */}
                    <ModalRow label="Job Type">
                        <TorusDropDown
                            items={JOB_TYPE_OPTIONS}
                            selected={[form.job_type]}
                            setSelected={(keys: Key[]) => {
                                const stringKeys = keys.map((key) => String(key));
                                updateField("job_type", stringKeys[0]);
                            }}
                            selectionMode="single"
                            fontStyle="w-full text-torus-md flex justify-between px-1.5 gap-1 items-center whitespace-nowrap font-medium text-torus-text"
                            title={
                                <>
                                    <span className="text-torus-md text-torus-text">
                                        {
                                            JOB_TYPE_OPTIONS.find(
                                                (item) => item.key === form.job_type
                                            )?.label || "Select Job Type"
                                        }
                                    </span>
                                    <IoIosArrowDown
                                        size={18}
                                        className="text-torus-text-opacity-50"
                                    />
                                </>
                            }
                            classNames={{
                                buttonClassName: `
                    w-full flex items-center justify-start 
                    bg-torus-bg-card border border-torus-border-line 
                    rounded-md px-1.5 py-2 text-torus-md text-torus-text
                `,
                                popoverClassName: "mt-1 bg-torus-bg",
                            }}
                        />
                    </ModalRow>

                    {/* CREATED BY */}
                    <ModalRow label="Created By">
                        <TorusTextInput
                            value={form.trs_created_by}
                            onChange={(val) => updateField("trs_created_by", val)}
                            placeholder="Enter user"
                            wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
                            inputClassName="text-torus-md border-none"
                            isDisabled={Boolean(loginId)}
                        />
                    </ModalRow>

                    {/* ACTIVE */}
                    <ModalRow label="Status">
                        <TorusCheckBox
                            type="single"
                            label="Active"
                            value={form.is_active}
                            className="text-[0.65vw] text-torus-text"
                            onChange={(val) => updateField("is_active", val)}
                        />
                    </ModalRow>
                </>
            }
            cancelButton="Cancel"
            confirmButton="Create"
            confirmButtonStyle="bg-torus-accent-color text-white"
            cancelButtonStyle="bg-torus-bg-card text-torus-text"
            descriptionStyle="bg-torus-accent-color/40 py-[0.55vw] text-torus-accent-text-color"
            onConfirm={handleSubmit}
            onCancel={() => onOpenChange(false)}
        />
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