"use client";

import { useState, useEffect, useRef } from "react";
import TorusModal from "@/components/modal";
import TorusTextInput from "@/components/textInput";
import SwitchComponent from "@/components/switch";
import { useSearchDropDownList, useSearchFlowQuery, useStepPostMutationQuery, useStepUpdateMutationQuery } from "@/lib/query/processFlowSetup/step.query";

// interface Props {
//     isOpen: boolean;
//     onClose: () => void;
//     editData?: any;
// }

// interface SchemaItem {
//   flow_code: string;
//   source_process_code: string;
//   destination_process_code: string
// }

// const TEXT_FIELDS = [
//     { key: "flow_code", label: "Flow Code", required: true },
//     { key: "code", label: "Code", required: true },
//     { key: "sequence", label: "Sequence", required: false, isNumberOnlyField: true },
//     { key: "description", label: "Description", required: false },
//     { key: "source_process_code", label: "Source Process Code", required: false },
//     { key: "result", label: "Result", required: false },
//     { key: "destination_process_code", label: "Destination Process Code", required: false },
//     { key: "version", label: "Version", required: false },
// ];

// const DROPDOWN_FIELD_KEYS = new Set([
//   "flow_code",
//   "source_process_code",
//   "destination_process_code"
// ]);

// function FormRow({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
//     return (
//         <div className="flex flex-col gap-1.5">
//             <label className="text-[0.75vw] font-medium text-torus-text">
//                 {label}{required && <span className="text-red-500 ml-0.5">*</span>}
//             </label>
//             {children}
//         </div>
//     );
// }

// // ─── Searchable Dropdown ──────────────────────────────────────────────────────
// function SearchableDropdown({
//   fieldKey,
//   value,
//   onChange,
//   schemaData,
//   isLoading,
//   onSearchChange,
// }: {
//   fieldKey: keyof SchemaItem;
//   value: string;
//   onChange: (v: string) => void;
//   schemaData: SchemaItem[];
//   isLoading: boolean;
//   onSearchChange: (v: string) => void;
// }) {
//   const [open, setOpen] = useState(false);
//   const [search, setSearch] = useState("");
//   const ref = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     const handler = (e: MouseEvent) => {
//       if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
//     };
//     document.addEventListener("mousedown", handler);
//     return () => document.removeEventListener("mousedown", handler);
//   }, []);

//   const options: string[] = [
//     ...new Set(
//       schemaData
//         .map((item) => item[fieldKey])
//         .filter((v): v is string => typeof v === "string" && v.trim() !== "")
//     ),
//   ];

//   const filteredOptions = search.trim()
//     ? options.filter((opt) => opt.toLowerCase().includes(search.toLowerCase()))
//     : options;

//   const handleSearch = (v: string) => {
//     setSearch(v);
//     onSearchChange(v);
//   };

//   // ✅ Click selected item again → deselects it
//   const handleSelect = (v: string) => {
//     onChange(v === value ? "" : v);
//     setSearch("");
//     onSearchChange("");
//     setOpen(false);
//   };

//   return (
//     <div ref={ref} className="relative w-full">
//       {/* Trigger */}
//       <button
//         type="button"
//         onClick={() => setOpen((p) => !p)}
//         className="w-full flex items-center justify-between rounded-md border border-torus-border-line bg-torus-bg-card px-3 py-2 text-[0.75vw] text-torus-text outline-none"
//       >
//         <span className={value ? "text-torus-text" : "text-torus-text/40"}>
//           {value || "Select…"}
//         </span>
//         <svg
//           className={`w-3 h-3 transition-transform ${open ? "rotate-180" : ""}`}
//           viewBox="0 0 10 6"
//           fill="none"
//         >
//           <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
//         </svg>
//       </button>

//       {open && (
//         <div className="absolute z-50 mt-1 w-full rounded-md border border-torus-border-line bg-torus-bg-card shadow-lg">
//           <div className="p-1.5 border-b border-torus-border-line">
//             <input
//               autoFocus
//               value={search}
//               onChange={(e) => handleSearch(e.target.value)}
//               placeholder="Search…"
//               className="w-full rounded-sm bg-torus-bg px-2 py-1 text-[0.75vw] text-torus-text outline-none"
//             />
//           </div>

