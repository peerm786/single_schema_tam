import { TableColumn } from "@/components/TorusTable_v2";

export type MessageSchemaRegistry = {
    tammsr_id: string;
    short_name: string;
    full_name: string;
    schema_definition: string;
};

export const MessageSchemaRegistryColumns: TableColumn<MessageSchemaRegistry>[] = [
    {
        id: "short_name",
        label: "Short Name",
        isRowHeader: true,
    },
    {
        id: "full_name",
        label: "Full Name",
    },
    {
        id: "schema_definition",
        label: "Schema Definition",
    },
];