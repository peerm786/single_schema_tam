"use client";
 
import { useState } from "react";
import { Button, Tab, TabList, TabPanel, Tabs } from "react-aria-components";
import { MdClose } from "react-icons/md";
import { FiCopy } from "react-icons/fi";
import { FaClipboardCheck } from "react-icons/fa";
import { cn } from "@/lib/utils/utility";
import { useAppearanceStore } from "@/lib/store/appearance";
import { ProcessLog } from "./ProcessLogsTableColumn";
 
interface ViewPageProps {
  log: ProcessLog | null;
  onClose: () => void;
}
 
/* ── helpers ── */
 
const formatDate = (dateString: string) => {
  if (!dateString) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date(dateString));
};
 
const StatusBadge = ({ status }: { status?: string }) => {
  const isFailed = status === "Failed";
  return (
    <span
      className={cn(
        "px-[0.5vw] py-[0.3vh] rounded-full text-white font-medium",
        isFailed ? "bg-red-500" : "bg-green-500"
      )}
      style={{ fontSize: "var(--torus-text-xs)" }}
    >
      {status || "Success"}
    </span>
  );
};
 
const InfoRow = ({
  label,
  value,
}: {
  label: string;
  value?: React.ReactNode;
}) => (
  <div className="flex items-start gap-2 py-[0.7vh] border-b border-torus-border-line last:border-none">
    <span
      className="w-[7vw] flex-shrink-0 text-torus-text-opacity-50 font-medium"
      style={{ fontSize: "var(--torus-text-sm)" }}
    >
      {label}
    </span>
    <span
      className="flex-1 text-torus-text break-all"
      style={{ fontSize: "var(--torus-text-sm)" }}
    >
      {value ?? "—"}
    </span>
  </div>
);
 
const JsonBlock = ({ data }: { data: any }) => {
  if (!data) return <span className="text-torus-text-opacity-50 italic" style={{ fontSize: "var(--torus-text-xs)" }}>No data</span>;
  return (
    <pre
      className="whitespace-pre-wrap break-all text-torus-text bg-torus-bg-card rounded-md p-3 overflow-auto torus-scrollbar max-h-[30vh]"
      style={{ fontSize: "var(--torus-text-xs)" }}
    >
      {JSON.stringify(data, null, 2)}
    </pre>
  );
};
 
/* ── NodeCard ── */
 
