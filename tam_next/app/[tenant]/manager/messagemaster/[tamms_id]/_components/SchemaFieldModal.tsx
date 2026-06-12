"use client";

import { useEffect, useState } from "react";
import TorusModal from "@/components/modal";
import TorusTextInput from "@/components/textInput";
import TorusDropDown from "@/components/dropdown";
import {
  useCreateSchemaField,
  useSearchAllSchemaFields,
  useUpdateSchemaField,
} from "@/lib/query/message/messageSchemaField.query";
import { IoIosArrowDown } from "react-icons/io";
import SearchableDropdown from "@/components/SearchableDropdown";
import {
  useSearchAllMessageDataTypes,
  useSearchAllMessageSchemas,
} from "@/lib/query/message/messageSchema.query";

const IS_ATTRIBUTE_ITEMS = [
  { key: "false", label: "No" },
  { key: "true", label: "Yes" },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  editData?: any;
  schemaId: string;
}

const TEXT_FIELDS: {
  key: string;
  label: string;
  required?: boolean;
  maxLength: number;
  isNumberOnlyField?: boolean;
}[] = [
    { key: "name", label: "Field Name", required: true, maxLength: 64 },
    { key: "xml_tag", label: "XML Tag", required: true, maxLength: 64 },
    { key: "parent_field_id", label: "Parent Field Id", maxLength: 64 },
    { key: "sub_schema_id", label: "Sub Schema Id", maxLength: 64 },
    { key: "data_type_id", label: "Data Type Id", maxLength: 64 },
    { key: "min_occurs", label: "Max Occurs", maxLength: 64, isNumberOnlyField: true },
    { key: "max_occurs", label: "Min Occurs", maxLength: 64, isNumberOnlyField: true },
    { key: "attribute_use", label: "Attribute Use", maxLength: 64 },
    { key: "choice_group", label: "Choice Group", maxLength: 64 },
    { key: "description", label: "Description", maxLength: 128 },
    { key: "default_value", label: "Default Value", maxLength: 128 },
    { key: "choice_ref_id", label: "Choice Reference Value", maxLength: 64, isNumberOnlyField: true },
  ];

function FormRow({
  label,
  required,
  maxLength,
  currentLength,
  children,
}: {
  label: string;
  required?: boolean;
  maxLength: number;
  currentLength: number;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <label className="text-[0.75vw] font-medium text-torus-text">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      </div>
      {children}
    </div>
  );
}