//           <ul className="max-h-[12vh] overflow-y-auto">
//             {isLoading ? (
//               <li className="px-3 py-2 text-[0.7vw] text-torus-text/50">Loading…</li>
//             ) : filteredOptions.length === 0 ? (
//               <li className="px-3 py-2 text-[0.7vw] text-torus-text/50">No options</li>
//             ) : (
//               filteredOptions.map((opt) => (
//                 <li
//                   key={opt}
//                   onClick={() => handleSelect(opt)}
//                   className={`cursor-pointer px-3 py-2 text-[0.75vw] hover:bg-torus-accent-color/10 flex items-center justify-between ${
//                     value === opt ? "bg-torus-accent-color/20 font-medium" : "text-torus-text"
//                   }`}
//                 >
//                   {opt}
//                   {/* ✅ Checkmark shows on selected item — click it to deselect */}
//                   {value === opt && (
//                     <svg className="w-3 h-3 text-torus-accent-color" viewBox="0 0 12 12" fill="none">
//                       <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
//                     </svg>
//                   )}
//                 </li>
//               ))
//             )}
//           </ul>
//         </div>
//       )}
//     </div>
//   );
// }

// export default function StepModal({ isOpen, onClose, editData }: Props) {
//     const [form, setForm] = useState<Record<string, any>>({});
//     const [error, setError] = useState("");
//     const [schemaSearch, setSchemaSearch] = useState("");
//     const isEdit = !!editData;

//     const { mutate: createMutate, isPending: isCreating } = useStepPostMutationQuery("tam_step");
//     const { mutate: updateMutate, isPending: isUpdating } = useStepUpdateMutationQuery();
//     const isPending = isCreating || isUpdating;

//     const { data: schemaResponse, isLoading: schemaLoading } =
//         useSearchDropDownList(schemaSearch); // passes `search` param to backend
    
//     const schemaData: SchemaItem[] = schemaResponse?.data ?? [];

//     useEffect(() => {
//         if (isOpen) {
//             setForm({
//                 ...editData,
//                 is_final_step: editData?.is_final_step === "Y",
//             });
//             setError("");
//             setSchemaSearch("");
//         }
//     }, [isOpen, editData]);

//     const set = (key: string, value: any) => setForm((p) => ({ ...p, [key]: value }));

//     const handleConfirm = () => {
//         const missing = TEXT_FIELDS.filter((f) => f.required && !form[f.key]?.toString().trim());
//         if (missing.length) {
//             setError(`Required: ${missing.map((f) => f.label).join(", ")}`);
//             return;
//         }
//         if (isEdit) {
//             const { s_id, id, ...rest } = form;
//             updateMutate({
//                 s_id: editData.s_id,
//                 recordId: editData.p_id,
//                 payload: {
//                     ...rest,
//                     sequence: form.sequence ? Number(form.sequence) : undefined,
//                     is_final_step: form.is_final_step ? "Y" : "N",
//                 },

//             }, { onSuccess: onClose });
//         } else {

//             createMutate({
//                 flow_code: form.flow_code,
//                 code: form.code,
//                 sequence: form.sequence ? Number(form.sequence) : undefined,
//                 description: form.description,
//                 source_process_code: form.source_process_code,
//                 result: form.result,
//                 destination_process_code: form.destination_process_code,
//                 is_final_step: form.is_final_step ? "Y" : "N",
//                 version: form.version,
//             }, { onSuccess: onClose });
//         }
//     };

