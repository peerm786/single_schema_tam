"use client";
import { useState, useEffect, useRef } from "react";
import TorusModal from "@/components/modal";
import TorusTextInput from "@/components/textInput";
import {
  useFetchProcess,
  useSearchProductDataList,
  useProcessPostMutationQuery,
  useProcessUpdateMutationQuery,
  useSearchHandlerQuery,
//   useSearchSchema, // ← you'll need to create/use this query hook
} from "@/lib/query/processFlowSetup/process.query";
interface Props {
  isOpen: boolean;
  onClose: () => void;
  editData?: any;
}

// ── Field definitions ────────────────────────────────────────────────────────
const FIELDS = [
  { key: "category",                label: "Category",                required: true  },
  { key: "code",                    label: "Code",                    required: true  },
  { key: "description",             label: "Description",             required: false },
  { key: "type",                    label: "Type",                    required: false },
  { key: "mode",                    label: "Mode",                    required: false },
  { key: "handler_code",            label: "Handler Code",            required: false },
  { key: "routing_rule",            label: "Routing Rule",            required: false },
  { key: "decision_rule",           label: "Decision Rule",           required: false },
  { key: "override_rule",           label: "Override Rule",           required: false },
  { key: "failure_process_code",    label: "Failure Process Code",    required: false },
  { key: "suspicious_process_code", label: "Suspicious Process Code", required: false },
  { key: "error_process_code",      label: "Error Process Code",      required: false },
  { key: "version",                 label: "Version",                 required: false },
];

// ── Group 1: handler_code        → useSearchHandlerQuery   → handler  table → item.code
// ── Group 2: failure/suspicious/ → useGetAllProductDataList → process table → item[fieldKey]
//             error process codes
const HANDLER_DROPDOWN_KEYS = new Set(["handler_code"]);

const PROCESS_DROPDOWN_KEYS = new Set([
  "failure_process_code",
  "suspicious_process_code",
  "error_process_code",
]);

// ── Shared label row ─────────────────────────────────────────────────────────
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

