"use client";
import { useAppearanceStore } from "@/lib/store/appearance";
import React from "react";
import { Button, Input } from "react-aria-components";
import { DeleteIcon, Multiply } from "@/app/[tenant]/constants/SVGApplications";
import { Toast } from "./Toast";
import TorusDialog from "./TorusDialog";

type ModalProps = {
  title: string;
  message: string;
  status?: string;
  cancelLabel: string;
  deleteLabel: string;
  onDelete: () => void;
  triggerButton: React.ReactNode;
  isTenantDeletion?: boolean;
  tenantNameProp?: string;
};

const DynamicModal = ({
  title,
  message,
  status,
  cancelLabel,
  deleteLabel,
  onDelete,
  triggerButton,
  isTenantDeletion = false,
  tenantNameProp,
}: ModalProps) => {
  const { theme, fontSize } = useAppearanceStore();
  const [confirmDeletion, setConfirmDeletion] = React.useState(false);
  const [tenantName, setTenantName] = React.useState("");

  const handleDeletionLogic = (close: () => void) => {
    if (tenantName.trim() == tenantNameProp) {
      onDelete();
      setConfirmDeletion(false);
      setTenantName("");
      close();
    } else {
      Toast(
        "warning",
        "Please enter correct tenant name to continue Tenant Deletion",
      );
    }
  };

  return (
    <TorusDialog
      triggerElement={<> {triggerButton} </>}
      classNames={{
        modalClassName: "fixed inset-0 z-[9999] flex items-center justify-center bg-black/20 backdrop-blur-md",
        dialogClassName: "w-[29.17vw] rounded-lg outline-none bg-torus-bg shadow-2xl",
      }}
    >
      {({ close }) => (
        <div className="flex flex-col w-full h-full">
          <div className="flex w-full items-center justify-between px-[0.58vw] py-[2vh]">
            <div className="flex gap-[0.29vw]">
              <DeleteIcon fill="#F14336" width="1.1vw" height="1.1vw" />
              <h2
                style={{ fontSize: `${fontSize * 1}vw` }}
                className="leading-[1.25vw] text-[#F14336] font-medium"
              >
                {title}
              </h2>
            </div>

            <div
              className="flex cursor-pointer"
              onClick={() => {
                setConfirmDeletion(false);
                setTenantName("");
                close();
              }}
            >
              <Multiply fill={theme["text"]} width="0.83vw" height="0.83vw" />
            </div>
          </div>
          <hr
            className="w-full"
            style={{ borderColor: theme["textOpacity/15"] }}
          />
          <div
            className="leading-[3.05vh] font-medium px-[0.83vw] py-[1vh]"
            style={{ color: theme["text"], fontSize: `${fontSize * 1.1}vw` }}
          >
            {confirmDeletion
              ? "You are about to delete the tenant along with all the environments (DEV, BETA, PROD)."
              : message}
          </div>

          <div
            className="leading-[2.2vh] text-[#000000]/50 break-words whitespace-normal px-[0.87vw] py-[1vh]"
            style={{
              color: theme["textOpacity/50"],
              fontSize: `${fontSize * 1}vw`,
            }}
          >
            {confirmDeletion
              ? "Please confirm by typing the tenant's name"
              : status}
            {confirmDeletion ? (
              <Input
                value={tenantName}
                placeholder={`Enter the tenant’s name`}
                className={`p-[0.29vw] rounded-md outline-none border w-full`}
                style={{
                  backgroundColor: theme["bg"],
                  color: theme["text"],
                  borderColor: theme["textOpacity/15"],
                  fontSize: `${fontSize * 0.72}vw`,
                }}
                onChange={(e) => setTenantName(e.target.value)}
              />
            ) : null}
          </div>
          <hr
            className="border-t-[1px] w-full"
            style={{ borderColor: theme["textOpacity/15"] }}
          />
          {!isTenantDeletion ? (
            <div className="flex gap-[0.58vw] px-[0.58vw] py-[1.5vh] justify-end">
              <Button
                className="text-[0.85vw] px-[0.83vw] h-[4.07vh] rounded-md outline-none"
                style={{
                  backgroundColor: theme["bgCard"],
                  color: theme["text"],
                }}
                onPress={() => {
                  close();
                }}
              >
                {cancelLabel}
              </Button>
              <Button
                className="bg-[#F14336] text-white cursor-pointer text-[0.83vw] leading-[1.25vw] px-[0.83vw] h-[4.07vh] rounded-md outline-none"
                onPress={() => {
                  onDelete();
                  close();
                }}
              >
                {deleteLabel}
              </Button>
            </div>
          ) : !confirmDeletion ? (
            <div className="flex gap-[0.58vw] px-[0.58vw] py-[0.58vw] justify-end">
              <Button
                className="text-[0.85vw] w-[6.19vw] h-[4.07vh] rounded-md outline-none"
                style={{
                  backgroundColor: theme["bgCard"],
                  color: theme["text"],
                }}
                onPress={() => {
                  close();
                }}
              >
                {cancelLabel}
              </Button>
              <Button
                className="bg-[#F14336] text-white text-[0.83vw] leading-[1.25vw] w-[6.19vw] h-[4.07vh] rounded-md outline-none"
                onPress={() => setConfirmDeletion(true)}
              >
                Delete
              </Button>
            </div>
          ) : (
            <div className="flex gap-[0.58vw] px-[0.58vw] py-[0.58vw] justify-end">
              <Button
                className="text-[0.85vw] w-[6.19vw] h-[4.07vh] rounded-md outline-none"
                style={{
                  backgroundColor: theme["bgCard"],
                  color: theme["text"],
                }}
                onPress={() => {
                  setConfirmDeletion(false);
                  setTenantName("");
                  close();
                }}
              >
                {cancelLabel}
              </Button>
              <Button
                className="bg-[#F14336] text-white text-[0.83vw] leading-[1.25vw] px-[0.29vw] h-[4.07vh] rounded-md outline-none"
                onPress={() => handleDeletionLogic(close)}
              >
                {deleteLabel}
              </Button>
            </div>
          )}
        </div>
      )}
    </TorusDialog>
  );
};
export default DynamicModal;
