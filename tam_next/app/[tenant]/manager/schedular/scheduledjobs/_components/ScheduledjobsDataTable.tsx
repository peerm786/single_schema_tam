"use client";

import TorusTable from "@/components/TorusTable_v2";
import TorusModal from "@/components/modal";
import { useJobAction } from "@/lib/query/schedular/scheduledjobs/scheduledjobs.query";
import { getCookie } from "@/lib/utils/cookiemgmt";
import { useState } from "react";
import { getScheduledJobColumns } from "./ScheduledjobsColumns";
import { useTenant } from "@/app/[tenant]/TenantProvider";

interface Props {
    data: any[];
    isLoading: boolean;
    selectedKeys: Set<number>;
    setSelectedKeys: (keys: Set<number>) => void;
    onEdit: (row: any) => void;           // ← lifted up to page
    onDelete: (id: number) => void;       // ← lifted up to page
}

const ScheduledJobsDataTable = ({
    data,
    isLoading,
    selectedKeys,
    setSelectedKeys,
    onEdit,
    onDelete,
}: Props) => {
    const { mutate: doAction, isPending, variables   } = useJobAction();

    // Delete confirmation state — lives here, not in page
    const [deleteTarget, setDeleteTarget] = useState<any>(null);

    const pendingJobId = isPending 
    ? Array.isArray(variables?.body?.scheduledJobId)
        ? variables?.body?.scheduledJobId[0]  
        : String(variables?.body?.scheduledJobId ?? '')
    : null;
    const tenant = useTenant();
    const onAction = (id: string, action: "START" | "STOP") => {
        if (isPending) return;
        doAction({ tenant, body: { scheduledJobId: String(id), action } } as any);
    };

    const columns = getScheduledJobColumns(
        onAction,
        onEdit,
        (row) => setDeleteTarget(row),   // ← open confirmation modal
        pendingJobId    
    );

    return (
        <>
            <TorusTable
                data={data as any}
                selectedKeys={selectedKeys}
                onSelectionChange={setSelectedKeys as any}
                columns={columns as any[]}
                selectionMode="multiple"
                striped={false}
                stickyHeader
                className="w-full relative max-h-[75vh] overflow-y-auto"
                horizontalAlign="start"
                tableLayout="auto"
                showSkeleton
                showSelection
                isLoading={isLoading}
            />

            {/* DELETE CONFIRMATION MODAL */}
            <TorusModal
                isOpen={!!deleteTarget}
                onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
                title="Delete Scheduled Job"
                description={
                    <div className="flex flex-col gap-1.5 py-2 text-torus-lg text-torus-text">
                        <span>
                            Are you sure you want to delete{" "}
                            <span className="font-semibold">"{deleteTarget?.name}"</span>?
                        </span>
                        <span className="text-[0.7vw] text-torus-lg text-torus-text-opacity-50">
                            This action cannot be undone.
                        </span>
                    </div>
                }
                descriptionStyle="px-4 py-3"
                modelClassName="w-full max-w-[30vw]"
                confirmButton="Delete"
                cancelButton="Cancel"
                confirmButtonStyle="bg-red-700 text-white"
                cancelButtonStyle="bg-torus-bg-card text-torus-text text-torus-md"
                onConfirm={() => {
                    if (deleteTarget) {
                        onDelete(deleteTarget.schsj_id);
                        setDeleteTarget(null);
                    }
                }}
                onCancel={() => setDeleteTarget(null)}
            />
        </>
    );
};

export default ScheduledJobsDataTable;