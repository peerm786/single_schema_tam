import { job_type_sch_job_template } from "../entity/sch_job_template.entity";

export class UpdateJobTemplateDto {
  name?: string;
  description?: string;
  job_type?: job_type_sch_job_template;
  is_active?: boolean;

  trs_modified_by?: string;
}

export { job_type_sch_job_template };
