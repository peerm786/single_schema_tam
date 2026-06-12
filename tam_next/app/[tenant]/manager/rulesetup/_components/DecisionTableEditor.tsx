"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import TorusTable, { TableColumn } from "@/components/TorusTable_v2";
import TorusTextInput from "@/components/textInput";
import { IoSearch } from "react-icons/io5";
import { Input } from "react-aria-components";

interface DecisionInput {
  id: string;
  name: string;
  field: string;
}

interface DecisionOutput {
  id: string;
  name: string;
  field: string;
}

interface DecisionRule {
  _id: string;
  [columnId: string]: string;
}

interface DecisionTableContent {
  inputs: DecisionInput[];
  outputs: DecisionOutput[];
  rules: DecisionRule[];
  hitPolicy?: string;
}

interface DecisionNode {
  id: string;
  name: string;
  type: "decisionTableNode";
  content: DecisionTableContent;
  position?: { x: number; y: number };
}

interface TableRow {
  id: string;
  values: Record<string, string>;
  _raw: DecisionRule;
}

interface DecisionTableEditorProps {
  ruleJson: any;
  onChange: (updatedRuleJson: any) => void;
  className?: string;
  readOnly: boolean;
}

function safeJsonParse(val: string): string {
  if (!val) return "";
  try {
    const parsed = JSON.parse(val);
    return typeof parsed === "string" ? parsed : JSON.stringify(parsed);
  } catch {
    return val;
  }
}

function safeJsonStringify(val: string): string {
  return JSON.stringify(val);
}

function extractDecisionNode(ruleJson: any): DecisionNode | null {
  if (!ruleJson || typeof ruleJson !== "object") return null;

  if (Array.isArray(ruleJson.nodes)) {
    const found = ruleJson.nodes.find(
      (n: any) => n.type === "decisionTableNode"
    );
    return (found as DecisionNode) ?? null;
  }

  if (ruleJson.data && typeof ruleJson.data === "object") {
    for (const entry of Object.values(ruleJson.data)) {
      const nodes: any[] = (entry as any)?.rule?.nodes ?? [];
      const found = nodes.find((n: any) => n.type === "decisionTableNode");
      if (found) return found as DecisionNode;
    }
  }

  return null;
}

function buildRows(
  rules: DecisionRule[],
  inputs: DecisionInput[],
  outputs: DecisionOutput[]
): TableRow[] {
  const allColumns = [...inputs, ...outputs];
  return rules.map((rule) => {
    const values: Record<string, string> = {};
    allColumns.forEach((col) => {
      values[col.id] = safeJsonParse(rule[col.id] ?? "");
    });
    return { id: rule._id, values, _raw: rule };
  });
}


