"use client";

import { TorusModelClose } from "@/app/[tenant]/constants/SVGApplications";
import { cn } from "@/lib/utils/utility";
import React, { ReactNode, CSSProperties } from "react";
import {
  Button,
  Dialog,
  DialogTrigger,
  DialogTriggerProps,
  Modal,
  ModalOverlay,
} from "react-aria-components";


interface TorusModalProps {
  triggerButton?: ReactNode;

  title?: ReactNode;
  body?: ReactNode;
  description?: ReactNode;

  onConfirm?: () => void;
  onCancel?: () => void;
  onPress?: () => void;

  confirmButton?: string | ReactNode;
  cancelButton?: string | ReactNode;

  confirmButtonStyle?: string;
  cancelButtonStyle?: string;

  triggerButtonStyle?: string;
  modelClassName?: string;

  modalStyle?: string;
  overlayStyle?: string;
  titleStyle?: string;
  bodyStyle?: string;
  descriptionStyle?: string;

  triggerButtonInLineStyle?: CSSProperties;
  bodyInlineStyle?: CSSProperties;

  modelBackgroundColor?: string;
  modelBorderColor?: string;

  conformBtnProps?: React.ComponentProps<typeof Button>;
  cancelButtonProps?: React.ComponentProps<typeof Button>;

  isDisabled?: boolean;

  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export default function TorusModal({
  triggerButton,
  title,
  body,
  description,
  onConfirm,
  onCancel,
  confirmButton = "Confirm",
  cancelButton = "Cancel",
  confirmButtonStyle,
  cancelButtonStyle,
  triggerButtonStyle,
  modelClassName = "",
  modalStyle = "",
  overlayStyle,
  titleStyle,
  bodyStyle,
  descriptionStyle,
  triggerButtonInLineStyle,
  bodyInlineStyle,
  modelBackgroundColor = "white",
  modelBorderColor = "",
  conformBtnProps,
  cancelButtonProps,
  isDisabled = false,
  isOpen = false,
  onOpenChange,
}: TorusModalProps) {
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange} >
      {triggerButton && (
        <Button
          className={cn(
            "inline-flex items-center justify-center rounded-md cursor-pointer disabled:opacity-50",
            triggerButtonStyle ?? ""
          )}
          onPress={() => onOpenChange?.(true)}
          style={  (triggerButtonInLineStyle ?? {}) as CSSProperties as any  }
          isDisabled={isDisabled}
        >
          <> {triggerButton} </> 
        </Button>
      )}

      {isOpen && (
        <ModalOverlay
          className={cn(
            "fixed inset-0 flex items-center justify-center bg-black/25 p-4",
            overlayStyle ?? ""
          )}
          style={{ zIndex: 1000 }}
        >
          <Modal
            className={cn(
              "w-full max-h-[90vh] rounded-xl shadow-xl bg-torus-bg border border-torus-border-line flex flex-col", // added flex flex-col
              modelClassName,
              modalStyle
            )}
          >
            <Dialog role="alertdialog" className="outline-none flex flex-col h-full">
              {({ close }) => (
                <>
                  {/* HEADER */}
                  <div
                    className={cn(
                      "flex-shrink-0 flex items-center justify-between px-4 py-3 border-b border-torus-border-line",
                      titleStyle ?? ""
                    )}
                  >
                    <div className="text-[0.9vw] font-medium text-torus-text">{title}</div>
                    <button
                      onClick={() => onOpenChange?.(false)}
                      className="flex size-6 items-center justify-center rounded-full text-torus-text hover:ring-1 hover:ring-torus-text-opacity-35"
                    >
                      <TorusModelClose
                        className="size-[0.9vw]"
                        fill="var(--torus-text-opacity-50)"
                      />
                    </button>
                  </div>

                  {/* BODY */}
                  <div
                    style={bodyInlineStyle}
                    className={cn(
                      "px-3 text-torus-text min-h-0 flex-1", // added flex-1 and overflow-auto
                      bodyStyle ?? ""
                    )}
                  >
                    {body}
                  </div>

                  {/* DESCRIPTION */}
                  {description && (
                    <div
                      className={cn(
                        "px-6 mt-2 ",
                        descriptionStyle ?? ""
                      )}
                    >
                      {description}
                    </div>
                  )}

                  {/* FOOTER */}
                  {(cancelButton || confirmButton) && (
                    <div
                      className="flex justify-end gap-3 border-t border-torus-border-line px-4 py-3 flex-shrink-0"
                      style={{ borderColor: modelBorderColor }}
                    >
                      {
                        cancelButton && typeof cancelButton === "string" ?
                          <DialogButton
                            className={cn("bg-slate-200 text-slate-800", cancelButtonStyle ?? "")}
                            onPress={() => {
                              onCancel?.();
                            }}
                            {...cancelButtonProps}
                          >
                            {cancelButton}
                          </DialogButton> :
                          cancelButton
                      }

                      {
                        confirmButton && typeof confirmButton === "string" ?
                          <DialogButton
                            className={cn(confirmButtonStyle ?? "")}
                            onPress={() => {
                              onConfirm?.();
                            }}
                            {...conformBtnProps}
                          >
                            {confirmButton}
                          </DialogButton> :
                          confirmButton
                      }
                    </div>
                  )}
                </>
              )}
            </Dialog>
          </Modal>
        </ModalOverlay>
      )}
    </DialogTrigger>
  );
}


function DialogButton({ className, ...props }: any) {
  return (
    <Button
      {...props}
      className={cn(
        "px-5 py-2 rounded-md text-[0.75vw] font-semibold focus-visible:ring-2 ring-torus-accent-color",
        className
      )}
    />
  );
}