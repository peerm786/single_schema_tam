"use client";

import React, { useMemo } from "react";
import TorusTextInput from "@/components/textInput";
import { Skeleton } from "@/components/Skeleton";
import DecisionTableEditor from "./DecisionTableEditor";

interface RuleSetupFormProps {
  form: {
    rule_name: string;
    rule_version: string;
    rule_type: string;
    rule_key: string;
    rule_json: any;
  };
  onFieldChange: (key: string, value: any) => void;
  readOnly?: boolean;
}

function hasDecisionTableNode(ruleJson: any): boolean {
  if (!ruleJson || typeof ruleJson !== "object") return false;

  if (Array.isArray(ruleJson.nodes)) {
    return ruleJson.nodes.some((n: any) => n.type === "decisionTableNode");
  }
  if (ruleJson.data && typeof ruleJson.data === "object") {
    return Object.values(ruleJson.data).some((entry: any) =>
      Array.isArray(entry?.rule?.nodes) &&
      entry.rule.nodes.some((n: any) => n.type === "decisionTableNode")
    );
  }

  return false;
}

function parseRuleJson(ruleJson: any): any {
  if (typeof ruleJson === "string") {
    try { return JSON.parse(ruleJson); } catch { return null; }
  }
  return ruleJson ?? null;
}

export default function RuleSetupForm({ form, onFieldChange, readOnly }: RuleSetupFormProps) {
  const parsedJson = useMemo(() => parseRuleJson(form.rule_json), [form.rule_json]);
  const isDecisionTable = useMemo(() => hasDecisionTableNode(parsedJson), [parsedJson]);

  return (
    <div className="w-full h-full bg-torus-bg p-6 rounded-lg flex flex-col gap-5">

      <div className="grid grid-cols-2 gap-[0.85vw]">

        <ModalRow label="Rule Name">
          <TorusTextInput
            value={form.rule_name}
            onChange={(v) => onFieldChange("rule_name", v)}
            placeholder="Enter rule name"
            isDisabled
            wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
            inputClassName="text-torus-md border-none"
          />
        </ModalRow>

        <ModalRow label="Rule Version">
          <TorusTextInput
            value={form.rule_version}
            onChange={(v) => onFieldChange("rule_version", v)}
            placeholder="1.0"
            isDisabled
            wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
            inputClassName="text-torus-md border-none"
          />
        </ModalRow>

        <ModalRow label="Rule Type">
          <TorusTextInput
            value={form.rule_type}
            onChange={(v) => onFieldChange("rule_type", v)}
            placeholder="Validation / Process / Decision"
            isDisabled
            wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
            inputClassName="text-torus-md border-none"
          />
        </ModalRow>

        <ModalRow label="Rule Key">
          <TorusTextInput
            value={form.rule_key}
            onChange={(v) => onFieldChange("rule_key", v)}
            placeholder="RULE_001"
            isDisabled
            wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
            inputClassName="text-torus-md border-none"
          />
        </ModalRow>

      </div>

      <ModalRow label="Rule JSON">
        {isDecisionTable && parsedJson ? (
          <div
            style={{
              border: "1px solid var(--torus-border-line)",
              borderRadius: "0.5rem",
              backgroundColor: "var(--torus-bg-card)",
              overflow: "scroll",
              minHeight: "45vh",
              maxHeight: "50vh",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <DecisionTableEditor
              ruleJson={parsedJson}
              onChange={(updatedJson) => onFieldChange("rule_json", updatedJson)}
              className="p-3 flex-1 min-h-0"
              readOnly={readOnly ?? false}
            />
          </div>
        ) : (
          <textarea
            value={
              typeof form.rule_json === "string"
                ? form.rule_json
                : JSON.stringify(form.rule_json, null, 2)
            }
            onChange={(e) => onFieldChange("rule_json", e.target.value)}
            className="
              w-full h-55
              bg-torus-bg-card
              border border-torus-border-line
              rounded-md
              p-3
              text-torus-sm
              outline-none
              font-mono
            "
            placeholder="Enter JSON rule configuration"
          />
        )}
      </ModalRow>

    </div>
  );
}

function ModalRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 w-full">
      <h1 className="text-torus-md font-medium text-torus-text">{label}</h1>
      {children}
    </div>
  );
}


export function RuleSetupFormSkeleton() {
  return (
    <div className="w-full bg-torus-bg p-6 rounded-lg">

      <div className="grid grid-cols-2 gap-[0.85vw]">
        <SkeletonField />
        <SkeletonField />
        <SkeletonField />
        <SkeletonField />
      </div>

      <div className="mt-5">
        <div className="flex flex-col gap-2 w-full">
          <Skeleton width="20%" height={14} />
          <Skeleton height={220} className="rounded-md bg-torus-bg-card" />
        </div>
      </div>

    </div>
  );
}

function SkeletonField() {
  return (
    <div className="flex flex-col gap-2 w-full">
      <Skeleton width="30%" height={14} />
      <Skeleton height={38} className="rounded-md bg-torus-bg-card border border-torus-border-line" />
    </div>
  );
}