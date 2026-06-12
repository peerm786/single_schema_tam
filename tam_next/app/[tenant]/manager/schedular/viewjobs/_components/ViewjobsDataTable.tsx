import TorusTable from "@/components/TorusTable_v2";
import { useGetAllSchJob, useGetAllSchJobTemplate } from "@/lib/query/schedular.query";
import { getCookie } from "@/lib/utils/cookiemgmt";
import { useState } from "react";
import { useGetJobActions } from "@/lib/query/viewjobs.query";
import { ViewJobColumns } from "./ViewjobsColumns";

const ViewJobsDataTable = () => {
    const token = getCookie("token") ?? "";
    const { data: viewJobsData, isLoading } = useGetJobActions({ token, enabled: true });
    const [selectedKeys, setSelectedKeys] = useState<Set<number>>(new Set());


    return (
        <>
            <TorusTable
                data={viewJobsData ?? []}
                selectedKeys={selectedKeys}
                columns={ViewJobColumns as any[]}
                selectionMode="multiple"
                striped={false}
                stickyHeader
                className="w-full relative max-h-[75vh] overflow-y-auto"
                horizontalAlign="start"
                tableLayout="fixed"
                showSkeleton          
                isLoading={isLoading}
                renderExpanded={(item: any) => {
                    const errorMsg = item?.error_msg;
                    if (!errorMsg) return null;

                    return (
                        <div className="flex flex-col gap-3">
                            <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2">
                                <div className="flex flex-col gap-0.5">
                                    <div className="flex justify-start items-center gap-[0.95vw]">
                                        <span className="mt-[0.05vw] shrink-0 text-red-500 text-[0.8vw]">⚠</span>
                                        <span className="text-[0.65vw] font-medium text-red-500 uppercase tracking-wide">Error</span>
                                    </div>
                                    <span className="text-[0.75vw] text-red-700 break-all">{errorMsg}</span>
                                </div>
                            </div>
                        </div>
                    );
                }}
            />
        </>

    );
};

export default ViewJobsDataTable