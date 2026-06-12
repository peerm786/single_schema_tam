"use client";
import { Information_icon } from "@/app/[tenant]/constants/SVGApplications";
import TorusModal from "@/components/modal";
import TorusTextInput from "@/components/textInput";
import { useEffect, useState } from "react";

export default function EditModalBody({
  isOpen,
  onOpenChange,
  mode = "edit",
  activeTab,
  onAdd,
  onEdit,      
  initialValue = "",
  type = "mail",
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  mode?: "edit" | "add";
  activeTab?: string | number;
  onAdd?: (value: string) => void;
  onEdit?: (value: string) => void;  
  initialValue?: string;           
  type?: string;
}) {
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    if (isOpen) {
      setInputValue(mode === "edit" ? initialValue : "");
    }
  }, [isOpen, mode, initialValue]);

  const handleConfirm = () => {
    if (!inputValue.trim()) return;

    if (mode === "add") {
      onAdd?.(inputValue.trim());
    } else {
      onEdit?.(inputValue.trim()); 
    }
    onOpenChange(false);
  };

  const fieldLabel = type === "sms" ? "Contact Number" : "Contact Email";
  const inputType = type === "sms" ? "tel" : "email";

  return (
    <TorusModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={
        mode === "add"
          ? type === "sms" ? "Add Contact Number" : `Add Contact Email — ${activeTab}`
          : type === "sms" ? "Edit Contact Number" : "Edit Contact Email"
      }
      description={
        <div className="flex items-center gap-2 text-torus-text text-torus-md">
          <Information_icon className="w-4 h-4 text-torus-accent-color" />
          <span>
            {mode === "add"
              ? `Enter ${type === "sms" ? "phone number" : `email for ${activeTab}`}.`
              : `Update the contact ${type === "sms" ? "number" : "email"}.`}
          </span>
        </div>
      }
      descriptionStyle="px-6 py-2 bg-torus-accent-color/20 rounded text-torus-text-opacity-35 flex items-center text-torus-md"
      modelClassName="w-full max-w-[40vw]"
      bodyStyle="flex flex-col h-full"
      body={
        <div className="flex justify-between items-center mt-4 gap-6">
          <div className="flex flex-col">
            <span className="text-[0.85vw] text-torus-text font-bold">{fieldLabel}</span>
            <span className="text-torus-md text-torus-text-opacity-50">
              {type === "sms" ? "Enter phone number" : "Enter email address"}
            </span>
          </div>
          <div className="flex flex-1">
            <TorusTextInput
              value={inputValue}
              type={inputType}
              onChange={(val) => setInputValue(val)}
              wrapperClass="w-full"
              labelClass="text-[0.65vw] pb-2"
              inputClassName="text-[0.70vw] pt-2 text-torus-text"
            />
          </div>
        </div>
      }
      cancelButton="Cancel"
      cancelButtonStyle="bg-torus-bg-card text-torus-text text-torus-md"
      confirmButton={mode === "add" ? "Add" : "Save"}
      confirmButtonStyle="bg-torus-accent-color text-torus-accent-text-color text-torus-md"
      onConfirm={handleConfirm}
    />
  );
}