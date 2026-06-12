import { TableColumn } from "@/components/TorusTable_v2";

type Setup = {
  ss_id: number;
  setup_code: string;
  interface_product: string;
  category: string;
  sub_category: string;
  purpose: string;
  setup_value: any[];
  parent_setup_code: string | null;
};

export const SystemSetupcolumns: TableColumn<Setup>[] = [
  {
    id: "ss_id",
    label: "ID",
    isRowHeader: true,
  },
  {
    id: "setup_code",
    label: "Setup Code",
    renderCell: (row: Setup) => {
      const maxLength = 20; // max characters to show
      const truncated = row.setup_code.length > maxLength
        ? row.setup_code.slice(0, maxLength) + "…"
        : row.setup_code;
      return <span title={row.setup_code}>{truncated}</span>;
    },
  },
  {
    id: "interface_product",
    label: "Interface Product",
  },
  {
    id: "category",
    label: "Category",
  },
  {
    id: "sub_category",
    label: "Sub Category",
  },
  {
    id: "purpose",
    label: "Purpose",
  },
  {
    id: "parent_setup_code",
    label: "Parent Setup",
    renderCell: (item) =>
      item.parent_setup_code ? item.parent_setup_code : "-",
  },
];