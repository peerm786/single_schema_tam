"use client";

import TorusModal from "@/components/modal";
import TorusTextInput from "@/components/textInput";
import TorusDropDown from "@/components/dropdown";
import SwitchComponent from "@/components/switch";
import { useEffect, useState } from "react";
import { Button, FileTrigger } from "react-aria-components";
import { IoIosArrowDown } from "react-icons/io";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import { CameraIcon } from "@/app/[tenant]/constants/SVGApplications";
import { useAppearanceStore } from "@/lib/store/appearance";
import { ImageOrFallback } from "@/components/imageFallBack";
import { UseUserProfiles } from "@/lib/query/user-management.query";
import { AxiosService } from "@/lib/utils/axiosService";
import { Toast } from "@/components/Toast";
import { useAppSelectorStore } from "@/lib/store/appSelector";

interface UserForm {
    firstName: string;
    lastName: string;
    loginId: string;
    email: string;
    domain: string;
    accessProfile: string[];
    accessExpires: string;
    isAppAdmin: boolean;
    profile?: string;
    status: string;
    mobile?: string;
    dateAdded?: string;
    userCode?: string;
    password: string;
}

const DEFAULT_FORM: UserForm = {
    firstName: "",
    lastName: "",
    loginId: "",
    domain: "@torus.tech",
    email: "",
    mobile: "",
    status: "active",
    password: "Welcome@100",
    accessProfile: [],
    accessExpires: "",
    isAppAdmin: false,
    profile: "",
    dateAdded: new Date().toISOString(),
    userCode: "",
};

function ModalRow({
    label,
    description,
    children,
}: {
    label: string;
    description: string;
    children: React.ReactNode;
}) {
    return (
        <div className="flex gap-6 items-start">
            <div className="w-[20vw] flex-shrink-0">
                <h1 className="text-[0.85vw] font-semibold text-torus-text">
                    {label}
                </h1>
                <p className="text-torus-md text-torus-text-opacity-50">
                    {description}
                </p>
            </div>
            <div className="flex-1">{children}</div>
        </div>
    );
}