export default function DecisionTableEditor({
  ruleJson,
  onChange,
  className = "",
  readOnly
}: DecisionTableEditorProps) {
  const decisionNode = useMemo(
    () => extractDecisionNode(ruleJson),
    [ruleJson]
  );

  const content: DecisionTableContent | null = decisionNode?.content ?? null;
  const inputs: DecisionInput[] = content?.inputs ?? [];
  const outputs: DecisionOutput[] = content?.outputs ?? [];

  const [rows, setRows] = useState<TableRow[]>([]);
  const [search, setSearch] = useState<string>("");
  const searchInputRef = React.useRef<HTMLInputElement>(null);


  useEffect(() => {
    if (!content || !inputs.length || !outputs.length) return;
    setRows(buildRows(content.rules, inputs, outputs));
  }, [JSON.stringify(content)]);

  const emitChange = useCallback(
    (updatedRows: TableRow[]) => {
      if (!decisionNode || !ruleJson) return;

      const updatedRules: DecisionRule[] = updatedRows.map((row) => {
        const updated: DecisionRule = { ...row._raw };
        Object.entries(row.values).forEach(([colId, val]) => {
          updated[colId] = safeJsonStringify(val);
        });
        return updated;
      });

      const cloned: any = JSON.parse(JSON.stringify(ruleJson));

      if (Array.isArray(cloned.nodes)) {
        const idx = cloned.nodes.findIndex(
          (n: any) => n.type === "decisionTableNode"
        );
        if (idx !== -1) cloned.nodes[idx].content.rules = updatedRules;
      }

      if (cloned.data && typeof cloned.data === "object") {
        for (const key of Object.keys(cloned.data)) {
          const nodeArr: any[] = cloned.data[key]?.rule?.nodes ?? [];
          const idx = nodeArr.findIndex(
            (n: any) => n.type === "decisionTableNode"
          );
          if (idx !== -1) {
            cloned.data[key].rule.nodes[idx].content.rules = updatedRules;
          }
        }
      }

      onChange(cloned);
    },
    [decisionNode, ruleJson, onChange]
  );

  const handleCellChange = useCallback(
    (rowId: string, columnId: string, value: string) => {
      setRows((prev) => {
        const updated = prev.map((r) =>
          r.id === rowId
            ? { ...r, values: { ...r.values, [columnId]: value } }
            : r
        );
        emitChange(updated);
        return updated;
      });
    },
    [emitChange]
  );


  if (!decisionNode) {
    return (
      <div style={emptyBoxStyle}>
        <span style={{ fontSize: "var(--torus-text-sm)", color: "var(--torus-text-opacity-50)" }}>
          No decision table node found in the rule JSON.
        </span>
      </div>
    );
  }

  if (!inputs.length || !outputs.length) {
    return (
      <div style={emptyBoxStyle}>
        <span style={{ fontSize: "var(--torus-text-sm)", color: "var(--torus-danger-color)" }}>
          Decision table is missing input or output column configuration.
        </span>
      </div>
    );
  }

  const columns: TableColumn<TableRow>[] = [

    {
      id: "__row__",
      label: "#",
      width: "3%",
      isRowHeader: true,
      renderCell: (_item: TableRow, index: number) => (
        <span
          style={{
            fontSize: "var(--torus-text-xs)",
            color: "var(--torus-text-opacity-30)",
          }}
        >
          {index + 1}
        </span>
      ),
    },

    ...inputs.map((input): TableColumn<TableRow> => ({
      id: input.id,
      label: input.name,
      renderHeader: () => (
        <HeaderCell label={input.name} fieldHint={input.field} kind="input" />
      ),
      renderCell: (item: TableRow, _index: number) => (
        <EditableCell
          value={item.values[input.id] ?? ""}
          onChange={(v) => handleCellChange(item.id, input.id, v)}
          placeholder={`${input.field}`}
          readOnly={readOnly ?? false}
        />
      ),
    })),

    ...outputs.map((output): TableColumn<TableRow> => ({
      id: output.id,
      label: output.name,
      renderHeader: () => (
        <HeaderCell label={output.name} fieldHint={output.field} kind="output" />
      ),
      renderCell: (item: TableRow, _index: number) => (
        <EditableCell
          value={item.values[output.id] ?? ""}
          onChange={(v) => handleCellChange(item.id, output.id, v)}
          placeholder={`${output.field}`}
          readOnly={readOnly ?? false}
        />
      ),
    })),
  ];

  const filteredRows = useMemo(() => {
    if (!search.trim()) return rows;

    const searchTerm = search.toLowerCase();

    return rows.filter((row) =>
      Object.values(row.values).some((value) =>
        String(value).toLowerCase().includes(searchTerm)
      )
    );
  }, [rows, search]);

  return (
    <div
      className={className}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "0.5rem",
        width: "100%",
        height: "100%",
        overflow: "hidden",
      }}
    >
      {/* Meta bar */}
      <div style={metaBarStyle}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ fontSize: "var(--torus-text-sm)", fontWeight: 600, color: "var(--torus-text)" }}>
            {decisionNode.name}
          </span>
          <span style={{ ...badgeStyle, color: "var(--torus-accent-color)", borderColor: "var(--torus-accent-color)" }}>
            {inputs.length} {inputs.length === 1 ? "input" : "inputs"}
          </span>
          <span style={{ ...badgeStyle, color: "var(--torus-text-opacity-50)" }}>
            {outputs.length} {outputs.length === 1 ? "output" : "outputs"}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <div className="flex items-center gap-2 px-[0.65vw] rounded-lg bg-torus-bg-card border border-torus-border-line transition-all duration-200 focus-within:border-torus-accent-color focus-within:ring-1 focus-within:ring-torus-accent-color">
            <IoSearch
              size={'1vw'}
              className="text-torus-text-opacity-50 shrink-0"
            />
            <Input
              type="text"
              placeholder="Search rules..."
              defaultValue={search}
              ref={searchInputRef}
              onChange={(e) => {
                if (!e.target.value) {
                  setSearch('')
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const input = e.currentTarget;
                  setSearch((e.target as HTMLInputElement).value);
                  input.blur();
                }
              }}
              className="bg-transparent outline-none border-none text-[0.73vw] text-torus-text"
            />
          </div>
          <span style={badgeStyle}>
            {rows.length} {rows.length === 1 ? "rule" : "rules"}
          </span>
        </div>
      </div>


      {(inputs.length > 1 || outputs.length > 1) && (
        <div
          style={{
            display: "grid",

            gridTemplateColumns: `3% repeat(${inputs.length}, 1fr) repeat(${outputs.length}, 1fr)`,
            gap: "0",
            flexShrink: 0,
            paddingInline: "0.25rem",
          }}
        >

          <div></div>

          <div
            style={{
              ...groupLabelStyle,
              gridColumn: `span ${inputs.length}`,
              borderBottom: "2px solid var(--torus-accent-color)",
              color: "var(--torus-accent-color)",
            }}
          >
            Inputs
          </div>

          <div
            style={{
              ...groupLabelStyle,
              gridColumn: `span ${outputs.length}`,
              borderBottom: "2px solid var(--torus-text-opacity-30)",
              color: "var(--torus-text-opacity-50)",
            }}
          >
            Outputs
          </div>
        </div>
      )}

      <div style={{ flex: 1, minHeight: 0, overflow: "auto" }}>
        <TorusTable<TableRow>
          data={filteredRows}
          columns={columns}
          tableLayout="auto"
          stickyHeader
          dense={false}
          emptyMessage="No rules defined in this decision table."
          tableClassName="w-full"
          cellClassName="align-top"
        />
      </div>
    </div>
  );
}

