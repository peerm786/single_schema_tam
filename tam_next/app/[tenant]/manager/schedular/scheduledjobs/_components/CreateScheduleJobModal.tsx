"use client";

import { useEffect, useState } from "react";
import TorusModal from "@/components/modal";
import TorusTextInput from "@/components/textInput";
import TorusCheckBox from "@/components/checkbox";
import { Information_icon } from "@/app/[tenant]/constants/SVGApplications";
import JSONEditor from "@/components/jsonEditor";
import { Key } from "@react-types/shared";
import {
  SchedulerInfo,
  JobData,
  JobConfig,
  RetryConfig,
  JobStatus,
} from "@/lib/types/schedulerTypes";
import { IoIosArrowDown } from "react-icons/io";
import TorusDropDown from "@/components/dropdown";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import TemplateJobsDropDown from "./TemplateJobsDropdown";
import { Toast } from "@/components/Toast";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";
import { useTenant } from "@/app/[tenant]/TenantProvider";
import { useAppearanceStore } from "@/lib/store/appearance";

export const TIMEZONE_OPTIONS = [
  { key: "Asia/Kolkata", label: "India (IST) - Asia/Kolkata" },
  { key: "UTC", label: "UTC (Coordinated Universal Time)" },
  { key: "America/New_York", label: "USA Eastern - New York" },
  { key: "America/Chicago", label: "USA Central - Chicago" },
  { key: "America/Denver", label: "USA Mountain - Denver" },
  { key: "America/Los_Angeles", label: "USA Pacific - Los Angeles" },
  { key: "Europe/London", label: "UK - London" },
  { key: "Europe/Berlin", label: "Germany - Berlin" },
  { key: "Asia/Dubai", label: "UAE - Dubai" },
  { key: "Asia/Singapore", label: "Singapore" },
  { key: "Asia/Tokyo", label: "Japan - Tokyo" },
  { key: "Australia/Sydney", label: "Australia - Sydney" },
];

export interface CreateScheduledJobForm {
  name: string;
  schjt_id: number;
  timezone: string;
  status: JobStatus;
  timeout_ms: number;
  scheduler_info: SchedulerInfo;
  job_data: JobData;
  job_config: JobConfig;
  retry_config: RetryConfig;
  trs_created_date: string;
  trs_created_by: string;
  trs_modified_date: string;
  trs_modified_by: string | null;
  trs_process_id: string;
  trs_access_profile: string;
  trs_org_grp_code: string;
  trs_org_code: string;
  trs_role_grp_code: string;
  trs_role_code: string;
  trs_ps_grp_code: string;
  trs_ps_code: string;
  trs_sub_org_code: string;
  trs_sub_org_grp_code: string;
  trs_locked_by: string | null;
  trs_tenant_id: string;
  trs_app_code: string;
  trs_product_code: string;
}

function ModalRow({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 w-full">
      <div>
        <h1 className="text-[0.65vw] font-medium text-torus-text">{label}</h1>
        {description && (
          <p className="text-torus-sm text-torus-text-opacity-50">
            {description}
          </p>
        )}
      </div>
      <div className="w-full">{children}</div>
    </div>
  );
}

