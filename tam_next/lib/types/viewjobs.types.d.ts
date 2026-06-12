export interface JobLog {
  schjl_id: number;
  schsj_id: number;
  status: string;
  error_msg: string | null;
  last_run_at: string | null;

  trs_created_date: string | null;
  trs_created_by: string | null;
  trs_modified_date: string | null;
  trs_modified_by: string | null;

  sch_job_thread_log?: {
    schjtl_id: number;
    bullmq_job_id: string;
    status: string;
    started_at: string | null;
    completed_at: string | null;
    duration_ms: number | null;
    attempt_number: number;
  }[];
}