export default function UserManagementModal({
    isOpen,
    onOpenChange,
    isEdit = false,
    selectedUser,
    handleSubmit,
    tenant
}: {
    isOpen: boolean;
    onOpenChange: (val: boolean) => void;
    isEdit?: boolean;
    selectedUser?: any;
    handleSubmit: (data: any) => void;
    tenant: string
}) {
    const token = getCookie("token");
    const { selectedCategory, selectedApp } = useAppSelectorStore();
    const { fontSize, theme, accentColor } = useAppearanceStore();
    const { data: userProfiles, isLoading } = UseUserProfiles(token, tenant, selectedCategory as any, selectedApp?.code);

    const [form, setForm] = useState<UserForm>(DEFAULT_FORM);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isImgRendering, setIsImgRendering] = useState(false);

    const update = (key: keyof UserForm, value: any) =>
        setForm((prev) => ({ ...prev, [key]: value }));

    useEffect(() => {
        if (!isOpen) {
            setForm(DEFAULT_FORM);
            setSelectedFile(null);
            return;
        }

        if (!isEdit || !selectedUser) {
            setForm(DEFAULT_FORM);
            setSelectedFile(null);
            return;
        }

        setForm({
            ...DEFAULT_FORM,
            ...selectedUser,
            email: selectedUser?.email?.split("@")[0] ?? "",
            domain: selectedUser?.email?.split("@")[1]
                ? `@${selectedUser.email.split("@")[1]}`
                : "@torus.tech",
            appRole: selectedUser.appRole ?? [],
            accessProfile: selectedUser.accessProfile ?? [],
        });
    }, [isOpen, isEdit, selectedUser]);

    const handleConfirm = () => {
        handleSubmit(form);
    };

    const handleFileSelect = (files: FileList, type: string) => {
        if (files.length > 0 && type === "profile") {
            setSelectedFile(files[0]);
            setIsImgRendering(false);
        }
    };

    const handleAdd = async () => {
        if (!selectedFile) return;

        try {
            const formData = new FormData();
            formData.append("file", selectedFile);
            formData.append("bucketFolderName", "torus");
            formData.append(
                "folderPath",
                `9.1/${tenant}/resources/images`
            );

            const res = await AxiosService.post(`${tenant}/upload`, formData, {
                headers: {
                    Authorization: `Bearer ${getCookie("tp_tk")}`,
                },
            });

            if (res.status === 201) {
                setForm(prev => ({
                    ...prev,
                    profile: res.data.imageUrl,
                }));

                setSelectedFile(null);
                setIsImgRendering(true);

                Toast("success", "Image uploaded successfully");
            }
        } catch {
            Toast("error", "Error uploading file");
        }
    };

    return (
        <TorusModal
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            title={isEdit ? "Edit User Info" : "Add User"}
            modelClassName="w-full max-w-[50vw]"
            bodyStyle="p-0 max-h-[70vh] overflow-y-auto"
            confirmButton="Save"
            cancelButton="Cancel"
            confirmButtonStyle="bg-torus-accent-color text-torus-accent-text-color"
            cancelButtonStyle="bg-torus-bg-card text-torus-text"
            onConfirm={handleConfirm}
            onCancel={() => onOpenChange(false)}

            body={
                <div className="flex flex-col gap-[2vh] p-4 ">

                    {/* Profile */}
                    <ModalRow label="Profile Photo" description="Upload profile image">
                        <FileTrigger
                            acceptedFileTypes={["image/png", "image/jpeg", "image/x-icon"]}
                            onSelect={(files) => files && handleFileSelect(files, "profile")}
                        >
                            <Button className="flex items-center justify-center rounded-full w-[8.1vw] h-[8.1vw]">
                                <ImageOrFallback
                                    htmlElement={
                                        <span className="flex items-center justify-center w-[8.1vw] h-[8.1vw] rounded-full bg-torus-bg-card">
                                            <CameraIcon fill="var(--torus-text)" />
                                        </span>
                                    }
                                    refetch={isImgRendering}
                                    src={
                                        selectedFile
                                            ? URL.createObjectURL(selectedFile)
                                            : form.profile
                                    }
                                    isCDNURL={!selectedFile}
                                    className="w-[8.1vw] h-[8.1vw] rounded-full object-cover"
                                />
                            </Button>
                        </FileTrigger>
                    </ModalRow>

                    {/* Full Name */}
                    <ModalRow label="Full Name*" description="Enter full name">
                        <div className="flex gap-3">
                            <TorusTextInput
                                value={form.firstName}
                                onChange={(val) => update("firstName", val)}
                                placeholder="First Name"
                                wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
                                inputClassName="text-torus-md border-none"
                            />
                            <TorusTextInput
                                value={form.lastName}
                                onChange={(val) => update("lastName", val)}
                                placeholder="Last Name"
                                wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
                                inputClassName="text-torus-md border-none"
                            />
                        </div>
                    </ModalRow>

                    {/* Username */}
                    <ModalRow label="Username*" description="Enter username">
                        <TorusTextInput
                            value={form.loginId}
                            onChange={(val) => update("loginId", val)}
                            placeholder="Username"
                            isDisabled={isEdit}
                            wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
                            inputClassName={`${isEdit ? "opacity-60 cursor-not-allowed" : ""} border-none text-torus-md  `}
                        />
                    </ModalRow>

                    {/* Email */}
                    <ModalRow label="Email*" description="Enter email">
                        <div className="flex gap-2">
                            <TorusTextInput
                                value={form.email}
                                onChange={(val) => update("email", val)}
                                placeholder="Email"
                                isDisabled={isEdit}
                                wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
                                inputClassName={`${isEdit ? "opacity-60 cursor-not-allowed" : ""} border-none text-torus-md `}
                            />
                            <TorusTextInput value={form.domain} isDisabled
                                wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
                                inputClassName="text-torus-md border-none"

                            />
                        </div>
                    </ModalRow>

                    {/* User Code */}
                    <ModalRow label="User Code" description="Enter user code">
                        <TorusTextInput
                            value={form.userCode}
                            onChange={(val) => update("userCode", val)}
                            placeholder="User Code"
                            wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
                            inputClassName="text-torus-md border-none"
                        />
                    </ModalRow>

                    {/* Access Profile */}
                    <ModalRow label="Access Profile" description="Select access profile">
                        <TorusDropDown
                            items={userProfiles}
                            selected={form.accessProfile}
                            isDisabled={isLoading}
                            setSelected={(keys) =>
                                update("accessProfile", keys.map(String))
                            }
                            selectionMode="multiple"
                            title={
                                <div className="text-torus-md w-full flex justify-between gap-1 items-center whitespace-nowrap text-torus-text">
                                    <span>
                                        {form.accessProfile.length
                                            ? form.accessProfile.join(", ")
                                            : "Select Access Profile"}
                                    </span>
                                    <IoIosArrowDown
                                        size={18}
                                        className="text-torus-text-opacity-50"
                                    />
                                </div>
                            }
                            fontStyle="w-full"
                            classNames={{
                                buttonClassName: `
                                    w-full h-full flex items-center
                                    bg-torus-bg-card 
                                    border border-torus-border-line 
                                    rounded-md px-1.5 py-2
                                `,
                                popoverClassName: "mt-1 w-[10.5vw]",
                            }}
                        />
                    </ModalRow>

                    {/* Validity */}
                    <ModalRow label="Validity Period" description="Select expiry date">
                        <input
                            type="date"
                            value={form.accessExpires}
                            onChange={(e) => update("accessExpires", e.target.value)}
                            className="w-full text-torus-md text-torus-text bg-torus-bg-card border border-torus-border-line px-2 py-2 rounded-md"
                        />

                    </ModalRow>

                    {/* Admin */}
                    <ModalRow label="Grant Admin Access" description="Toggle admin">
                        <SwitchComponent
                            isSelected={form.isAppAdmin}
                            onChange={() =>
                                update("isAppAdmin", !form.isAppAdmin)
                            }
                        />
                    </ModalRow>

                </div>
            }
        />
    );
}