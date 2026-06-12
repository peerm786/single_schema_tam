"use client";

import React from "react";
import { TableColumn } from "@/components/TorusTable_v2";
import { cn } from "@/lib/utils/utility";
import { IoArrowForward } from "react-icons/io5";



export interface SystemLog {
  id: string;
  CK: string;
  FNGK: string;
  FNK: string;
  CATK: string;
  AFGK: string;
  AFK: string;
  AFVK: string;
  USER: string;
  DateAndTime: string;

  AFSK?: {
    sessionInfo?: {
      user?: string;
      accessDetails?: string;
      client?: string;
    };
    errorDetails?: {
      T_ErrorSource?: string;
      T_ErrorGroup?: string;
      T_ErrorCategory?: string;
      T_ErrorType?: string;
      T_ErrorCode?: string;
      errorCode?: number;
      errorDetail?: {
        response?: string;
        status?: number;
        message?: string;
        name?: string;
      };
    };
    DateAndTime?: string;
  };
}



const formatTableDate = (dateString?: string) => {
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



const renderUser = (item: SystemLog) => {
  const user = item.AFSK?.sessionInfo?.user || item.USER;
  const client = item.AFSK?.sessionInfo?.client;

  return (
    <div className="flex flex-col gap-0.5 min-w-0">
      <span className="text-[0.78vw] font-semibold text-torus-text truncate">
        {user || "NA"}
      </span>
      {client && (
        <span
          className={cn(
            "text-[0.62vw] text-torus-text-opacity-50 truncate",
            "w-fit px-2 py-0.5 rounded-full",
            "bg-torus-bg-card border border-torus-border-line"
          )}
        >
          {client}
        </span>
      )}
    </div>
  );
};



const renderStatus = (item: SystemLog) => {
  // const failed = !!item.AFSK?.errorDetails?.errorCode;

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full",
        "text-[0.65vw] font-medium text-white whitespace-nowrap",
         "bg-red-500" 
      )}
    >
      Failed
    </span>
  );
};



const renderVersion = (item: SystemLog) => (
  <span
    className={cn(
      "inline-flex items-center px-2 py-0.5 rounded-full",
      "text-[0.65vw] font-medium whitespace-nowrap",
      "bg-torus-bg-card border border-torus-border-line text-torus-text"
    )}
  >
    {item.AFVK || "—"}
  </span>
);



const renderErrorCode = (item: SystemLog) => {
  const code = item.AFSK?.errorDetails?.errorCode;

  return code ? (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full",
        "text-[0.65vw] font-medium whitespace-nowrap",
        "bg-red-50 border border-red-200 text-red-500"
      )}
    >
      {code}
    </span>
  ) : (
    <span className="text-[0.7vw] text-torus-text-opacity-50">—</span>
  );
};



const renderErrorDescription = (item: SystemLog) => {
  const errorDetail = item.AFSK?.errorDetails?.errorDetail;
  const errorGroup = item.AFSK?.errorDetails?.T_ErrorGroup;
  const errorMessage =
    errorDetail?.message ||
    errorDetail?.response ||
    errorGroup ||
    null;

  if (!errorMessage) {
    return <span className="text-[0.7vw] text-torus-text-opacity-50">—</span>;
  }

  return (
    <div className="flex items-center gap-1.5 max-w-[22vw] min-w-0">
      {/* colored dot */}
      <span className="shrink-0 w-1.5 h-1.5 rounded-full bg-red-400" />
      <span
        className="text-[0.7vw] text-torus-text-opacity-50 truncate"
        title={errorMessage}
      >
        {errorMessage}
      </span>
    </div>
  );
};



const renderFabric = (item: SystemLog) => (
  <span className="text-[0.75vw] text-torus-text whitespace-nowrap">
    {item.FNGK || "—"}
  </span>
);

const renderCategory = (item: SystemLog) => (
  <span className="text-[0.75vw] text-torus-text whitespace-nowrap">
    {item.FNK || "—"}
  </span>
);



const renderTime = (item: SystemLog) => (
  <span className="text-[0.7vw] text-torus-text-opacity-50 whitespace-nowrap">
    {formatTableDate(item.DateAndTime)}
  </span>
);



export const columns: TableColumn<SystemLog>[] = [
  {
    id: "USER",
    label: "User",
    isRowHeader: true,
    renderCell: renderUser,
  },

  {
    id: "AFVK",
    label: "Version",
    renderCell: renderVersion,
  },

  {
    id: "FNGK",
    label: "Fabric",
    renderCell: renderFabric,
  },

  {
    id: "FNK",
    label: "Category",
    renderCell: renderCategory,
  },

  {
    id: "status",
    label: "Status",
    align: "center",
    renderCell: renderStatus,
  },

  {
    id: "errorCode",
    label: "Error Code",
    align: "center",
    renderCell: renderErrorCode,
  },

  {
    id: "errorDescription",
    label: "Error Description",
    renderCell: renderErrorDescription,
  },

  {
    id: "time",
    label: "Time",
    align: "center",
    renderCell: renderTime,
  },
];