"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import {
  useFetchPrcFlow,
  usePrcFlowDeleteMutationQuery,
} from "@/lib/query/processFlowSetup/flow.query";
import {
  useFetchHlr,
  useHlrDeleteMutationQuery,
} from "@/lib/query/processFlowSetup/handler.query";
import {
  useFetchStep,
  useStepDeleteMutationQuery,
} from "@/lib/query/processFlowSetup/step.query";
import {
  useFetchProcess,
  useProcessDeleteMutationQuery,
} from "@/lib/query/processFlowSetup/process.query";
import {
  useFetchInterface,
  useInterfaceDeleteMutationQuery,
} from "@/lib/query/processFlowSetup/interface.query";
import { LuArrowLeft, LuArrowRight } from "react-icons/lu";
import { IoSearchOutline } from "react-icons/io5";
import {
  Button,
  Input,
  SearchField,
  Tab,
  TabList,
  Tabs,
} from "react-aria-components";
import { PlusIcon, SearchEndIcon } from "@/app/[tenant]/constants/SVGApplications";
import TorusButton from "@/components/button";
import TorusTable from "@/components/TorusTable_v2";
import { ColumnsForTab, TabKey } from "./ProcessFlowTableColumns";
import ProcessFlowModal from "./ProcessFlowSetupModalProvider";
import { BiFolderOpen } from "react-icons/bi";
import { BsThreeDots } from "react-icons/bs";
import { MdDelete, MdEdit } from "react-icons/md";
import { useManager } from "../../managerContext";
import React from "react";
import { Pagination } from "@/components/Pagination";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";

const TABS: TabKey[] = [
  "Interface",
  "Handler",
  "Process",
  "Flow",
  "Step",
  "PFS Check",
];
const PAGE_SIZE = 10;

export const TABLENAME_MAP: Record<TabKey, string> = {
  Interface: "tam_interface",
  Handler: "tam_handler",
  Process: "tam_process",
  Flow: "tam_flow",
  Step: "tam_step",
  "PFS Check": "",
};

// ─── Empty State ──────────────────────────────────────────
function EmptyState({ tab }: { tab: TabKey }) {
  return (
    <div
      className="flex flex-col items-center justify-center py-24"
      style={{ color: "var(--torus-text-opacity-50)" }}
    >
      <div className="text-4xl mb-3">
        <BiFolderOpen className="w-[1.25vw] h-[1.25vw] text-torus-text" />
      </div>
      <p className="text-[0.85vw] font-medium">No {tab} records found</p>
      <p className="text-[0.75vw] mt-1">Add one using the button above</p>
    </div>
  );
}

// ─── Pagination ───────────────────────────────────────────

export interface FlowScreenContextType {
  currentPage: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  totalPages: number;
  setTotalPages: React.Dispatch<React.SetStateAction<number>>;
}

export const FileScreenContext =
  React.createContext<FlowScreenContextType | null>(null);

