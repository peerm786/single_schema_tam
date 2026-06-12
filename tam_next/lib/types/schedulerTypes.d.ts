export interface ScheduledJob {
  schsj_id: number;
  name: string;

  scheduler_info: SchedulerInfo;
  timezone: string;

  job_data: JobData;

  status: "ACTIVE" | "INACTIVE" | string;

  notification_info: any | null;

  job_config: JobConfig;

  retry_config: RetryConfig;

  timeout_ms: number;

  schjt_id: number;

  trs_created_date: string;
  trs_created_by: string;

  trs_modified_date: string;
  trs_modified_by: string | null;

  trs_next_status: string | null;
  trs_status: string | null;

  trs_process_id: string | null;
  trs_access_profile: string | null;

  trs_org_grp_code: string | null;
  trs_org_code: string | null;

  trs_role_grp_code: string | null;
  trs_role_code: string | null;

  trs_ps_grp_code: string | null;
  trs_ps_code: string | null;

  trs_sub_org_code: string | null;
  trs_sub_org_grp_code: string | null;

  trs_app_code: string | null;

  trs_locked_by: string | null;
}


export interface SchedulerInfo {
  frequency: number;
  frequency_type: "SECS" | "MINS" | "HOURS" | "DAYS" | string;

  job_start_date: string;
  job_end_date: string;

  run_category: "OnDemand" | "Scheduled" | string;

  thread_count: number;
}

export interface JobData {
  reportType: string;
}

export interface JobConfig {
  url: string;
  method: "GET" | "POST" | "PUT" | "DELETE" | string;

  headers: Record<string, string>;
}

export interface RetryConfig {
  backoff: BackoffConfig;
  attempts: number;
}

export interface BackoffConfig {
  type: "exponential" | "fixed" | string;
  delay: number;
}

export type JobStatus = "ACTIVE" | "INACTIVE" | "FAILED" | "PAUSED";

export interface JobTemplateForm {
  name: string;
  description: string;
  job_type: string;
  is_active: boolean;
  trs_created_by: string;
}