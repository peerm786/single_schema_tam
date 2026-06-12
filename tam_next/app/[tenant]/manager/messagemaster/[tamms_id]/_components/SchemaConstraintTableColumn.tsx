import { TableColumn } from "@/components/TorusTable_v2";

export type SchemaConstraint = {
  tammsc_id: string;
  field_id: string;
  type: string;
  value: string | null;
};

export const schemaConstraintColumns: TableColumn<SchemaConstraint>[] = [
  {
    id: "type",
    label: "Type",
    isRowHeader: true,
  },
  {
    id: "value",
    label: "Value",
    renderCell: (item) => item.value ?? "-",
  },
  {
    id: "field_id",
    label: "Field ID",
  },
];