export const useDebounce = (value: string, delay: number = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
};
// ─── Main Page ────────────────────────────────────────────
export default function ProcessManagementPage() {
  const [selectedTab, setSelectedTab] = useState<TabKey>("Interface");
  const [isTabSwitching, setIsTabSwitching] = useState(false);
  const { selectedCategory, selectedAppCode } = useAppSelectorStore();
  const app = selectedAppCode ?? "";
  const isAppSelected = !!app;
  const { selectedProductCode } = useProductSelectorStore();

  // const { setSelectedType, selectedType, newTemplate, setNewTemplate } =
  // useManager();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any | null>(null);

  const menuRef = useRef<HTMLDivElement | null>(null);
  const [menuState, setMenuState] = useState<{
    row: any | null;
    x: number;
    y: number;
  }>({ row: null, x: 0, y: 0 });

  const { mutate: deleteFlow } = usePrcFlowDeleteMutationQuery();
  const { mutate: deleteHandler } = useHlrDeleteMutationQuery();
  const { mutate: deleteStep } = useStepDeleteMutationQuery();
  const { mutate: deleteProcess } = useProcessDeleteMutationQuery();
  const { mutate: deleteInterface } = useInterfaceDeleteMutationQuery();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuState({ row: null, x: 0, y: 0 });
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const tableName = TABLENAME_MAP[selectedTab];

  const flowQ = useFetchPrcFlow(tableName, search, page, PAGE_SIZE, selectedAppCode as string | undefined, selectedProductCode as string | undefined);
  const stepQ = useFetchStep(tableName, search, page, PAGE_SIZE, selectedAppCode as string | undefined, selectedProductCode as string | undefined);
  const processQ = useFetchProcess(tableName, search, page, PAGE_SIZE, selectedAppCode as string | undefined, selectedProductCode as string | undefined);
  const handlerQ = useFetchHlr(tableName, search, page, PAGE_SIZE, selectedAppCode as string | undefined, selectedProductCode as string | undefined);
  const interfaceQ = useFetchInterface(tableName, search, page, PAGE_SIZE, selectedAppCode as string | undefined, selectedProductCode as string | undefined);

  const queryMap: Record<TabKey, typeof processQ> = {
    Process: processQ,
    Flow: flowQ,
    Step: stepQ,
    Handler: handlerQ,
    Interface: interfaceQ,
    "PFS Check": { data: [], isLoading: false, isError: false } as any,
  };

  const activeQuery = queryMap[selectedTab]; 


  const isBusy = activeQuery.isLoading || isTabSwitching;
  const response = activeQuery?.data ?? {};

  const tableData = isBusy ? [] : response.data ?? [];
  const totalPages = response.totalPages ?? 1;

  const columns = ColumnsForTab[selectedTab];

  const handleTabChange = (tab: TabKey) => {
    setSearch("");
    setPage(1);
    setIsTabSwitching(true);
    setSelectedTab(tab);
    setTimeout(() => setIsTabSwitching(false), 300);
  };

  const handleAdd = () => {
    setSelectedRow(null);
    setIsModalOpen(true);
  };

  const handleEdit = (row: any) => {
    setSelectedRow(row);
    setMenuState({ row: null, x: 0, y: 0 });
    setIsModalOpen(true);
  };

  const handleDelete = (row: any) => {
    setMenuState({ row: null, x: 0, y: 0 });

    const idMap: Record<TabKey, number> = {
      Flow: Number(row?.f_id),
      Handler: Number(row?.h_id),
      Step: Number(row?.s_id),
      Process: Number(row?.p_id),
      Interface: Number(row?.i_id),
      "PFS Check": 0,
    };

    const id = idMap[selectedTab];

    if (!id) {
      console.error("Delete failed: no valid id found in row", row);
      return;
    }

    const deleteFnMap: Partial<Record<TabKey, (id: number) => void>> = {
      Flow: deleteFlow,
      Handler: deleteHandler,
      Step: deleteStep,
      Process: deleteProcess,
      Interface: deleteInterface,
    };

    deleteFnMap[selectedTab]?.(id);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedRow(null);
  };

  return (
    <div
      className="h-full flex flex-col"
      style={{ backgroundColor: "var(--torus-bg)" }}
    >
      <div
        className="flex items-center justify-between px-3 py-2.5 gap-[0.85vw]"
        // style={{ borderColor: "var(--torus-border-line)" }}
      >
        <Tabs
          className="w-[45%]"
          selectedKey={selectedTab}
          onSelectionChange={(key) => handleTabChange(key as TabKey)}
        >
          <TabList
            className="flex w-full p-[0.5vw] gap-[0.58vw] items-center border text-nowrap rounded-full"
            style={{
              backgroundColor: "var(--torus-bg-card)",
              borderColor: "var(--torus-border)",
              color: "var(--torus-text)",
            }}
          >
            {TABS.map((tab) => (
              <Tab
                id={tab}
                key={tab}
                className="outline-none cursor-pointer rounded-full font-semibold transition-colors"
                style={{
                  padding: "0.35vw",
                  width: "100%",
                  textAlign: "center",
                  fontSize: "0.75vw",
                  backgroundColor:
                    tab === selectedTab ? "var(--torus-bg)" : "transparent",
                  color:
                    tab === selectedTab
                      ? "var(--torus-text)"
                      : "var(--torus-text-opacity-50)",
                  // border:
                  //   tab === selectedTab
                  //     ? "1px solid var(--torus-border)"
                  //     : "1px solid transparent",
                }}
              >
                {tab}
              </Tab>
            ))}
          </TabList>
        </Tabs>

        <div className="flex-1 flex justify-end items-center gap-[0.85vw]">
          <SearchField
            className="flex items-center gap-2 border rounded-md cursor-pointer"
            style={{
              backgroundColor: "var(--torus-bg-card)",
              borderColor: "var(--torus-border-line)",
              padding: "0.62vw 1rem",
              width: "20vw",
            }}
            value={search}
            onChange={setSearch}
          >
            <IoSearchOutline
              className="shrink-0"
              style={{
                color: "var(--torus-text-opacity-50)",
                fontSize: "0.9vw",
              }}
            />
            <Input
              placeholder="Search"
              className="bg-transparent outline-none w-full"
              style={{ color: "var(--torus-text)", fontSize: "0.75vw" }}
            />
            <SearchEndIcon
              width="0.95vw"
              height="0.95vw"
              fill="var(--torus-text-opacity-50)"
            />
          </SearchField>

          {selectedTab !== "PFS Check" && (
            <TorusButton
              isDisabled={!isAppSelected}
              fontStyle="text-torus-accent-text-color text-torus-md px-0 py-[0.62vw]"
              // buttonClassName="max-w-[10vw] w-[9vw] h-full px-3 bg-torus-accent-color border border-torus-border-line"
              buttonClassName={`max-w-[10vw] w-[9vw] h-full px-3 bg-torus-accent-color border border-torus-border-line
                ${!isAppSelected ? "opacity-50 cursor-not-allowed" : ""}
              `}
              Children={
                <div className="w-full flex justify-center items-center gap-1">
                  <PlusIcon width = "1vw" height = "1vw"fill="var(--torus-accent-text-color)" />
                  <span
                    className="whitespace-nowrap"
                    style={{
                      color: "var(--torus-accent-text-color)",
                      fontSize: "0.75vw",
                    }}
                  >
                    Add {selectedTab}
                  </span>
                </div>
              }
              onPress={handleAdd}
            />
          )}
        </div>
      </div>

      <div
        className={`flex-1 overflow-auto transition-opacity duration-300 ${isTabSwitching ? "opacity-0" : "opacity-100"
          }`}
      >
        {selectedTab === "PFS Check" ? (
          <EmptyState tab="PFS Check" />
        ) : (
          <>
            <TorusTable
              data={tableData}
              columns={columns}
              isLoading={isBusy}
              showSkeleton
              emptyMessage={`No ${selectedTab} records found`}
              stickyHeader
              tableLayout="fixed"
              horizontalAlign="start"
              className="w-full px-3"
              rowActions={[
                {
                  label: "",
                  icon: (
                    <BsThreeDots className="w-[1vw] h-[1vw] rotate-90 text-torus-text font-medium" />
                  ),
                  onClick: (event: React.MouseEvent, row: any) => {
                    event.stopPropagation();
                    setMenuState({
                      row,
                      x: event.clientX,
                      y: event.clientY,
                    });
                  },
                },
              ]}
            />

            {menuState.row && (
              <div
                ref={menuRef}
                className="absolute z-[999]"
                style={{ left: menuState.x, top: menuState.y + 10 }}
              >
                <div className="w-36 bg-torus-bg-card border border-torus-border-line rounded shadow-lg overflow-hidden">
                  <Button
                    onPress={() => handleEdit(menuState.row)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-torus-md hover:bg-torus-bg"
                  >
                    <MdEdit className="w-4 h-4 text-torus-text-opacity-50" />
                    <span className="text-torus-text">Edit</span>
                  </Button>

                  <Button
                    onPress={() => handleDelete(menuState.row)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-torus-md hover:bg-torus-bg"
                  >
                    <MdDelete className="w-4 h-4 text-red-500" />
                    <span className="text-red-500">Delete</span>
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <ProcessFlowModal
        tab={selectedTab}
        isOpen={isModalOpen}
        onClose={closeModal}
        editData={selectedRow}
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
}