//     return (
//         <TorusModal
//             isOpen={isOpen}
//             onOpenChange={(open) => { if (!open) onClose(); }}
//             title={isEdit ? "Edit Step" : "Add Step"}
//             modelClassName="w-[60vw]"
//             bodyStyle="py-4"
//             confirmButton={isPending ? "Saving..." : isEdit ? "Update" : "Save"}
//             cancelButton="Cancel"
//             confirmButtonStyle="bg-torus-accent-color text-torus-accent-text-color"
//             cancelButtonStyle="bg-torus-bg-card text-torus-text"
//             onConfirm={handleConfirm}
//             onCancel={onClose}
//             conformBtnProps={{ isDisabled: isPending }}
//             body={
//                 <div className="flex flex-col gap-4 px-1">
//                     {error && (
//                         <p className="text-[0.7vw] text-red-500 bg-red-50 border border-red-200 rounded-md px-3 py-1.5">
//                             {error}
//                         </p>
//                     )}
//                     <div className="grid grid-cols-3 gap-[0.85vw]">
//                         {TEXT_FIELDS.map(({ key, label, required, isNumberOnlyField }) => (
//                             <FormRow key={key} label={label} required={required}>
//                             {DROPDOWN_FIELD_KEYS.has(key) ? (
//                             <SearchableDropdown
//                                 fieldKey={key as keyof SchemaItem}
//                                 value={form[key] ?? ""}
//                                 onChange={(v) => set(key, v)}
//                                 schemaData={schemaData}
//                                 isLoading={schemaLoading}
//                                 onSearchChange={setSchemaSearch}
//                             />
//                             ) : (
//                                 <TorusTextInput
//                                     value={form[key] ?? ""}
//                                     onChange={(v) => set(key, v)}
//                                     placeholder={label}
//                                     wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
//                                     inputClassName="text-torus-md border-none"
//                                     isNumberOnlyField={isNumberOnlyField ?? false}
//                                 />
//                             )}
//                             </FormRow>

                            
//                         ))}
//                         <FormRow label="Is Final Step">
//                             <div className="flex items-center h-[2.2rem] px-2">
//                                 <SwitchComponent
//                                     isSelected={!!form.is_final_step}
//                                     onChange={() => set("is_final_step", !form.is_final_step)}
//                                 />
//                                 <span className="ml-2 text-[0.75vw] text-torus-text">
//                                     {form.is_final_step ? "Yes" : "No"}
//                                 </span>
//                             </div>
//                         </FormRow>
//                     </div>
//                 </div>
//             }
//         />
//     );
// }

interface Props {
  isOpen: boolean;
  onClose: () => void;
  editData?: any;
}

// ── Field definitions ────────────────────────────────────────────────────────
const TEXT_FIELDS = [
  { key: "flow_code",                label: "Flow Code",                required: true,  isNumberOnlyField: false },
  { key: "code",                     label: "Code",                     required: true,  isNumberOnlyField: false },
  { key: "sequence",                 label: "Sequence",                 required: false, isNumberOnlyField: true  },
  { key: "description",              label: "Description",              required: false, isNumberOnlyField: false },
  { key: "source_process_code",      label: "Source Process Code",      required: false, isNumberOnlyField: false },
  { key: "result",                   label: "Result",                   required: false, isNumberOnlyField: false },
  { key: "destination_process_code", label: "Destination Process Code", required: false, isNumberOnlyField: false },
  { key: "version",                  label: "Version",                  required: false, isNumberOnlyField: false },
];

// ── Group 1: flow_code → useSearchFlowQuery → flow table → item.code
// ── Group 2: source_process_code / destination_process_code
//             → useSearchDropDownList → step table → item[fieldKey]
const FLOW_DROPDOWN_KEYS = new Set(["flow_code"]);

const STEP_DROPDOWN_KEYS = new Set([
  "source_process_code",
  "destination_process_code",
]);

