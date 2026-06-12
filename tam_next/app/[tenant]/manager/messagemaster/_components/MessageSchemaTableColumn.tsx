import { TableColumn } from "@/components/TorusTable_v2";

export type MessageSchema = {
  tamms_id: string;
  short_name: string;
  schema_type: string;
  full_name: string;
  xml_root_tag: string | null;
  iso_version: string | null;
  description: string | null;
};

export const messageSchemaColumns: TableColumn<MessageSchema>[] = [
  {
    id: "short_name",
    label: "Action Short Name",
    isRowHeader: true,
  },
  {
    id: "schema_type",
    label: "Schema Type",
  },
  {
    id: "full_name",
    label: "Full Name",
  },
  {
    id: "xml_root_tag",
    label: "XML Root Tag",
    renderCell: (item) => item.xml_root_tag ?? "-",
  },
  {
    id: "iso_version",
    label: "ISO Version",
    renderCell: (item) => item.iso_version ?? "-",
  },
  {
    id: "description",
    label: "Description",
    renderCell: (item) => item.description ?? "-",
  },
];

export const messageSchemaDataTypeColumns: TableColumn<MessageSchema>[] = [
  {
    id: "name",
    label: "Name",
    isRowHeader: true,
  },
  {
    id: "base_type",
    label: "Base Type",
  },
  {
    id: "pattern",
    label: "Pattern",
  },
  {
    id: "min_length",
    label: "Min Length",
  },
  {
    id: "max_length",
    label: "Max Length",
  },
  {
    id: "is_system",
    label: "Is System",
  },
];