const NodeCard = ({
  exec,
  index,
}: {
  exec: ProcessLog["AFSK"][string][number];
  index: number;
}) => {
  const { accentColor } = useAppearanceStore();
  const [activeTab, setActiveTab] = useState<string>("request");
  const isFailed = exec.processInfo?.status === "Failed";
 
  const hasAnyData =
    (exec.processInfo as any)?.request ||
    (exec.processInfo as any)?.response ||
    (exec.processInfo as any)?.exception;
 
  return (
    <div
      className={cn(
        "rounded-lg border bg-torus-bg-card",
        isFailed ? "border-red-300" : "border-torus-border-line"
      )}
    >
      {/* Card header */}
      <div className="flex items-center justify-between px-4 py-[0.8vh] border-b border-torus-border-line">
        <div className="flex items-center gap-2">
          <span
            className="flex items-center justify-center size-5 rounded-full bg-torus-bg border border-torus-border-line text-torus-text font-semibold"
            style={{ fontSize: "var(--torus-text-xs)" }}
          >
            {index + 1}
          </span>
          <span
            className="font-semibold text-torus-text"
            style={{ fontSize: "var(--torus-text-md)" }}
          >
            {exec.processInfo?.nodeName || `Step ${index + 1}`}
          </span>
          {exec.processInfo?.nodeType && (
            <span
              className="px-2 py-0.5 rounded-full bg-torus-bg border border-torus-border-line text-torus-text-opacity-50"
              style={{ fontSize: "var(--torus-text-xs)" }}
            >
              {exec.processInfo.nodeType}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span
            className="text-torus-text-opacity-50"
            style={{ fontSize: "var(--torus-text-xs)" }}
          >
            {formatDate(exec.DateAndTime)}
          </span>
          <StatusBadge status={exec.processInfo?.status} />
        </div>
      </div>
 
      {/* Tabs for request / response / exception */}
      {hasAnyData && (
        <div className="px-4 py-[0.8vh]">
          <Tabs
            selectedKey={activeTab}
            onSelectionChange={(k) => setActiveTab(k as string)}
          >
            <TabList className="flex w-fit p-[0.1vw] gap-[0.3vw] items-center border rounded-md text-torus-text bg-torus-bg border-torus-border-line mb-2">
              {["request", "response", "exception"].map((tab) => (
                <Tab
                  key={tab}
                  id={tab}
                  className="outline-none"
                  style={({ isSelected }: { isSelected: boolean }) => ({
                    fontSize: "var(--torus-text-xs)",
                    padding: "0.3vh 0.6vw",
                    borderRadius: "0.3rem",
                    fontWeight: 500,
                    cursor: "pointer",
                    backgroundColor: isSelected ? accentColor : "transparent",
                    color: isSelected ? "#fff" : "var(--torus-text)",
                  })}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </Tab>
              ))}
            </TabList>
 
            {["request", "response", "exception"].map((tab) => (
              <TabPanel key={tab} id={tab}>
                <JsonBlock data={(exec.processInfo as any)?.[tab]} />
              </TabPanel>
            ))}
          </Tabs>
        </div>
      )}
    </div>
  );
};
 
/* ── ViewPage (slide-over panel) ── */
 
export default function ViewPage({ log, onClose }: ViewPageProps) {
  const [copied, setCopied] = useState(false);
 
  if (!log) return null;
 
  const sessionKey = Object.keys(log.AFSK || {})[0];
  const executions = sessionKey ? log.AFSK[sessionKey] : [];
  const overallFailed = executions.some(
    (e) => e.processInfo?.status === "Failed"
  );
 
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(log.UPID ?? "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };
 
  return (
    /* Overlay */
    <div
      className="fixed inset-0 z-[200] flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Dim backdrop */}
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
 
      {/* Slide panel */}
      <div className="relative z-10 flex flex-col h-full w-[40vw] bg-torus-bg border-l border-torus-border-line shadow-2xl overflow-hidden">
 
        {/* ── HEADER ── */}
        <div className="flex items-center justify-between px-4 py-[1vh] border-b border-torus-border-line flex-shrink-0">
          <div className="flex flex-col gap-[0.3vh]">
            <span
              className="font-semibold text-torus-text"
              style={{ fontSize: "var(--torus-text-lg)" }}
            >
              {log.AFK || "Process Log"}
            </span>
            <span
              className="text-torus-text-opacity-50"
              style={{ fontSize: "var(--torus-text-xs)" }}
            >
              {log.CATK} &rsaquo; {log.AFGK} &rsaquo; {log.AFK}
            </span>
          </div>
 
          <div className="flex items-center gap-3">
            <StatusBadge status={overallFailed ? "Failed" : "Success"} />
            <Button
              onPress={onClose}
              className="flex items-center justify-center size-7 rounded-full hover:bg-torus-bg-card outline-none cursor-pointer"
            >
              <MdClose
                className="text-torus-text"
                style={{ width: "1vw", height: "1vw" }}
              />
            </Button>
          </div>
        </div>
 
        {/* ── BODY ── */}
        <div className="flex-1 overflow-y-auto torus-scrollbar">
 
          {/* Process Info section */}
          <section className="px-4 py-[1vh]">
            <h2
              className="font-semibold text-torus-text-opacity-50 uppercase tracking-wider mb-[0.6vh]"
              style={{ fontSize: "var(--torus-text-xs)" }}
            >
              Process Info
            </h2>
 
            <div className="bg-torus-bg-card rounded-lg px-4 py-[0.5vh] border border-torus-border-line">
              <InfoRow
                label="Process ID"
                value={
                  <span className="flex items-center gap-2">
                    <span className="font-mono">{log.UPID || "—"}</span>
                    {log.UPID && (
                      <button
                        onClick={handleCopy}
                        className="text-torus-text-opacity-50 hover:text-torus-text outline-none cursor-pointer"
                      >
                        {copied ? (
                          <FaClipboardCheck
                            className="text-green-500"
                            style={{ width: "0.8vw", height: "0.8vw" }}
                          />
                        ) : (
                          <FiCopy style={{ width: "0.8vw", height: "0.8vw" }} />
                        )}
                      </button>
                    )}
                  </span>
                }
              />
              <InfoRow label="User" value={log.USER} />
              <InfoRow label="Fabric" value={log.FNGK} />
              <InfoRow label="Job Type" value={log.FNK} />
              <InfoRow label="Version" value={log.AFVK} />
              <InfoRow label="Date & Time" value={formatDate(log.DateAndTime)} />
            </div>
          </section>
 
          {/* Execution Steps section */}
          {executions.length > 0 && (
            <section className="px-4 py-[1vh]">
              <h2
                className="font-semibold text-torus-text-opacity-50 uppercase tracking-wider mb-[0.6vh]"
                style={{ fontSize: "var(--torus-text-xs)" }}
              >
                Execution Steps ({executions.length})
              </h2>
 
              <div className="flex flex-col gap-2">
                {executions.map((exec, idx) => (
                  <NodeCard key={idx} exec={exec} index={idx} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
 
 