"use client";
import {
  PlusIcon,
  ScheduledJobIcon,
  StartAllJobs,
  StopAllJobsIcon,
} from "@/app/[tenant]/constants/SVGApplications";
import TorusButton from "@/components/button";
import TorusRadio from "@/components/radio";
import { useAppearanceStore } from "@/lib/store/appearance";
import { getCookie } from "@/lib/utils/cookiemgmt";
import { useState } from "react";
import { Input, SearchField } from "react-aria-components";
import { IoSearchOutline } from "react-icons/io5";

import { useCreateSchJobTemplate } from "@/lib/query/schedular.query";
import { JobTemplateForm } from "@/lib/types/schedulerTypes";
import ViewJobsDataTable from "./_components/ViewjobsDataTable";
import { useAppSelectorStore } from "@/lib/store/appSelector";

const Page = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedKeys, setSelectedKeys] = useState<Set<number>>(new Set());
  const token = getCookie("token");
  const [mode, setMode] = useState("manual");
  const [isOpen, setIsOpen] = useState(false);
  const { selectedAppCode } = useAppSelectorStore();
  const app = selectedAppCode ?? "";
  const isAppSelected = !!app;

  return (
    <div className="flex flex-col gap-[3vh] w-full h-full">
      {/* Header */}
      <div className="flex w-full justify-between items-center">
        {/* Title */}
        <h1 className="text-[1vw] text-torus-text font-bold">View Jobs</h1>

        {/* Right Controls */}
        <div className="flex items-center gap-[.5vw]">
          {/* Search (Bigger) */}
          <SearchField
            isDisabled={!isAppSelected}
            className="flex flex-1 min-w-[16vw] items-center gap-2 bg-torus-bg-card border border-torus-border-line rounded-md px-[.5vw] py-[1.1vh]"
          >
            <IoSearchOutline className="text-torus-text-opacity-50 shrink-0 size-[0.9vw]" />
            <Input
              placeholder="Search"
              className="bg-transparent outline-none w-full text-torus-text text-torus-md placeholder:text-torus-text-opacity-50"
            />
          </SearchField>

          {/* Radio */}
          {/* <div className="bg-torus-bg-card items-center px-2.5 py-1 rounded-md">
            <TorusRadio
              value={mode}
              onChange={(val) => setMode(val as "manual" | "auto")}
              radioGrpClassName="flex gap-[1.5vh] px-2 py-1.5"
              orientation="horizontal"
              content={[
                { value: "manual", label: "Manual" },
                { value: "auto", label: "Auto" },
              ]}
            />
          </div> */}

          {/* Buttons */}
          {/* <TorusButton
            startContent={<ScheduledJobIcon height="1vw" width="1vw" stroke="var(--torus-text)" />}
            fontStyle="text-torus-text whitespace-nowrap text-torus-md"
            buttonClassName="bg-torus-bg-card border border-torus-border-line flex items-center"
            Children={
              <span className="flex justify-center items-center text-torus-md text-torus-text" >Schedule job</span>
            }
          />

          <TorusButton
            startContent={<StartAllJobs height="1vw" width="1vw" stroke="var(--torus-accent-text-color)" />}
            fontStyle="text-torus-text whitespace-nowrap text-torus-md"
            buttonClassName="bg-torus-accent-color border border-torus-border-line flex items-center"
            Children={
              <span className="flex justify-center items-center text-torus-md text-torus-accent-text-color" >Start selected jobs</span>
            }
          />

          <TorusButton
            startContent={<StopAllJobsIcon height="1vw" width="1vw" stroke="var(--torus-text)" />}
            fontStyle="text-torus-text whitespace-nowrap text-torus-md"
            buttonClassName="bg-torus-bg-card border border-torus-border-line flex items-center"
            Children={
              <span className="flex justify-center items-center text-torus-md text-torus-text" >Stop all jobs</span>
            }
          />

          <TorusButton
            isIconOnly
            fontStyle="text-torus-text whitespace-nowrap text-torus-md"
            buttonClassName="bg-torus-bg-card border border-torus-border-line flex items-center "
            Children={
              < PlusIcon height="1vw" width="1vw" fill="var(--torus-text)" />
            }
            onPress={() => {
              setIsOpen(true)
            }}
          /> */}
        </div>
      </div>

      <div className="flex-1 overflow-hidden mt-2">
        <ViewJobsDataTable />
      </div>
    </div>
  );
};

export default Page;