type StepFieldKey = "source_process_code" | "destination_process_code";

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
function DropdownShell({
  value,
  options,
  isLoading,
  onChange,
  searchTerm,
  onSearchChange,
}: {
  value: string;
  options: string[];
  isLoading: boolean;
  onChange: (v: string) => void;
  searchTerm: string;
  onSearchChange: (v: string) => void;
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
          <path
            d="M1 1l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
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
              <li className="px-3 py-2 text-[0.7vw] text-torus-text/50">
                Loading…
              </li>
            ) : options.length === 0 ? (
              <li className="px-3 py-2 text-[0.7vw] text-torus-text/50">
                No options
              </li>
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
                    <svg
                      className="w-3 h-3 text-torus-accent-color"
                      viewBox="0 0 12 12"
                      fill="none"
                    >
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

// ── Dropdown A: flow_code ─────────────────────────────────────────────────────

function FlowDropdown({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: result, isPending: isLoading } = useSearchFlowQuery({
    search: searchTerm,
  });

  // Backend: flow.findMany select { code: true } → each item is { code: string }
  const options: string[] = ((result?.data ?? []) as { code: string }[])
    .map((item) => item.code)
    .filter((v): v is string => typeof v === "string" && v.trim() !== "");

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

// ── Dropdown B: source_process_code / destination_process_code ───────────────
// Select: { source_process_code, destination_process_code }
// Each instance reads only its own fieldKey column from the rows.
function StepDropdown({
  fieldKey,
  value,
  onChange,
}: {
  fieldKey: StepFieldKey;
  value: string;
  onChange: (v: string) => void;
}) {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: result, isLoading } = useSearchDropDownList(searchTerm);

  // Both columns are returned per row; pick only the one matching fieldKey.
  // De-duplicate with Set since the same value can appear across many rows.
  const options: string[] = [
    ...new Set(
      ((result?.data ?? []) as Record<string, string>[])
        .map((item) => item[fieldKey])
        .filter((v): v is string => typeof v === "string" && v.trim() !== "")
    ),
  ];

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
export default function StepModal({ isOpen, onClose, editData }: Props) {
  const [form, setForm] = useState<Record<string, any>>({});
  const [error, setError] = useState("");

  const isEdit = !!editData;

  const { mutate: createMutate, isPending: isCreating } =
    useStepPostMutationQuery("tam_step");
  const { mutate: updateMutate, isPending: isUpdating } =
    useStepUpdateMutationQuery();
  const isPending = isCreating || isUpdating;

  useEffect(() => {
    if (isOpen) {
      setForm({
        ...editData,
        is_final_step: editData?.is_final_step === "Y",
      });
      setError("");
    }
  }, [isOpen, editData]);

  const set = (key: string, value: any) =>
    setForm((p) => ({ ...p, [key]: value }));

  const handleConfirm = () => {
    const missing = TEXT_FIELDS.filter(
      (f) => f.required && !form[f.key]?.toString().trim()
    );
    if (missing.length) {
      setError(`Required: ${missing.map((f) => f.label).join(", ")}`);
      return;
    }

    if (isEdit) {
      const { s_id, id, ...rest } = form;
      updateMutate(
        {
          s_id: editData.s_id,
          recordId: editData.p_id,
          payload: {
            ...rest,
            sequence: form.sequence ? Number(form.sequence) : undefined,
            is_final_step: form.is_final_step ? "Y" : "N",
          },
        },
        { onSuccess: onClose }
      );
    } else {
      createMutate(
        {
          flow_code:                form.flow_code,
          code:                     form.code,
          sequence:                 form.sequence ? Number(form.sequence) : undefined,
          description:              form.description,
          source_process_code:      form.source_process_code,
          result:                   form.result,
          destination_process_code: form.destination_process_code,
          is_final_step:            form.is_final_step ? "Y" : "N",
          version:                  form.version,
        },
        { onSuccess: onClose }
      );
    }
  };

  // ── Render correct input per field key ───────────────────────────────────
  const renderField = (key: string, label: string, isNumberOnlyField: boolean) => {
    const value    = form[key] ?? "";
    const onChange = (v: string) => set(key, v);

    if (FLOW_DROPDOWN_KEYS.has(key)) {
      // flow_code → searches flow table via useSearchFlowQuery → /handler/search
      return <FlowDropdown value={value} onChange={onChange} />;
    }

    if (STEP_DROPDOWN_KEYS.has(key)) {
      // source/destination → searches step table via useSearchDropDownList → /step/search
      return (
        <StepDropdown
          fieldKey={key as StepFieldKey}
          value={value}
          onChange={onChange}
        />
      );
    }

    return (
      <TorusTextInput
        value={value}
        onChange={onChange}
        placeholder={label}
        wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
        inputClassName="text-torus-md border-none"
        isNumberOnlyField={isNumberOnlyField}
      />
    );
  };

  return (
    <TorusModal
      isOpen={isOpen}
      onOpenChange={(open) => { if (!open) onClose(); }}
      title={isEdit ? "Edit Step" : "Add Step"}
      modelClassName="w-[60vw]"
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
            {TEXT_FIELDS.map(({ key, label, required, isNumberOnlyField }) => (
              <FormRow key={key} label={label} required={required}>
                {renderField(key, label, isNumberOnlyField ?? false)}
              </FormRow>
            ))}

            {/* Is Final Step toggle — always last */}
            <FormRow label="Is Final Step">
              <div className="flex items-center h-[2.2rem] px-2">
                <SwitchComponent
                  isSelected={!!form.is_final_step}
                  onChange={() => set("is_final_step", !form.is_final_step)}
                />
                <span className="ml-2 text-[0.75vw] text-torus-text">
                  {form.is_final_step ? "Yes" : "No"}
                </span>
              </div>
            </FormRow>
          </div>
        </div>
      }
    />
  );
}