function EditableCell({
  value,
  onChange,
  placeholder,
  readOnly
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  readOnly: boolean;
}) {
  return (
    <TorusTextInput
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      wrapperClass="w-full"
      inputClassName="text-[length:var(--torus-text-sm)] border-none bg-transparent focus:bg-[var(--torus-bg-card)] rounded px-1 py-0.5 w-full"
      isDisabled={readOnly}
    />
  );
}

function HeaderCell({
  label,
  fieldHint,
  kind,
}: {
  label: string;
  fieldHint: string;
  kind: "input" | "output";
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.1rem" }}>
      <span
        style={{
          fontSize: "var(--torus-text-sm)",
          fontWeight: 500,
          color:
            kind === "input"
              ? "var(--torus-accent-color)"
              : "var(--torus-text)",
        }}
      >
        {label}
      </span>
      {fieldHint && (
        <span
          style={{
            fontSize: "var(--torus-text-xs)",
            color: "var(--torus-text-opacity-30)",
            fontFamily: "monospace",
          }}
        >
          {fieldHint}
        </span>
      )}
    </div>
  );
}

const emptyBoxStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "2rem",
  border: "1px solid var(--torus-border-line)",
  borderRadius: "0.5rem",
  backgroundColor: "var(--torus-bg-card)",
};

const metaBarStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "0.375rem 0.75rem",
  borderRadius: "0.375rem",
  backgroundColor: "var(--torus-bg-card)",
  border: "1px solid var(--torus-border-line)",
  flexShrink: 0,
};

const badgeStyle: React.CSSProperties = {
  fontSize: "var(--torus-text-xs)",
  color: "var(--torus-text-opacity-50)",
  backgroundColor: "var(--torus-bg)",
  border: "1px solid var(--torus-border-line)",
  borderRadius: "0.25rem",
  padding: "0.1rem 0.4rem",
  whiteSpace: "nowrap" as const,
};

const groupLabelStyle: React.CSSProperties = {
  fontSize: "var(--torus-text-xs)",
  fontWeight: 500,
  textAlign: "center" as const,
  paddingBottom: "0.2rem",
  letterSpacing: "0.03em",
};