// ── Reusable dropdown shell ───────────────────────────────────────────────────
// Handles open/close, search input, and option rendering.
// Options and loading state are passed in from the specific dropdown wrappers.
function DropdownShell({
  value,
  options,
  isLoading,
  onChange,
  onSearchChange,
  searchTerm,
}: {
  value: string;
  options: string[];
  isLoading: boolean;
  onChange: (v: string) => void;
  onSearchChange: (v: string) => void;
  searchTerm: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (opt: string) => {
    onChange(opt === value ? "" : opt); // click selected → deselect
    onSearchChange("");
    setOpen(false);
  };

  const handleOpen = () => {
    if (!open) onSearchChange(""); // clear stale search on open
    setOpen((p) => !p);
  };

  return (
    <div ref={ref} className="relative w-full">
      {/* Trigger */}
      <button
        type="button"
        onClick={handleOpen}
        className="w-full flex items-center justify-between rounded-md border border-torus-border-line bg-torus-bg-card px-3 py-2 text-[0.75vw] text-torus-text outline-none"
      >
        <span className={value ? "text-torus-text" : "text-torus-text/40"}>
          {value || "Select…"}
        </span>
        <svg
          className={`w-3 h-3 transition-transform ${open ? "rotate-180" : ""}`}
          viewBox="0 0 10 6"
          fill="none"
        >
          <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-md border border-torus-border-line bg-torus-bg-card shadow-lg">
          {/* Search input */}
          <div className="p-1.5 border-b border-torus-border-line">
            <input
              autoFocus
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search…"
              className="w-full rounded-sm bg-torus-bg px-2 py-1 text-[0.75vw] text-torus-text outline-none"
            />
          </div>

          {/* Options list */}
          <ul className="max-h-[12vh] overflow-y-auto">
            {isLoading ? (
              <li className="px-3 py-2 text-[0.7vw] text-torus-text/50">Loading…</li>
            ) : options.length === 0 ? (
              <li className="px-3 py-2 text-[0.7vw] text-torus-text/50">No options</li>
            ) : (
              options.map((opt) => (
                <li
                  key={opt}
                  onClick={() => handleSelect(opt)}
                  className={`cursor-pointer px-3 py-2 text-[0.75vw] hover:bg-torus-accent-color/10 flex items-center justify-between ${
                    value === opt
                      ? "bg-torus-accent-color/20 font-medium"
                      : "text-torus-text"
                  }`}
                >
                  {opt}
                  {value === opt && (
                    <svg className="w-3 h-3 text-torus-accent-color" viewBox="0 0 12 12" fill="none">
                      <path
                        d="M2 6l3 3 5-5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

// ── Dropdown A: handler_code ──────────────────────────────────────────────────
// Query : useSearchHandlerQuery
// Table : handler
// Select: { code: true }   →  read item.code
function HandlerDropdown({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: result, isPending: isLoading } = useSearchHandlerQuery({
    search: searchTerm,
  });

  const options: string[] = ((result?.data ?? []) as { code: string }[])
    .map((item) => item.code)
    .filter((v) => Boolean(v?.trim()));

  return (
    <DropdownShell
      value={value}
      options={options}
      isLoading={isLoading}
      onChange={onChange}
      searchTerm={searchTerm}
      onSearchChange={setSearchTerm}
    />
  );
}

// ── Dropdown B: failure / suspicious / error process codes ───────────────────
// Query : useGetAllProductDataList
// Table : process
// Select: { failure_process_code, suspicious_process_code, error_process_code }
// Each field key reads its own column from the returned rows.
// De-duplicated so the list stays clean.
type ProcessFieldKey =
  | "failure_process_code"
  | "suspicious_process_code"
  | "error_process_code";

function ProcessDropdown({
  fieldKey,
  value,
  onChange,
}: {
  fieldKey: ProcessFieldKey;
  value: string;
  onChange: (v: string) => void;
}) {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: result, isLoading } = useSearchProductDataList(searchTerm);

  // The process table returns all three columns per row.
  // Each dropdown instance only picks the column matching its fieldKey.
  const options: string[] = [
    ...new Set(
      ((result?.data ?? []) as Record<string, string>[])
        .map((item) => item[fieldKey])
        .filter((v): v is string => typeof v === "string" && v.trim() !== "")
    ),
  ] as string[];

  return (
    <DropdownShell
      value={value}
      options={options}
      isLoading={isLoading}
      onChange={onChange}
      searchTerm={searchTerm}
      onSearchChange={setSearchTerm}
    />
  );
}

// ── Main Modal ────────────────────────────────────────────────────────────────
export default function ProcessModal({ isOpen, onClose, editData }: Props) {
  const [form, setForm]   = useState<Record<string, any>>({});
  const [error, setError] = useState("");

  const isEdit = !!editData;

  const { mutate: createMutate, isPending: isCreating } =
    useProcessPostMutationQuery("tam_process");
  const { mutate: updateMutate, isPending: isUpdating } =
    useProcessUpdateMutationQuery("tam_process");
  const isPending = isCreating || isUpdating;

  useEffect(() => {
    if (isOpen) {
      setForm(editData ?? {});
      setError("");
    }
  }, [isOpen, editData]);

  const set = (key: string, value: any) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleConfirm = () => {
    const missing = FIELDS.filter(
      (f) => f.required && !form[f.key]?.toString().trim()
    );
    if (missing.length) {
      setError(`Required: ${missing.map((f) => f.label).join(", ")}`);
      return;
    }
    let payload: any = { ...form };
    if (typeof form.param === "string") {
      try { payload.param = JSON.parse(form.param); } catch { /* keep string */ }
    }
    if (isEdit) {
      const { id, ...rest } = payload;
      updateMutate({ recordId: id, payload: rest }, { onSuccess: onClose });
    } else {
      createMutate(payload, { onSuccess: onClose });
    }
  };

  // ── Render correct input per field key ───────────────────────────────────
  const renderField = (key: string, label: string) => {
    const value    = form[key] ?? "";
    const onChange = (v: string) => set(key, v);

    if (HANDLER_DROPDOWN_KEYS.has(key)) {
      // handler_code → searches handler table via useSearchHandlerQuery
      return <HandlerDropdown value={value} onChange={onChange} />;
    }

    if (PROCESS_DROPDOWN_KEYS.has(key)) {
      // failure / suspicious / error → searches process table via useGetAllProductDataList
      return (
        <ProcessDropdown
          fieldKey={key as ProcessFieldKey}
          value={value}
          onChange={onChange}
        />
      );
    }

    // All other fields → plain text input
    return (
      <TorusTextInput
        value={value}
        onChange={onChange}
        placeholder={label}
        wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
        inputClassName="text-torus-md border-none"
      />
    );
  };

  return (
    <TorusModal
      isOpen={isOpen}
      onOpenChange={(open) => { if (!open) onClose(); }}
      title={isEdit ? "Edit Process" : "Add Process"}
      modelClassName="w-[65vw]"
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

          <div className="grid grid-cols-3 gap-[0.85vw]">
            {FIELDS.map(({ key, label, required }) => (
              <FormRow key={key} label={label} required={required}>
                {renderField(key, label)}
              </FormRow>
            ))}
          </div>

          <FormRow label="Param (JSON)">
            <textarea
              value={
                typeof form.param === "object"
                  ? JSON.stringify(form.param, null, 2)
                  : (form.param ?? "")
              }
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