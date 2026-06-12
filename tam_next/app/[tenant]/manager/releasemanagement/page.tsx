"use client";

import { Export_icon, Import_icon } from "@/app/[tenant]/constants/SVGApplications";
import TorusButton from "@/components/button";
import TorusDropDown from "@/components/dropdown";
import { useDeferredValue, useEffect, useState } from "react";
import { Input, SearchField } from "react-aria-components";
import { IoIosArrowDown } from "react-icons/io";
import { IoSearchOutline } from "react-icons/io5";
import { useManager } from "../managerContext";
import DeployDatatable from "./_components/Releasemanagementdatatable";
import {
  useAllExportClient,
  useExportClient,
} from "@/lib/query/exportClient.query";
import { getCookie } from "@/lib/utils/cookiemgmt";
import TorusTitle from "@/components/TorusTitle";
import ImportModal from "./_components/ImportModal";
import Builder from "./_components/builder";
import { useTenant } from "../../TenantProvider";

export default function Page() {
  const { setSelectedKey, selectedKey } = useManager();
  const token = getCookie("token");
  const {
    mutate: exportAllClient,
    isPending,
    isSuccess,
  } = useAllExportClient();
  const [selectedDeployIds, setSelectedDeployIds] = useState<string[]>([]);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const searchValue = useDeferredValue(searchTerm);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const tenant = useTenant();

  const keysList = [
    { key: "all", label: "All" },
    { key: "webartifacts", label: "Web Artifacts" },
    { key: "mobileartifacts", label: "Mobile Artifacts" },
    { key: "apikeys", label: "API Keys" },
    { key: "mobileonboarding", label: "Mobile On Boarding" },
    { key: "webonboarding", label: "Web On Boarding" },
    { key: "docs", label: "Docs" },
    { key: "app_info", label: "App Information" },
    { key: "deploymentartifactkeyvalue", label: "Deployment Details" },
  ];

  useEffect(() => {
    setSelectedKey([keysList[0].key]);
  }, []);

  const isExportDisabled = isPending || !selectedDeployIds.length;

  const exportTooltip = !selectedDeployIds.length
    ? "Please select deployment"
    : "Export";

  const handleExport = () => {
    if (!selectedDeployIds.length) return;
    exportAllClient({
      bldc: selectedDeployIds || [],
      token,
      tenant
    });
    if (isSuccess) {
      setSelectedDeployIds([]);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {isEditOpen ? (
        <Builder setIsEditOpen={setIsEditOpen} />
      ) : (
        <>
          <div className="flex justify-between items-center px-3 py-2.5 border-b border-torus-border-line">
            <div className=" w-1/2 flex flex-col gap-1">
              <h1 className="text-[1vw] text-torus-text font-bold">
                Release Management
              </h1>
            </div>

            <div className="h-full w-3/4 flex justify-end items-center gap-3">
              <SearchField className="h-full flex items-center gap-2 bg-torus-bg-card border border-torus-border-line rounded-md px-3 py-[0.25vw] w-[15vw]">
                <IoSearchOutline className="text-torus-text-opacity-50 shrink-0 size-[0.9vw]" />
                <Input
                  placeholder="Search"
                  className="bg-transparent outline-none w-full text-torus-text text-torus-md placeholder:text-torus-text-opacity-50"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </SearchField>
              <div className=" flex items-stretch gap-3">
                {/* IMPORT */}
                <div className="flex-1">
                  <TorusTitle
                    bgColor="var(--torus-accent-color)"
                    color="var(--color-torus-accent-text-color)"
                    text="Import"
                    position="bottom"
                  >
                    <TorusButton
                      startContent={
                        <Import_icon
                          className="w-[0.8vw] h-[0.8vw]"
                          fill="var(--torus-text)"
                          stroke="var(--torus-text)"
                        />
                      }
                      fontStyle="text-torus-text text-torus-md"
                      buttonClassName="w-full bg-torus-bg-card border border-torus-border-line"
                      Children="Import"
                      onPress={() => setImportModalOpen(true)}
                    />
                  </TorusTitle>
                </div>

                <ImportModal
                  isOpen={importModalOpen}
                  onOpenChange={setImportModalOpen}
                />

                {/* EXPORT */}
                <div className="flex-1">
                  <TorusTitle
                    bgColor="var(--torus-accent-color)"
                    color="var(--color-torus-accent-text-color)"
                    text={exportTooltip}
                    position="bottom"
                  >
                    <TorusButton
                      startContent={
                        <Export_icon
                          className="w-[0.8vw] h-[0.8vw]"
                          fill="var(--torus-text)"
                          stroke="var(--torus-text)"
                        />
                      }
                      fontStyle="text-torus-text text-torus-md"
                      buttonClassName="w-full bg-torus-bg-card border border-torus-border-line"
                      Children="Export"
                      isDisabled={isExportDisabled}
                      onPress={handleExport}
                    />
                  </TorusTitle>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 flex flex-col gap-2 px-3 py-2.5  overflow-hidden">
            <div className="w-full  flex justify-between items-center">
              <h1 className="text-[1vw] text-torus-text font-bold">
                Deploy Details
              </h1>
              {/* <div className="w-1/2 flex justify-end items-center ">
            <div className="w-2/6 flex items-center gap-1  ">
              <TorusDropDown
                items={keysList}
                selected={selectedKey}
                setSelected={(keys) => setSelectedKey(keys)}
                selectionMode="single"
                fontStyle="w-full text-torus-md flex justify-between px-1.5 gap-1 items-center whitespace-nowrap font-medium text-torus-text"
                title={
                  <>
                    {keysList.find((item) => item.key === selectedKey?.[0])
                      ?.label || "Select Approval"}
                    <IoIosArrowDown
                      size={18}
                      className="text-torus-text-opacity-50"
                    />
                  </>
                }
                classNames={{
                  buttonClassName: `
                                      w-full
                                      flex items-center
                                      justify-start
                                      bg-torus-bg-card 
                                      border 
                                      border-torus-border-line 
                                      rounded-md 
                                      px-1.5 py-[0.15vw]
                                    `,
                  popoverClassName: "mt-1",
                }}
              />
            </div>
          </div> */}
            </div>

            <div className="flex-1 overflow-hidden mt-2">
              <DeployDatatable
                setSelectedDeployIds={setSelectedDeployIds}
                setIsEditOpen={setIsEditOpen}
                searchValue={searchValue}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
