"use client";

import { useTenant } from "@/app/[tenant]/TenantProvider";
import TorusModal from "@/components/modal";
import { useImportClient } from "@/lib/query/importClient.query";
import { getCookie } from "@/lib/utils/cookiemgmt";
import { useRef, useState } from "react";
import { MdUploadFile } from "react-icons/md";

interface ImportModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ImportModal({ isOpen, onOpenChange }: ImportModalProps) {
  const tenant = useTenant();
  const token = getCookie("token");
  const importClient = useImportClient();

  const [pgFile, setPgFile] = useState<File | null>(null);
  // const [amdFile, setAmdFile] = useState<File | null>(null);

  const pgRef = useRef<HTMLInputElement>(null);
  const amdRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setPgFile(null);
    // setAmdFile(null);
    if (pgRef.current) pgRef.current.value = "";
    // if (amdRef.current) amdRef.current.value = "";
  };

  const handleConfirm = () => {
    if (!pgFile) return;

    importClient.mutate(
      {
        tenant,
        token,
        pgscript: pgFile,
      },
      {
        onSuccess: () => {
          reset();
          onOpenChange(false);
        },
      }
    );
  };

  const handleCancel = () => {
    reset();
    onOpenChange(false);
  };

  return (
    <TorusModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="Import Client"
      modelClassName="max-w-2xl"
      confirmButton="Import"
      cancelButton="Cancel"
      onConfirm={handleConfirm}
      onCancel={handleCancel}
      conformBtnProps={{
        isDisabled: !pgFile || importClient.isPending,
        className:
          "px-5 py-2 rounded-md text-[0.75vw] font-semibold bg-torus-accent-color text-torus-accent-text-color disabled:opacity-50",
      }}
      body={
        <div className="flex gap-4 py-4 px-1">
          {/* PG Script */}
          <DropZone
            label="PG Script"
            accept=".sql"
            file={pgFile}
            inputRef={pgRef}
            hint="Accepts .sql files"
            onChange={setPgFile}
          />

          {/* AMD Key */}
          {/* <DropZone
            label="AMD Key"
            accept=".json"
            file={amdFile}
            inputRef={amdRef}
            hint="Accepts .json files"
            onChange={setAmdFile}
          /> */}
        </div>
      }
    />
  );
}

/* ─── DropZone ─────────────────────────────────────────── */

interface DropZoneProps {
  label: string;
  accept: string;
  hint: string;
  file: File | null;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onChange: (file: File) => void;
}

function DropZone({ label, accept, hint, file, inputRef, onChange }: DropZoneProps) {
  const [dragging, setDragging] = useState(false);

  return (
    <div className="flex-1 flex flex-col gap-2">
      <span className="text-[0.8vw] font-medium text-torus-text">{label}</span>

      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const dropped = e.dataTransfer.files[0];
          if (dropped) onChange(dropped);
        }}
        className={`
          flex flex-col items-center justify-center gap-3
          border-2 border-dashed rounded-xl cursor-pointer
          h-44 transition-colors duration-150 select-none
          ${dragging
            ? "border-torus-accent-color bg-torus-accent-color/5"
            : file
              ? "border-green-400 bg-green-50/30"
              : "border-torus-border-line hover:border-torus-accent-color hover:bg-torus-bg-card"
          }
        `}
      >
        <MdUploadFile
          className={`text-[2vw] ${file ? "text-green-500" : "text-torus-text-opacity-50"}`}
        />

        {file ? (
          <>
            <span className="text-[0.75vw] font-medium text-green-600 text-center px-2 break-all">
              {file.name}
            </span>
            <span className="text-[0.65vw] text-torus-text-opacity-50">
              {(file.size / 1024).toFixed(1)} KB — click to replace
            </span>
          </>
        ) : (
          <>
            <span className="text-[0.75vw] text-torus-text-opacity-50 text-center px-2">
              Click or drag & drop to upload
            </span>
            <span className="text-[0.65vw] text-torus-text-opacity-50">{hint}</span>
          </>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onChange(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}