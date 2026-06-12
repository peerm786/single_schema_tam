export const TABLES = [
  "tam_app_deploy_dtl", //app_deploy_detail
  "tam_cdc_approval_process", //"checkApproval",
  "tam_flow",
  "tam_step",
  "tam_process",
  "tam_handler",
  "tam_interface",
  "tam_system_setup",
  "tam_rule_setup",
  "tam_communication_template",
  "tam_sch_job_template",
  "tam_sch_scheduled_job"
] as const;

export type TableName = typeof TABLES[number];

// optional: ID column mapping
export const TABLE_ID_MAP: Record<TableName, string> = {
  tam_app_deploy_dtl: "deploy_id",
  tam_cdc_approval_process: "approval_id",
  tam_flow: "f_id",
  tam_step: "s_id",
  tam_process: "p_id",
  tam_handler: "h_id",
  tam_interface: "i_id",
  tam_system_setup: "ss_id",
  tam_rule_setup: "rule_id",
  tam_communication_template: "ct_id",
  tam_sch_job_template: "schjt_id",
  tam_sch_scheduled_job: "schsj_id"
};

// Helper to serialize raw query results — handles Date objects and BigInt
export function serializeRawResult(rows: any[]): any[] {
  return rows.map(row =>
    Object.fromEntries(
      Object.entries(row).map(([key, value]) => {
        if (value instanceof Date) {
          return [key, isNaN(value.getTime()) ? null : value.toISOString()];
        }
        if (typeof value === 'bigint') {
          return [key, Number(value)];
        }
        return [key, value];
      })
    )
  );
}

type ParsedCompositeKey = {
  CK?: string;
  FNGK?: string;
  FNK?: string;
  CATK?: string;
  AFGK?: string;
  AFK?: string;
  AFVK?: string;
  AFSK?: string;
};


export function parseCompositeKey(key: string): ParsedCompositeKey {
  const parts = key.split(":");

  const result: ParsedCompositeKey = {};

  for (let i = 0; i < parts.length - 1; i += 2) {
    const current = parts[i] as keyof ParsedCompositeKey;
    const next = parts[i + 1];

    if (next !== undefined && current !== "AFSK") {
      result[current] = next;
    }
  }

  // last standalone value
  result.AFSK = parts[parts.length - 1];

  return result;
}