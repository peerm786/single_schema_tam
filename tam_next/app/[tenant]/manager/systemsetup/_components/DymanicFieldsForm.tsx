"use client";

import React from "react";
import TorusTextInput from "@/components/textInput";
import { useGetFieldsForKeys } from "@/lib/query/systemsetup.query";
import { getCookie } from "@/lib/utils/cookiemgmt";

interface DynamicFieldsFormProps {
  setupCode: string;
  dynamicValues: Record<string, string>;
  setDynamicValues: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  // ✅ needed to skip clearing values on edit
  isEditMode: boolean;
}

interface Field {
  type: string;
  label: string;
  defaultValue: string;
  placeholder: string;
}

export default function DynamicFieldsForm({
  setupCode,
  dynamicValues,
  setDynamicValues,
  isEditMode,
}: DynamicFieldsFormProps) {
  const token = getCookie("token");



  const { data, isLoading, isError } = useGetFieldsForKeys({
    token,
    key: setupCode ?? "",
    enabled: !!setupCode,
  });

  const fields: Record<string, Field> = data?.fields ?? {};

  const updateDynamic = (key: string, value: string) =>
    setDynamicValues((prev) => ({ ...prev, [key]: value }));

  const prevSetupCodeRef = React.useRef<string>(setupCode);
  // ✅ track if dynamic values have been initialized for this setupCode
  const initializedRef = React.useRef<string>("");

  // ✅ only clear values when setupCode changes AND we're NOT in edit mode
  // in edit mode, values come pre-loaded from the row — don't wipe them
  React.useEffect(() => {
    if (prevSetupCodeRef.current !== setupCode) {
      prevSetupCodeRef.current = setupCode;
      if (!isEditMode) {
        setDynamicValues({});
        initializedRef.current = "";
      }
    }
  }, [setupCode, isEditMode]);

  // ✅ initialize defaults only when:
  // - fields are loaded
  // - not yet initialized for this setupCode
  // - in add mode: fill with defaultValues
  // - in edit mode: fill only keys missing from existing dynamicValues
  React.useEffect(() => {
    if (!fields || Object.keys(fields).length === 0) return;
    if (initializedRef.current === setupCode) return;

    initializedRef.current = setupCode;

    setDynamicValues((prev) => {
      const merged: Record<string, string> = {};
      for (const [key, field] of Object.entries(fields)) {
        if (isEditMode && prev[key] !== undefined && prev[key] !== "") {
          // ✅ in edit mode: keep existing saved values
          merged[key] = prev[key];
        } else if (!isEditMode) {
          // ✅ in add mode: use defaultValue or empty
          merged[key] = prev[key] ?? field.defaultValue ?? "";
        } else {
          // ✅ edit mode but key not in saved values: use defaultValue
          merged[key] = field.defaultValue ?? "";
        }
      }
      return merged;
    });
  }, [data, setupCode, isEditMode]);

  if (!setupCode) return null;

  if (isLoading) return (
    <p className="text-torus-sm text-torus-text-opacity-50">
      Loading fields for <span className="font-medium">{setupCode}</span>...
    </p>
  );

  if (isError) return (
    <p className="text-torus-sm text-red-500">
      Failed to load fields for <span className="font-medium">{setupCode}</span>.
    </p>
  );

  if (Object.keys(fields).length === 0) return (
    <p className="text-torus-sm text-torus-text-opacity-50">
      No fields found for <span className="font-medium">{setupCode}</span>.
    </p>
  );

  return (
    <div className="mt-6">
      <div className="flex items-center gap-3 mb-4">
        <h2 className="text-torus-md font-semibold text-torus-text whitespace-nowrap">
          {data?.nodeName ?? "Dynamic Fields"}
        </h2>
        <div className="flex-1 border-t border-torus-border-line" />
      </div>

      <div className="grid grid-cols-3 gap-[0.85vw]">
        {Object.entries(fields).map(([fieldKey, field]) => (
          <DynamicFieldRow key={fieldKey} label={field.label}>
            <TorusTextInput
              value={dynamicValues[fieldKey] ?? field.defaultValue ?? ""}
              onChange={(v) => updateDynamic(fieldKey, v)}
              placeholder={field.placeholder}
              wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
              inputClassName="text-torus-md border-none"
            />
          </DynamicFieldRow>
        ))}
      </div>
    </div>
  );
}

function DynamicFieldRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 w-full">
      <h1 className="text-torus-md font-medium text-torus-text">{label}</h1>
      <div className="w-full">{children}</div>
    </div>
  );
}