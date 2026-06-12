import { TableColumn } from "@/components/TorusTable_v2";

interface Communication {
  contact_email: string;
}

export const columnsForEmail: TableColumn<Communication>[] = [
  {
    id: "contact_email",
    label: "Contact Email",
    isRowHeader: true,
  }
];

export const columnsForSMS: TableColumn<Communication>[] = [
  {
    id: "contact_number",
    label: "Contact Number",
    isRowHeader: true,
  }
];