export default function SchemaFieldModal({
  isOpen,
  onClose,
  editData,
  schemaId,
}: Props) {
  const [form, setForm] = useState<Record<string, string | any>>({});
  const [error, setError] = useState("");
  const isEdit = !!editData;
  const { mutate: create, isPending: isCreating } = useCreateSchemaField();
  const { mutate: update, isPending: isUpdating } = useUpdateSchemaField();
  const isPending = isCreating || isUpdating;
  const [searchField, setSearchField] = useState("");
  const [searchSchema, setSearchSchema] = useState("");
  const [searchDataType, setSearchDataType] = useState("");
  const { data: messageSchemaOptions, isPending: isMessageSchemaPending } =
    useSearchAllMessageSchemas({ search: searchSchema });
  const { data: schemaFieldOptions, isPending: isSchemaFieldPending } =
    useSearchAllSchemaFields({ search: searchField });
  const { data: schemaDataTypeOptions, isPending: isSchemaDataTypePending } =
    useSearchAllMessageDataTypes({ search: searchDataType });

  useEffect(() => {
    if (isOpen) {
      setForm(
        editData
          ? {
            name: editData.name ?? "",
            xml_tag: editData.xml_tag ?? "",
            sequence_order:
              editData.sequence_order != null
                ? Number(editData.sequence_order)
                : "",
            is_attribute: editData.is_attribute ? "true" : "false",
            is_choice: editData.is_choice ? "true" : "false",
            description: editData.description ?? "",
            min_occurs:
              editData.min_occurs != null ? Number(editData.min_occurs) : "",
            max_occurs:
              editData.max_occurs != null ? Number(editData.max_occurs) : "",
            parent_field_id: editData.parent_field_id ? Number(editData.parent_field_id) : "",
            sub_schema_id: editData.sub_schema_id ? Number(editData.sub_schema_id) : "",
            data_type_id: editData.data_type_id ? Number(editData.data_type_id) : "",
            attribute_use: editData.attribute_use ?? "",
            choice_group: editData.choice_group ?? "",
            default_value: editData.default_value ?? "",
            choice_ref_id: editData.choice_ref_id ? Number(editData.choice_ref_id) : "",
          }
          : { is_attribute: "false" },
      );
      setError("");
    }
  }, [isOpen, editData]);

  const set = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));


  const handleConfirm = () => {
    const errors: string[] = [];

    if (!form.name?.trim()) errors.push("Field Name is required");
    if (!form.xml_tag?.trim()) errors.push("XML Tag is required");
    if (!form.sequence_order) errors.push("Sequence Order is required");

    if ((form.name?.trim().length ?? 0) > 64)
      errors.push("Field Name must be ≤ 64 characters");
    if ((form.xml_tag?.trim().length ?? 0) > 64)
      errors.push("XML Tag must be ≤ 64 characters");
    if ((form.description?.trim().length ?? 0) > 128)
      errors.push("Description must be ≤ 128 characters");
    if (form.sequence_order && isNaN(Number(form.sequence_order)))
      errors.push("Sequence Order must be a number");

    if (errors.length) {
      setError(errors.join(" · "));
      return;
    }

    const payload: Record<string, any> = {
      name: form.name.trim(),
      xml_tag: form.xml_tag.trim(),
      sequence_order: Number(form.sequence_order),
      is_attribute: form.is_attribute === "true",
      is_choice: form.is_choice === "true",
    };
    if (isEdit) {
      update(
        { id: String(editData.tammsf_id), data: { ...form, ...payload } },
        { onSuccess: onClose },
      );
    } else {
      create({ ...form, ...payload, tamms_id: schemaId }, { onSuccess: onClose });
    }
  };

  return (
    <TorusModal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={isEdit ? "Edit Schema Field" : "Add Schema Field"}
      modelClassName="w-[50vw] max-h-[90vh] flex flex-col"
      bodyStyle="py-2 px-0 overflow-hidden" 
      confirmButton={isPending ? "Saving..." : isEdit ? "Update" : "Save"}
      cancelButton="Cancel"
      confirmButtonStyle="bg-torus-accent-color text-torus-accent-text-color"
      cancelButtonStyle="bg-torus-bg-card text-torus-text text-torus-md"
      onConfirm={handleConfirm}
      onCancel={onClose}
      conformBtnProps={{ isDisabled: isPending }}
      cancelButtonProps={{ isDisabled: isPending }}
      body={
        <div className="flex flex-col gap-4 px-[1vw] overflow-y-auto max-h-[65vh]"> 
          {error && (
            <p className="text-[0.7vw] text-red-500 bg-red-50 border border-red-200 rounded-md px-3 py-1.5">
              {error}
            </p>
          )}
          <div className="grid grid-cols-2 gap-[0.85vw]">
            {TEXT_FIELDS.map(({ key, label, required, maxLength, isNumberOnlyField }) => {
              const current = form[key]?.length ?? 0;
              if (key == "parent_field_id") {
                return (
                  <SearchableDropdown
                    selected={[form[key] ?? ""]}
                    setSelected={(v) => set(key, v[0] as string)}
                    selectionMode="single"
                    data={
                      schemaFieldOptions && schemaFieldOptions.data
                        ? schemaFieldOptions.data.map((f: any) => ({
                          key: f.tammsf_id,
                          label: f.name,
                        }))
                        : []
                    }
                    isLoading={isSchemaFieldPending}
                    search={searchField}
                    setSearch={setSearchField}
                    label="Parent Field"
                    placeholder="Select Field"
                    fontStyle="w-full text-torus-md flex justify-between px-1.5 gap-1 items-center whitespace-nowrap font-medium text-torus-text"
                  />
                );
              } else if (key == "sub_schema_id") {
                return (
                  <SearchableDropdown
                    selected={[form[key] ?? ""]}
                    setSelected={(v) => set(key, v[0] as string)}
                    selectionMode="single"
                    data={
                      messageSchemaOptions && messageSchemaOptions.data
                        ? messageSchemaOptions.data.map((s: any) => ({
                          key: s.tamms_id,
                          label: s.full_name,
                        }))
                        : []
                    }
                    isLoading={isMessageSchemaPending}
                    search={searchSchema}
                    setSearch={setSearchSchema}
                    label="Sub Schema"
                    placeholder="Select Schema"
                    fontStyle="w-full text-torus-md flex justify-between px-1.5 gap-1 items-center whitespace-nowrap font-medium text-torus-text"
                  />
                );
              } else if (key == "data_type_id") {
                return (
                  <SearchableDropdown
                    selected={[form[key] ?? ""]}
                    setSelected={(v) => set(key, v[0] as string)}
                    selectionMode="single"
                    data={
                      schemaDataTypeOptions && schemaDataTypeOptions.data
                        ? schemaDataTypeOptions.data.map((s: any) => ({
                          key: s.tammsdt_id,
                          label: s.name,
                        }))
                        : []
                    }
                    isLoading={isSchemaDataTypePending}
                    search={searchDataType}
                    setSearch={setSearchDataType}
                    label="Data Type"
                    placeholder="Select Data Type"
                    fontStyle="w-full text-torus-md flex justify-between px-1.5 gap-1 items-center whitespace-nowrap font-medium text-torus-text"
                  />
                );
              }
              return (
                <FormRow
                  key={key}
                  label={label}
                  required={required}
                  maxLength={maxLength}
                  currentLength={current}
                >
                  <TorusTextInput
                    value={form[key] ?? ""}
                    onChange={(v) => set(key, v)}
                    placeholder={label}
                    wrapperClass={`rounded-md bg-torus-bg-card border ${current > maxLength ? "border-red-400" : "border-torus-border-line"}`}
                    inputClassName="text-torus-md border-none"
                    isNumberOnlyField={isNumberOnlyField}
                  />
                </FormRow>
              );
            })}

            {/* Sequence Order */}
            <FormRow
              label="Sequence Order"
              required
              maxLength={999999}
              currentLength={0}
            >
              <TorusTextInput
                value={form.sequence_order ?? ""}
                onChange={(v) => set("sequence_order", v)}
                placeholder="Sequence Order"
                wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
                inputClassName="text-torus-md border-none"
                isNumberOnlyField={true}
              />
            </FormRow>

            {/* Is Choice */}
            <FormRow label="Is Choice" required maxLength={0} currentLength={0}>
              <TorusDropDown
                items={IS_ATTRIBUTE_ITEMS}
                selected={new Set([form.is_choice ?? "false"])}
                setSelected={(keys) =>
                  set("is_choice", String(keys[0] ?? "false"))
                }
                selectionMode="single"
                fontStyle="w-full text-torus-md flex justify-between px-1.5 gap-1 items-center whitespace-nowrap font-medium text-torus-text"
                title={
                  <>
                    <span
                      style={{ fontSize: "0.75vw", color: "var(--torus-text)" }}
                    >
                      {form.is_choice === "true" ? "Yes" : "No"}
                    </span>
                    <IoIosArrowDown
                      size={18}
                      className="text-torus-text-opacity-50"
                    />
                  </>
                }
                classNames={{
                  buttonClassName: `
                        w-full flex items-center justify-start bg-torus-bg-card 
                        border border-torus-border-line rounded-md px-1.5 py-[0.4vw]
                                    `,
                  popoverClassName: "mt-1",
                }}
              />
            </FormRow>

            {/* Is Attribute */}
            <FormRow
              label="Is Attribute"
              required
              maxLength={0}
              currentLength={0}
            >
              <TorusDropDown
                items={IS_ATTRIBUTE_ITEMS}
                selected={new Set([form.is_attribute ?? "false"])}
                setSelected={(keys) =>
                  set("is_attribute", String(keys[0] ?? "false"))
                }
                selectionMode="single"
                fontStyle="w-full text-torus-md flex justify-between px-1.5 gap-1 items-center whitespace-nowrap font-medium text-torus-text"
                title={
                  <>
                    <span
                      style={{ fontSize: "0.75vw", color: "var(--torus-text)" }}
                    >
                      {form.is_attribute === "true" ? "Yes" : "No"}
                    </span>
                    <IoIosArrowDown
                      size={18}
                      className="text-torus-text-opacity-50"
                    />
                  </>
                }
                classNames={{
                  buttonClassName: `
                                      w-full
                                      flex items-center
                                      justify-start
                                      bg-torus-bg-card 
                                      border 
                                      border-torus-border-line 
                                      rounded-md 
                                      px-1.5 py-[0.4vw]
                                    `,
                  popoverClassName: "mt-1",
                }}
              />
            </FormRow>
          </div>
        </div>
      }
    />
  );
}