export default function CreateScheduleJobModal({
  isOpen,
  onOpenChange,
  handleCreate,
  mode = "create",
  initialData,
  isPending
}: {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  handleCreate: (data: CreateScheduledJobForm) => void;
  mode?: "create" | "edit";
  initialData?: any;
  isPending?:boolean
}) {
  const token = getCookie("token");
  const decoded = token ? decodeToken(token) : null;
  const loginId = decoded?.loginId ?? "";
  const now = new Date().toISOString();
  const tenant = useTenant();

  const { selectedAppCode } = useAppSelectorStore();

  const { selectedProductCode } = useProductSelectorStore();

  const defaultForm: CreateScheduledJobForm = {
    name: "",
    schjt_id: 0,
    timezone: "Asia/Kolkata",
    status: "ACTIVE",
    timeout_ms: 30000,

    scheduler_info: null as any,
    job_data: null as any,
    job_config: null as any,
    retry_config: null as any,

    trs_created_date: now,
    trs_created_by: loginId,
    trs_modified_date: now,
    trs_modified_by: null,

    trs_process_id: "",
    trs_access_profile: "",
    trs_org_grp_code: "",
    trs_org_code: "",
    trs_role_grp_code: "",
    trs_role_code: "",
    trs_ps_grp_code: "",
    trs_ps_code: "",
    trs_sub_org_code: "",
    trs_sub_org_grp_code: "",
    trs_locked_by: null,

    trs_tenant_id: tenant ?? "",
    trs_app_code: selectedAppCode ?? "",
    trs_product_code: selectedProductCode ?? "",
  };

  const [step, setStep] = useState(1);
  const [isReady, setIsReady] = useState(false);
  const [form, setForm] = useState<CreateScheduledJobForm>(defaultForm);
  const { fontSize } = useAppearanceStore();
  // Sync form when modal opens or initialData/mode changes
  useEffect(() => {
    if (!isOpen) {
      setIsReady(false); // reset when modal closes
      return;
    }

    if (mode === "edit" && initialData) {
      setForm({
        ...defaultForm,
        ...initialData,
      });
    } else {
      setForm(defaultForm);
    }

    setStep(1);

    // Defer rendering editors until after form state is committed
    const timer = setTimeout(() => setIsReady(true), 0);
    return () => clearTimeout(timer);
  }, [isOpen, initialData, mode]);

  // ── field helpers ────────────────────────────────────────────────────────

  const updateField = <K extends keyof CreateScheduledJobForm>(
    key: K,
    value: CreateScheduledJobForm[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleJsonChange = (key: keyof CreateScheduledJobForm, value: any) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  // ── step navigation ──────────────────────────────────────────────────────

  const handleNext = () => {
    if (step === 1 && !form.name.trim())
      return Toast("warning", "Name is required");
    if (step === 1 && !form.schjt_id)
      return Toast("warning", "Template is required");
    if (step < 3) setStep((prev) => prev + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep((prev) => prev - 1);
  };

  const handleSubmit = () => {
    handleCreate(form);
    onOpenChange(false);
    setStep(1);
  };

  const editorKey = `${mode}-${isOpen}-${initialData?.schsj_id ?? "new"}`;

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            {/* NAME */}
            <ModalRow label="Name">
              <TorusTextInput
                value={form.name}
                onChange={(val) => updateField("name", val)}
                placeholder="Enter job name"
                type="text"
                isClearable
                wrapperClass="rounded-md bg-torus-bg border bg-torus-bg-card border-torus-border-line"
                inputClassName="text-[0.7vw] text-torus-text border-none w-full"
                
              />
            </ModalRow>

            {/* TEMPLATE */}
            <ModalRow label="Template">
              <TemplateJobsDropDown
                selected={form.schjt_id != null ? [String(form.schjt_id)] : []}
                setSelectedKeys={(keys: Key[]) =>
                  updateField("schjt_id", Number(keys[0]))
                }
              />
            </ModalRow>

            {/* TIMEZONE */}
            <ModalRow label="Timezone">
              <TorusDropDown
                items={TIMEZONE_OPTIONS}
                selected={[form.timezone]}
                setSelected={(keys: Key[]) =>
                  updateField("timezone", String(keys[0]))
                }
                selectionMode="single"
                fontStyle="w-full text-torus-md flex justify-between px-1.5 gap-1 items-center whitespace-nowrap font-medium text-torus-text"
                title={
                  <>
                    <span className="text-torus-md text-torus-text">
                      {TIMEZONE_OPTIONS.find((o) => o.key === form.timezone)
                        ?.label || "Select Timezone"}
                    </span>
                    <IoIosArrowDown
                      size={18}
                      className="text-torus-text-opacity-50"
                    />
                  </>
                }
                classNames={{
                  buttonClassName: `
                                        w-full flex items-center justify-start 
                                        bg-torus-bg-card border border-torus-border-line 
                                        rounded-md px-1.5 py-2 text-torus-md text-torus-text
                                    `,
                  popoverClassName: "mt-1 bg-torus-bg",
                }}
              />
            </ModalRow>

            {/* TIMEOUT */}
            <ModalRow label="Timeout (ms)">
              <TorusTextInput
                value={String(form.timeout_ms)}
                onChange={(val) => updateField("timeout_ms", Number(val))}
                placeholder="30000"
                isClearable
                wrapperClass="rounded-md bg-torus-bg-card border border-torus-border-line"
                inputClassName="text-torus-md text-[0.7vw] text-torus-text border-none"
              />
            </ModalRow>
            
            {/* STATUS */}
            <ModalRow label="Status">
              <TorusDropDown
                items={[
                  { key: "ACTIVE", label: "Active" },
                  { key: "INACTIVE", label: "Inactive" },
                ]}
                selected={[form.status]}
                setSelected={(keys: Key[]) =>
                  updateField("status", String(keys[0]) as JobStatus)
                }
                selectionMode="single"
                fontStyle="w-full text-torus-md flex justify-between px-1.5 gap-1 items-center whitespace-nowrap font-medium text-torus-text"
                title={
                  <>
                    <span className="text-torus-md text-torus-text">
                      {form.status === "ACTIVE" ? "Active" : "Inactive"}
                    </span>
                    <IoIosArrowDown
                      size={18}
                      className="text-torus-text-opacity-50"
                    />
                  </>
                }
                classNames={{
                  buttonClassName: `
                                        w-full flex items-center justify-start 
                                        bg-torus-bg-card border border-torus-border-line 
                                        rounded-md px-1.5 py-2 text-torus-md text-torus-text
                                    `,
                  popoverClassName: "mt-1 bg-torus-bg",
                }}
              />
            </ModalRow>
            
            {/* QUICK TOGGLE */}
            <ModalRow label="Quick Toggle">
              <div className="flex items-center h-full pt-1">
                <TorusCheckBox
                  type="single"
                  label="Mark as Active"
                  value={form.status === "ACTIVE"}
                  className="text-torus-text"
                  onChange={(val) =>
                    updateField("status", val ? "ACTIVE" : "INACTIVE")
                  }
                />
              </div>
            </ModalRow>
          </div>
        );

      case 2:
        return (
          <div className="h-[60vh]">
            {!isReady ? (
              <div className="flex h-full items-center justify-center text-torus-text-opacity-50 text-torus-md">
                Loading...
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 h-full">
                <JSONEditor
                  key={`${editorKey}-scheduler`}
                  leftData={form.scheduler_info || {}}
                  setLeftData={(data: any) =>
                    handleJsonChange("scheduler_info", data)
                  }
                  needCompare={false}
                  showRaw={true}
                  title="Scheduler Info"
                />
                <JSONEditor
                  key={`${editorKey}-jobdata`}
                  leftData={form.job_data || {}}
                  setLeftData={(data: any) =>
                    handleJsonChange("job_data", data)
                  }
                  needCompare={false}
                  showRaw={true}
                  title="Job Data"
                />
              </div>
            )}
          </div>
        );

      case 3:
        return (
          <div className="h-[60vh]">
            {!isReady ? (
              <div className="flex h-full items-center justify-center text-torus-text-opacity-50 text-torus-md">
                Loading...
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 h-full">
                <JSONEditor
                  key={`${editorKey}-jobconfig`}
                  leftData={form.job_config || {}}
                  setLeftData={(data: any) =>
                    handleJsonChange("job_config", data)
                  }
                  needCompare={false}
                  showRaw={true}
                  title="Job Config"
                />
                <JSONEditor
                  key={`${editorKey}-retry`}
                  leftData={form.retry_config || {}}
                  setLeftData={(data: any) =>
                    handleJsonChange("retry_config", data)
                  }
                  needCompare={false}
                  showRaw={true}
                  title="Retry Config"
                />
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  const isEdit = mode === "edit";
  const confirmLabel = step === 3 ? (isEdit ? "Update" : "Create") : "Next";

  return (
    <TorusModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={isEdit ? "Edit Scheduled Job" : "Create Scheduled Job"}
      description={
        <div className="flex items-center gap-2 text-torus-md">
          <Information_icon className="w-4 h-4 text-torus-accent-color" />
          <span className="text-torus-md font-semibold text-torus-accent-color">
            Step {step} of 3
          </span>
        </div>
      }
      modelClassName="w-full max-w-[70vw]"
      bodyStyle="p-4 flex flex-col gap-4"
      body={renderStepContent()}
      cancelButton={step === 1 ? "Cancel" : "Back"}
      confirmButton={confirmLabel}
      onCancel={() => {
        if (step === 1) {
          onOpenChange(false);
        } else {
          handleBack();
        }
      }}
      onConfirm={() => {
        if (step === 3) {
          handleSubmit();
        } else {
          handleNext();
        }
      }}
      confirmButtonStyle="bg-torus-accent-color text-torus-accent-text-color"
      cancelButtonStyle="bg-torus-bg-card text-torus-text text-torus-md"
      descriptionStyle="bg-torus-accent-color/40 py-[0.55vw] text-torus-accent-text-color"
    />
  );
}
