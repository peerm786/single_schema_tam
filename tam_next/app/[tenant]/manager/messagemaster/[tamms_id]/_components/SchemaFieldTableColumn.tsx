import { TableColumn } from "@/components/TorusTable_v2";

export type SchemaField = {
  tammsf_id: string;
  tamms_id: string;
  name: string;
  xml_tag: string;
  is_attribute: boolean;
  sequence_order: number;
  min_occurs: number | null;
  max_occurs: number | null;
  description: string | null;
};

export const schemaFieldColumns: TableColumn<SchemaField>[] = [
  {
    id: "name",
    label: "Field Name",
    isRowHeader: true,
    renderCell: (item) =>
      item.name ? (
        <span className="text-[0.7vw] text-torus-text truncate max-w-[200px] block">
          {item.name}
        </span>
      ) : ""
  },
  {
    id: "xml_tag",
    label: "XML Tag",
  },
  {
    id: "is_attribute",
    label: "Is Attribute",
    renderCell: (item) => (item.is_attribute ? "Yes" : "No"),
  },
  {
    id: "sequence_order",
    label: "Sequence",
  },
  {
    id: "min_occurs",
    label: "Min Occurs",
    renderCell: (item) => (item.min_occurs != null ? String(item.min_occurs) : "-"),
  },
  {
    id: "max_occurs",
    label: "Max Occurs",
    renderCell: (item) => (item.max_occurs != null ? String(item.max_occurs) : "-"),
  },
  {
    id: "description",
    label: "Description",
    renderCell: (item) =>
      item.description ? (
        <span className="text-[0.7vw] text-torus-text truncate max-w-[200px] block">
          {item.description}
        </span>
      ) : ""
  },
];
