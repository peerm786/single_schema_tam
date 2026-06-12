"use client";

import { getCookie } from "@/lib/utils/cookiemgmt";
import { useState } from "react";
import TemplateScheduledJobsDataTable from "./_components/TemplateScheduledjobsDataTable";

import {
  useCreateSchJobTemplate,
  useDeleteSchJobTemplate,
  useGetAllSchJobTemplate,
  useUpdateSchJobTemplate,
} from "@/lib/query/schedular/templatejobs/templatejobs.query";

import { PlusIcon } from "@/app/[tenant]/constants/SVGApplications";
import TorusButton from "@/components/button";
import { Pagination } from "@/components/Pagination";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";
import { Input, SearchField } from "react-aria-components";
import { IoSearchOutline } from "react-icons/io5";
import CreateJobTemplateModal from "./_components/CreateJobTemplateModal";
import { useTenant } from "@/app/[tenant]/TenantProvider";

const PAGE_SIZE = 10;

const Page = () => {
  const token = getCookie("token") ?? "";
  const tenant = useTenant()

  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const app = selectedAppCode ?? "";
  const isAppSelected = !!app;

  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [isOpen, setIsOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");

  const [selectedRow, setSelectedRow] = useState<any>(null);

  const { data, isLoading } = useGetAllSchJobTemplate({
    tableName: "tam_sch_job_template",
    search: searchTerm,
    page,
    limit: PAGE_SIZE,
    appCode: selectedAppCode as string | undefined,
    product: selectedProductCode as string | undefined,
    enabled: true,
  });

  // const createMutation = useCreateSchJobTemplate();
  const { mutate: createMutate, isPending: isCreating } =
    useCreateSchJobTemplate();
  const deleteMutation = useDeleteSchJobTemplate();
  // const updateMutation = useUpdateSchJobTemplate();
  const { mutate: updateMutate, isPending: isUpdating } =
    useUpdateSchJobTemplate();

  const isPending = isCreating || isUpdating;

  const handleDelete = (row: any) => {
    deleteMutation.mutate({
      tenant,
      id: row.schjt_id,
    });
  };

  const handleEdit = (row: any) => {
    setModalMode("edit");
    setSelectedRow(row);
    setIsOpen(true);
  };

  // const handleSubmit = (body: any) => {

  //   if (modalMode === "create") {
  //     createMutate(body);
  //   } else {

  //     const { id, ...rest } = body;

  //     updateMutate({
  //       id: selectedRow.schjt_id,
  //       body: rest,
  //     });
  //   }
  // };

  const handleSubmit = (body: any) => {
    // Strip any accidental id from the body before sending
    const { id, remark, ...rest } = body;
    if (modalMode === "create") {
      createMutate(rest, { onSuccess: () => setIsOpen(false) });
    } else {
      updateMutate(
        { id: selectedRow.schjt_id, body: rest, remarks: remark },
        { onSuccess: () => setIsOpen(false) },
      );
    }
  };

  return (
    <div className="flex flex-col gap-[3vh] w-full h-full">
      {/* Header */}
      <div className="flex w-full justify-between items-center">
        {/* Title */}
        <h1 className="text-[1vw] text-torus-text font-bold">
          Schedular Tempate
        </h1>

        {/* Right Controls */}
        <div className="flex gap-[.5vw] flex-shrink-0">
          {/* Search (Bigger) */}
          <SearchField
            isDisabled={!isAppSelected}
            className="flex min-w-[16vw] items-center gap-2 bg-torus-bg-card border border-torus-border-line rounded-md px-[.5vw] py-[0.5vw]"
          >
            <IoSearchOutline className="text-torus-text-opacity-50 shrink-0 size-[0.9vw]" />
            <Input
              placeholder="Search"
              className="bg-transparent outline-none w-full text-torus-text text-torus-md placeholder:text-torus-text-opacity-50"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchField>

          <TorusButton
            isDisabled={!isAppSelected}
            isIconOnly
            fontStyle="text-torus-text whitespace-nowrap text-torus-md"
            // buttonClassName="bg-torus-bg-card border border-torus-border-line flex items-center "
            buttonClassName={`px-[.7vw] py-[.5vw] bg-torus-accent-color border-torus-border-line
                ${!isAppSelected ? "opacity-50 cursor-not-allowed" : ""}
            `}
            Children={
              <PlusIcon
                height="1vw"
                width="1vw"
                fill="var(--torus-accent-text-color)"
              />
            }
            onPress={() => {
              setModalMode("create");
              setSelectedRow(null);
              setIsOpen(true);
            }}
          />
        </div>
      </div>

      <div className="flex-1 overflow-hidden mt-2">
        <TemplateScheduledJobsDataTable
          data={data?.data ?? []}
          loading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      <CreateJobTemplateModal
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        onSubmit={handleSubmit}
        mode={modalMode}
        initialData={selectedRow}
        isPending={isPending}
      />

      <div className="flex justify-center py-3">
        <Pagination
          currentPage={page}
          setCurrentPage={setPage}
          totalPages={data?.totalPages ?? 1}
        />
      </div>
    </div>
  );
};

export default Page;
