"use client";
import { TableColumn } from "@/components/TorusTable_v2";

export type Rule = {
  rule_id: number;
  rule_name: string;
  rule_version: string;
  rule_type: string;
  rule_key: string;
  rule_json: any;
};

export const RuleSetupColumns: TableColumn<Rule>[] = [
  {
    id: "rule_id",
    label: "ID",
    isRowHeader: true,
  },
  {
    id: "rule_name",
    label: "Rule Name",
    renderCell: (row: Rule) => {
      const maxLength = 20; // max characters to show
      const truncated = row.rule_name.length > maxLength
        ? row.rule_name.slice(0, maxLength) + "…"
        : row.rule_name;
      return <span title={row.rule_name}>{truncated}</span>;
    },
  },
  {
    id: "rule_version",
    label: "Version",
  },
  {
    id: "rule_type",
    label: "Type",
  },
  {
    id: "rule_key",
    label: "Rule Key",
    renderCell: (row: Rule) => {
      const maxLength = 20; // max characters to show
      const truncated = row.rule_key.length > maxLength
        ? row.rule_key.slice(0, maxLength) + "…"
        : row.rule_key;
      return <span title={row.rule_key}>{truncated}</span>;
    },
  },
];