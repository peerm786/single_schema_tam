import { TableColumn } from "@/components/TorusTable_v2";
import TorusButton from "@/components/button";
import { MdDelete, MdEdit } from "react-icons/md";
import { FaPlay, FaStop } from "react-icons/fa";

interface JobLog {
    schjl_id: number;
    status: string;
}

interface ScheduledJob {
    schsj_id: number;
    name: string;
    status: string;
    timezone?: string;
    timeout_ms?: number;
    trs_created_by?: string;
    scheduler_info?: { cron?: string } | null;
    // sch_job_template?: { name?: string } | null;
    tam_sch_job_template?: { schjt_id?: number; name?: string } | null;
    sch_job_log?: JobLog[];
}

export function getLatestLogStatus(sch_job_log?: JobLog[]): string | null {
    if (!sch_job_log || sch_job_log.length === 0) return null;
    const latest = sch_job_log.reduce((prev, curr) =>
        BigInt(curr.schjl_id) > BigInt(prev.schjl_id) ? curr : prev
    );
    return latest.status;
}

export const getScheduledJobColumns = (
    onAction: (id: string, action: "START" | "STOP") => void,
    onEdit: (row: ScheduledJob) => void,
    onDeleteRequest: (row: ScheduledJob) => void, 
    pendingJobId?: string | null 
): TableColumn<ScheduledJob>[] => [
    {
        id: "name",
        label: "Job Name",
        isRowHeader: true,
    },
    // {
    //     id: "template",
    //     label: "Template",
    //     renderCell: (item) => item?.sch_job_template?.name ?? "-",
    // },
    {
        id: "template",
        label: "Template",
        renderCell: (item: any) => item?.tam_sch_job_template?.name ?? "-",
    },
    {
        id: "timezone",
        label: "Timezone",
        renderCell: (item) => item?.timezone ?? "-",
    },
    {
        id: "timeout_ms",
        label: "Timeout (ms)",  
        renderCell: (item) => item?.timeout_ms ?? "-",
    },
    {
        id: "trs_created_by",
        label: "Created By",
        renderCell: (item) => item?.trs_created_by ?? "-",
    },
    {
        id: "status",
        label: "Status",
        renderCell: (item) => {
            const status = item?.status;
            return (
                <span className={`px-2 py-1 rounded-md text-[0.65vw] ${
                    status === "ACTIVE"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-600"
                }`}>
                    {status === "ACTIVE" ? "ACTIVE" : "INACTIVE"}
                </span>
            );
        },
    },
    {
        id: "action",
        label: "Action",
        align:"start",
        renderCell: (item) => {
            const latestStatus = getLatestLogStatus(item.sch_job_log);
            const isRunning = latestStatus === "ACTIVE";
            const isThisJobPending = pendingJobId === String(item.schsj_id);

            return (
                <div className="flex items-center gap-[0.25vw]">

                    {/* START */}
                    <TorusButton
                        isDisabled={isRunning || isThisJobPending}
                        title="Start job"
                        onPress={() => onAction(String(item.schsj_id), "START")}
                        buttonClassName={`p-[0.35vw] rounded border outline-none transition-colors ${
                            isRunning
                                ? "opacity-40 cursor-not-allowed border-torus-border-line"
                                : "border-green-500 hover:bg-green-500/10 cursor-pointer"
                        }`}
                        Children={
                            <FaPlay
                                size={12}
                                className={isRunning ? "text-torus-text-opacity-50" : "text-green-500"}
                            />
                        }
                    />

                    {/* STOP */}
                    <TorusButton
                        isDisabled={!isRunning || isThisJobPending}
                        title="Stop job"
                        onPress={() => onAction(String(item.schsj_id), "STOP")} 
                        buttonClassName={`p-[0.35vw] rounded border outline-none transition-colors ${
                            !isRunning
                                ? "opacity-40 cursor-not-allowed border-torus-border-line"
                                : "border-red-500 hover:bg-red-500/10 cursor-pointer"
                        }`}
                        Children={
                            <FaStop
                                size={12}
                                className={!isRunning ? "text-torus-text-opacity-50" : "text-red-500"}
                            />
                        }
                    />

                    {/* EDIT */}
                    <TorusButton
                        title="Edit job"
                        onPress={() => onEdit(item)}
                        buttonClassName="p-[0.35vw] rounded border border-torus-border-line hover:bg-torus-bg outline-none cursor-pointer transition-colors"
                        Children={
                            <MdEdit size={13} className="text-torus-text" />
                        }
                    />

                    {/* DELETE */}
                    <TorusButton
                        title="Delete job"
                        onPress={() => onDeleteRequest(item)}
                        buttonClassName="p-[0.35vw] rounded border border-red-400 hover:bg-red-500/10 outline-none cursor-pointer transition-colors"
                        Children={
                            <MdDelete size={13} className="text-red-500" />
                        }
                    />

                </div>
            );
        },
    },
];