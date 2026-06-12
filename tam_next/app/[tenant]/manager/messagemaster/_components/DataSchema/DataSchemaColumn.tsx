import { TableColumn } from "@/components/TorusTable_v2";

export type DataSchema = {
    tampds_id: string;
    schema_code: string;
    schema_name: string;
    schema_json: string;
    schema_condition: string | null;
    trs_created_date: string | null;
    trs_modified_date: string | null;
};

export const DataSchemaColumns: TableColumn<DataSchema>[] = [
    {
        id: "schema_code",
        label: "Schema Code",
        isRowHeader: true,
    },
    {
        id: "schema_name",
        label: "Schema Name",
    },
    {
        id: "schema_json",
        label: "Schema JSON",
        renderCell: (item) =>
            item.schema_json ? (
                <span className="text-[0.7vw] text-torus-text-opacity-50 truncate max-w-50 block">
                    {JSON.stringify(item.schema_json)}
                </span>
            ) : "—",
    },
    {
        id: "schema_condition",
        label: "Schema Condition",
    },
    {
        id: "trs_created_date",
        label: "Created At",
        renderCell: (item) => typeof item.trs_created_date == "string" ? item.trs_created_date : "-",
    },
    {
        id: "trs_modified_date",
        label: "Modified At",
        renderCell: (item) => typeof item.trs_modified_date == "string" ? item.trs_modified_date : "-",
    },
];

export const DataSchemaDataTypeColumns: TableColumn<DataSchema>[] = [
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