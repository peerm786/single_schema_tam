"use client";
import { useState, useMemo, useDeferredValue } from "react";
import { Input, SearchField, Tab, TabList, Tabs } from "react-aria-components";
import JsonView from "react18-json-view";
import { IoSearchOutline } from "react-icons/io5";
import { capitalize, expandFabricCodes } from "@/lib/utils/utility";
import ProcessLogsDataTable from "./ProcessLogsDataTable";
import SystemLogsDataTable from "./SystemLogsDataTable";
import LogsFilterationModal from "./LogsFilterationModal";
import { getCookie } from "@/lib/utils/cookiemgmt";
import { useGetAllExpLogs, useGetAllProcessLogs } from "@/lib/query/logs.query";
import { ProcessLog } from "./ProcessLogsTableColumn";
import { SystemLog } from "./SystemLogsTableColumn";
import ViewPage from "./ViewPage";
import { useLogsStore } from "@/lib/store/logsStore";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { Pagination } from "@/components/Pagination";
import { useTenant } from "@/app/[tenant]/TenantProvider";

export default function LogsScreen() {
  const tenant = useTenant()
  const token = getCookie("token");
  const { selectedCategory, selectedApp } =
    useAppSelectorStore();
  const [selectedTab, setSelectedTab] = useState<
    "Process Logs" | "System Logs"
  >("Process Logs");

  const [viewLog, setViewLog] = useState<ProcessLog | null>(null);
  const [selectedSystemLog, setSelectedSystemLog] = useState<SystemLog | null>(
    null,
  );
  const [showGeneralErrorLogs, setShowGeneralErrorLogs] = useState(false);
  const [keyForReinitializeLogs, setKeyForReinitializeLogs] = useState(0);
  const { users, fabrics, setFabrics, range, logsSortOrder, isSTE } =
    useLogsStore();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const searchValue = useDeferredValue(searchTerm);

  const payload = useMemo(
    () => ({
      tenant: tenant,
      app: selectedApp ? selectedApp : undefined,
      appgroup: selectedCategory
        ? { code: selectedCategory ?? "", name: selectedCategory ?? "" }
        : undefined,
      sortOrder: logsSortOrder?.toLowerCase() as "newest" | "oldest",
      user: Array.from(users),
      fabric: expandFabricCodes(Array.from(fabrics)),
      FromDate: range.start ?? undefined,
      ToDate: range.end ?? undefined,
      isSTE: isSTE,
      page: currentPage,
      limit: 10,
      searchParam: searchValue,
    }),
    [
      tenant,
      selectedCategory,
      selectedApp,
      logsSortOrder,
      users,
      fabrics,
      range,
      isSTE,
      currentPage,
      searchValue,
    ],
  );

  const { data: processLogsResponse, isLoading: isProcessLogsLoading } =
    useGetAllProcessLogs({
      token,
      payload,
      enabled: selectedTab === "Process Logs" && !viewLog,
    });

  const { data: systemLogsResponse, isLoading: isSystemLogsLoading } =
    useGetAllExpLogs({
      token,
      payload,
      enabled: selectedTab === "System Logs",
    });

  const handleViewProcessLog = (row: ProcessLog) => {
    setViewLog(row);
  };

  const handleCloseProcessLog = () => {
    setViewLog(null);
    setSelectedTab("Process Logs");
  };

  const handleViewSystemLog = (row: SystemLog) => {
    setSelectedSystemLog(row);
  };

  const systemLogErrorDetails = selectedSystemLog
    ? {
        errorDetails: selectedSystemLog.AFSK?.errorDetails ?? {},
        sessionInfo: selectedSystemLog.AFSK?.sessionInfo ?? {},
        dateAndTime:
          selectedSystemLog.AFSK?.DateAndTime ?? selectedSystemLog.DateAndTime,
      }
    : null;

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center px-3 py-2.5 border-b border-torus-border-line">
        <h1 className="text-[1vw] text-torus-text font-bold">Logs</h1>

        <div className="flex items-center gap-2">
          {!viewLog && (
            <SearchField className="flex h-full items-center gap-2 bg-torus-bg-card border border-torus-border-line rounded-md px-3 py-[0.25vw] w-[15vw]">
              <IoSearchOutline className="text-torus-text-opacity-50 size-[0.9vw]" />
              <Input
                placeholder="Search"
                className="bg-transparent outline-none w-full text-torus-text text-torus-sm placeholder:text-torus-text-opacity-50"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </SearchField>
          )}

          {!viewLog && (
            <LogsFilterationModal
              setKeyForReinitializeLogs={setKeyForReinitializeLogs}
              setShowGeneralErrorLogs={setShowGeneralErrorLogs}
              showGeneralErrorLogs={showGeneralErrorLogs}
            />
          )}

          {!viewLog && (
            <Tabs
              selectedKey={selectedTab}
              onSelectionChange={(key) => {
                setSelectedSystemLog(null);
                setSelectedTab(key as typeof selectedTab);
                setCurrentPage(1);
                setFabrics(new Set());
              }}
              className="w-[15vw] h-full "
            >
              <TabList className="flex  w-full p-[0.1vw] gap-[0.5vw] items-center border rounded-md text-torus-text bg-torus-bg-card border-torus-border-line">
                {["Process Logs", "System Logs"].map((tab) => (
                  <Tab
                    key={tab}
                    id={tab}
                    className={({ isSelected }) =>
                      `text-center text-torus-sm p-[0.35vw] w-1/2 rounded-md font-semibold cursor-pointer outline-none transition-colors duration-200
                                            ${isSelected ? "bg-torus-bg text-torus-text" : "text-torus-text-opacity-50"}`
                    }
                  >
                    {capitalize(tab)}
                  </Tab>
                ))}
              </TabList>
            </Tabs>
          )}
        </div>
      </div>

      <div
        key={keyForReinitializeLogs}
        className="flex-1 overflow-hidden px-3 py-2.5"
      >
        {viewLog ? (
          <ViewPage nodeData={viewLog} onClose={handleCloseProcessLog} />
        ) : (
          <>
            {selectedTab === "Process Logs" && (
              <ProcessLogsDataTable
                data={processLogsResponse?.data ?? []}
                isLoading={isProcessLogsLoading}
                logsSortOrder="Newest"
                onView={handleViewProcessLog}
              />
            )}

            {selectedTab === "System Logs" && (
              <div className="flex h-full gap-3 overflow-hidden">
                <div className="w-[80%] h-full overflow-hidden">
                  <SystemLogsDataTable
                    data={systemLogsResponse?.data ?? []}
                    isLoading={isSystemLogsLoading}
                    logsSortOrder="Newest"
                    onView={handleViewSystemLog}
                  />
                </div>

                <div className="w-[20%] h-full flex flex-col border border-torus-border-line rounded-md bg-torus-bg-card overflow-hidden">
                  <div className="flex items-center justify-between px-3 py-2 border-b border-torus-border-line shrink-0">
                    <h2 className="text-[0.75vw] font-semibold text-torus-text">
                      Error Details
                    </h2>
                  </div>

                  {selectedSystemLog ? (
                    <>
                      <div className="flex flex-col gap-1 px-3 py-2 border-b border-torus-border-line shrink-0">
                        <span className="text-[0.72vw] font-semibold text-torus-text truncate">
                          {selectedSystemLog.AFK || "—"}
                        </span>

                        <span className="text-[0.62vw] text-torus-text-opacity-50 truncate">
                          {selectedSystemLog.CATK} {" > "}{" "}
                          {selectedSystemLog.AFGK}
                        </span>

                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[0.6vw] px-2 py-0.5 rounded-full bg-torus-bg border border-torus-border-line text-torus-text-opacity-50">
                            {selectedSystemLog.USER || "—"}
                          </span>

                          <span className="text-[0.6vw] px-2 py-0.5 rounded-full bg-torus-bg border border-torus-border-line text-torus-text-opacity-50">
                            {selectedSystemLog.AFVK || "—"}
                          </span>
                        </div>
                      </div>

                      <div className="flex-1 overflow-y-auto p-3 torus-scrollbar">
                        <JsonView
                          src={systemLogErrorDetails}
                          theme="atom"
                          enableClipboard
                          style={{
                            fontSize: "0.65vw",
                            wordBreak: "break-all",
                          }}
                        />
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-1 items-center justify-center text-torus-text-opacity-50 text-[0.7vw]">
                      Select a row to view error details
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
      <div
        className="my-2"
        hidden={
          selectedTab == "Process Logs"
            ? !processLogsResponse
            : !systemLogsResponse
        }
      >
        <Pagination
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalPages={
            selectedTab == "Process Logs"
              ? (processLogsResponse?.totalPages ?? 1)
              : (systemLogsResponse?.totalPages ?? 1)
          }
        />
      </div>
    </div>
  );
}
