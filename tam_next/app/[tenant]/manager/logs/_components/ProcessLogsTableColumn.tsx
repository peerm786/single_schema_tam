"use client";

import React from "react";
import { cn } from "@/lib/utils/utility";
import { TableColumn } from "@/components/TorusTable_v2";
import { IoArrowForward } from "react-icons/io5";
import { FiCopy, FiExternalLink } from "react-icons/fi";

export interface ProcessLogNode {
    name?: string;
    queue?: string;
    request?: any;
    response?: any;
    subFlowInfo?: any;
    time?: string;
    status?: string;
    exception?: any;
    processId?: string;
}

export interface ProcessLog {
    id: string;
    CK: string;
    FNGK: string;
    FNK: string;
    CATK: string;
    AFGK: string;
    AFK: string;
    AFVK: string;
    USER: string;
    UPID: string;
    DateAndTime: string;

    AFSK: Record<
        string,
        {
            sessionInfo: {
                user: string;
            };
            processInfo: {
                status?: string;
                nodeName?: string;
                nodeType?: string;
                event?: string;
            };
            DateAndTime: string;
        }[]
    >;

    // Computed fields added by logs.api.ts (used by ViewPage)
    status?: string;
    node?: ProcessLogNode[];
    time?: string[];
}

const getExecutions = (item: ProcessLog) => {
    const key = Object.keys(item.AFSK || {})[0];
    return key ? item.AFSK[key] : [];
};

const formatTableDate = (dateString: string) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "—";
    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
    }).format(date);
};

/* ── status badge ── */
const renderStatus = (item: ProcessLog) => {
    const executions = getExecutions(item);
    const hasFailure = executions.some((e) => e.processInfo?.status === "Failed");

    return (
        <span
            className={cn(
                "inline-flex items-center px-2.5 py-0.5 rounded-full text-white shrink-0",
                "text-[0.65vw] font-medium whitespace-nowrap",
                hasFailure ? "bg-red-500" : "bg-green-500"
            )}
        >
            {hasFailure ? "Failed" : "Success"}
        </span>
    );
};

/* ── node column — show only FIRST node + count badge ── */
const renderNode = (item: ProcessLog) => {
    const executions = getExecutions(item);

    if (!executions.length)
        return (
            <span className="text-torus-text-opacity-50">—</span>
        );

    return (
        <div className="flex flex-col items-center gap-1.5">
            {executions.map((exec, index) => (
                <span
                    key={`${exec.processInfo?.nodeName}-${index}`}
                    className={cn(
                        "inline-flex items-center",
                        "px-1.5 py-0.5",
                        "rounded-full",
                        "text-[0.7vw] font-medium",
                        "bg-torus-bg-card/65 ",
                        "border border-torus-border-line",
                        "text-torus-text"
                    )}
                >
                    {exec.processInfo?.nodeName ?? "—"}
                </span>
            ))}
        </div>
    );
};


const renderTime = (item: ProcessLog) => {
  const executions = getExecutions(item);

  if (!executions.length)
    return (
      <span className="text-torus-text-opacity-50">—</span>
    );

  return (
    <div className="flex flex-wrap items-center gap-1">
      {executions.map((exec, index) => (
        <span
          key={index}
          className="
            px-1.5 py-0.5
            rounded-full
            text-torus-sm
            border border-torus-border-line
            text-torus-text-opacity-70
            whitespace-nowrap
          "
        >
          {formatTableDate(exec.DateAndTime)}
        </span>
      ))}
    </div>
  );
};

export const columns: TableColumn<ProcessLog>[] = [
    {
        id: "artifact",
        label: "Artifact Name",
        isRowHeader: true,
        width: "40vw",
        minWidth: "40vw",
        renderCell: (item) => {
            const uid = item.UPID ?? "—";
            return (
                <div className="flex flex-col gap-1 min-w-0">
                    {/* Artifact name */}
                    <span className="font-semibold text-[0.8vw] text-torus-text truncate">
                        {item.AFK || "—"}
                    </span>

                    {/* Category > Group */}
                    <span className="text-[0.65vw] text-torus-text-opacity-50 truncate">
                        {item.CATK} {" > "} {item.AFGK}
                    </span>

                    {/* UID badge */}
                    <div
                        className={cn(
                            "flex items-center gap-1.5 w-fit",
                            "bg-torus-bg-card border border-torus-border-line",
                            "rounded-full px-2 py-0.5 text-[0.62vw] text-torus-text"
                        )}
                    >
                        <span className="text-torus-text-opacity-50">UID</span>
                        <span className="font-medium font-mono truncate max-w-[8vw]">{uid}</span>

                        <button
                            type="button"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                                e.stopPropagation();
                                navigator.clipboard.writeText(uid);
                            }}
                            className="text-torus-text-opacity-50 hover:text-torus-text transition-colors duration-150"
                        >
                            <FiCopy size="0.7vw" />
                        </button>

                        <button
                            type="button"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                                e.stopPropagation();
                                window.open(`/artifact/${uid}`, "_blank");
                            }}
                            className="text-torus-text-opacity-50 hover:text-torus-text transition-colors duration-150"
                        >
                            <FiExternalLink size="0.7vw" />
                        </button>
                    </div>
                </div>
            );
        },
    },

    {
        id: "USER",
        label: "User",
        align: "center",
        width: 20,
        minWidth: 20,
        renderCell: (item) => (
            <span className="text-[0.75vw] text-torus-text whitespace-nowrap">
                {item.USER || "—"}
            </span>
        ),
    },

    {
        id: "AFVK",
        label: "Version",
        renderCell: (item) => (
            <span
                className={cn(
                    "inline-flex items-center px-2 py-0.5 rounded-full text-[0.65vw] font-medium whitespace-nowrap",
                    "bg-torus-bg-card border border-torus-border-line",
                    "text-torus-text"
                )}
            >
                {item.AFVK || "—"}
            </span>
        ),
    },


    {
        id: "FNK",
        label: "Fabric",
        renderCell: (item) => (
            <span className="text-[0.75vw] text-torus-text whitespace-nowrap">
                {item.FNK || "—"}
            </span>
        ),
    },

    {
        id: "status",
        label: "Status",
        align: "center",
        renderCell: renderStatus,
    },

    {
        id: "node",
        label: "Node",
        renderCell: renderNode,
    },

    {
        id: "time",
        label: "Time",
        renderCell: renderTime,
    },
];
