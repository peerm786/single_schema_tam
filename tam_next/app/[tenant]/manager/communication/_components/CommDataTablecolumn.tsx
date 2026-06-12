import { TableColumn } from "@/components/TorusTable_v2";

interface Communication {
  template_name: string;
}

export const columns: TableColumn<Communication>[] = [
  {
    id: "template_name",
    label: "Template Name",
    isRowHeader: true,
  }
];
