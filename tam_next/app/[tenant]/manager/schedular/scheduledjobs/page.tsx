"use client";
import {
  PlusIcon,
  StartAllJobs,
  StopAllJobsIcon,
} from "@/app/[tenant]/constants/SVGApplications";
import TorusButton from "@/components/button";
import { Toast } from "@/components/Toast";
import {
  useCreateSchJob,
  useDeleteSchJob,
  useGetAllSchJob,
  useJobAction,
  useStopAllJobs,
  useUpdateSchJob,
} from "@/lib/query/schedular/scheduledjobs/scheduledjobs.query";
import { useState } from "react";
import { Input, SearchField } from "react-aria-components";
import { IoSearchOutline } from "react-icons/io5";
import CreateScheduleJobModal from "./_components/CreateScheduleJobModal";
import { getLatestLogStatus } from "./_components/ScheduledjobsColumns";
import ScheduledJobsDataTable from "./_components/ScheduledjobsDataTable";
import { Pagination } from "@/components/Pagination";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";
import { useTenant } from "@/app/[tenant]/TenantProvider";

const PAGE_LIMIT = 10;

const Page = () => {
  const tenant = useTenant()
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [selectedKeys, setSelectedKeys] = useState<Set<number>>(new Set());
  const [isOpen, setIsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editRow, setEditRow] = useState<any>(null);

  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const app = selectedAppCode ?? "";
  const isAppSelected = !!app;

  // const createSchJob = useCreateSchJob();
  const { mutate: createMutate, isPending: isCreating } = useCreateSchJob();
  // const updateSchJob = useUpdateSchJob();
  const { mutate: updateMutate, isPending: isUpdating } = useUpdateSchJob();
  const isPending = isCreating || isUpdating;
  const deleteSchJob = useDeleteSchJob();
  const { mutate: doAction, isPending: isActionPending } = useJobAction();
  const { mutate: doStopAll, isPending: isStopAllPending } = useStopAllJobs();

  const { data: jobsResponse, isLoading } = useGetAllSchJob({
    tableName: "tam_sch_scheduled_job",
    search: searchTerm,
    page,
    limit: PAGE_LIMIT,
    appCode: selectedAppCode as string | undefined,
    product: selectedProductCode as string | undefined,
  });

  // ✅ Destructure from the fixed select shape
  const jobsData = jobsResponse?.data ?? [];
  const totalPages = jobsResponse?.totalPages ?? 1;

  const handleEdit = (row: any) => {
    setEditRow(row);
    setIsEditOpen(true);
  };

  const handleDelete = (id: number) => {
    deleteSchJob.mutate({ id, tenant });
  };

  const handleStartSelected = () => {
    const selectedIds = Array.from(selectedKeys).map(Number);
    const alreadyActiveIds: number[] = [];
    const idsToStart: number[] = [];

    jobsData.forEach((job: any) => {
      if (selectedIds.includes(job.schsj_id)) {
        const status = getLatestLogStatus(job.sch_job_log);
        if (status === "ACTIVE") alreadyActiveIds.push(job.schsj_id);
        else idsToStart.push(job.schsj_id);
      }
    });

    setSelectedKeys(new Set());

    if (alreadyActiveIds.length > 0)
      Toast("error", `Job(s) ${alreadyActiveIds.join(", ")} already running`);

    if (idsToStart.length === 0) return;

    doAction({
      tenant,
      body: {
        scheduledJobId: idsToStart.length === 1
          ? String(idsToStart[0])           // ✅ single → string
          : idsToStart.map(String),          // ✅ array → string[]
        action: "START",
      },
    });
  };

  const handleStopAll = () => {
    doStopAll(tenant);
  };

  return (
    <div className="flex flex-col gap-[3vh] w-full h-full">
      {/* Header */}
      <div className="flex w-full justify-between items-center">
        <h1 className="text-[1vw] text-torus-text font-bold">Scheduler Jobs</h1>

        <div className="flex items-center gap-[.5vw]">
          <SearchField className="flex flex-1 min-w-[16vw] items-center gap-2 bg-torus-bg-card border border-torus-border-line rounded-md px-3 py-[0.5vw]">
            <IoSearchOutline className="text-torus-text-opacity-50 shrink-0 size-[0.9vw]" />
            <Input
              placeholder="Search"
              className="bg-transparent outline-none w-full text-torus-text text-torus-md placeholder:text-torus-text-opacity-50"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)} // ✅ was uncontrolled
            />
          </SearchField>

          <TorusButton
            // isDisabled={!isAppSelected}
            startContent={
              <StartAllJobs
                height="1vw"
                width="1vw"
                stroke="var(--torus-accent-text-color)"
              />
            }
            buttonClassName={`bg-torus-accent-color py-[.2vw] border border-torus-border-line flex items-center ${selectedKeys.size === 0 || isActionPending ? "opacity-50 cursor-not-allowed" : ""}`}
            isDisabled={
              selectedKeys.size === 0 || isActionPending || !isAppSelected
            }
            onPress={handleStartSelected}
            Children={
              <span className="text-torus-md whitespace-nowrap text-torus-accent-text-color">
                Start selected jobs
              </span>
            }
          />

          <TorusButton
            startContent={
              <StopAllJobsIcon
                height="1vw"
                width="1vw"
                stroke="var(--torus-text)"
              />
            }
            buttonClassName={`bg-torus-bg-card border py-[.2vw] border-torus-border-line flex items-center ${isStopAllPending ? "opacity-50 cursor-not-allowed" : ""}`}
            isDisabled={isStopAllPending || !isAppSelected}
            onPress={handleStopAll}
            Children={
              <span className="text-torus-md whitespace-nowrap text-torus-text">
                Stop all jobs
              </span>
            }
          />

          <TorusButton
            isDisabled={!isAppSelected}
            // buttonClassName="bg-torus-bg-card border border-torus-border-line flex items-center"
            buttonClassName={`px-[.5vw] py-[1vh] bg-torus-accent-color border border-torus-border-line
                ${!isAppSelected ? "opacity-50 cursor-not-allowed" : ""}
              `}
            onPress={() => setIsOpen(true)}
            Children={
              <PlusIcon
                height="1vw"
                width="1vw"
                fill="var(--torus-accent-text-color)"
              />
            }
          />
        </div>
      </div>

      <div className="flex-1 overflow-hidden mt-2">
        <ScheduledJobsDataTable
          data={jobsData}
          isLoading={isLoading}
          selectedKeys={selectedKeys}
          setSelectedKeys={setSelectedKeys}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      {/* CREATE modal */}
      <CreateScheduleJobModal
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        mode="create"
        handleCreate={(data) => {
          createMutate(data, {
            onSuccess: () => setIsOpen(false),
          });
        }}
      />

      {/* ✅ EDIT modal — was completely missing from JSX */}
      <CreateScheduleJobModal
        isOpen={isEditOpen}
        onOpenChange={setIsEditOpen}
        mode="edit"
        initialData={editRow}
        handleCreate={(data: any) => {
          const { id, ...rest } = data;

          updateMutate(
            {
              id: editRow?.schsj_id,
              body: rest,
              remarks: rest?.remarks || "",
            },
            {
              onSuccess: () => {
                setIsEditOpen(false);
              },
            },
          );
        }}
        isPending={isPending}
      />

      <div className="flex justify-center py-3">
        <Pagination
          currentPage={page}
          setCurrentPage={setPage}
          totalPages={totalPages}
        />
      </div>
    </div>
  );
};

export default Page;
