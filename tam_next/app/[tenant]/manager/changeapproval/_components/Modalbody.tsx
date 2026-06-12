"use client";

import { Information_icon } from "@/app/[tenant]/constants/SVGApplications";
import JSONEditor from "@/components/jsonEditor";
import TorusModal from "@/components/modal";
import { Toast } from "@/components/Toast";
import { useEffect, useState } from "react";
import { useManager } from "../../managerContext";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import { useApproveByInsert, useApprovedByUpdate } from "@/lib/query/manager.query";
import { useTenant } from "@/app/[tenant]/TenantProvider";

const deepEqual = (a: any, b: any) => {
    try {
        return JSON.stringify(a) === JSON.stringify(b);
    } catch {
        return false;
    }
};

export default function JsonCompareModal({
    isOpen,
    onOpenChange,
}: {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const tenant = useTenant()
    const { editApproval, user,selectedApproval } = useManager();
    const token = getCookie("token");
    const userInfo = token ? decodeToken(token) : null;
    const role = user?.role?.[0] ?? "MAKER";
    const loginId = userInfo?.loginId ?? "";
    const approveByInsertMutationMutation = useApproveByInsert(selectedApproval);
    const approvedByUpdateMutation = useApprovedByUpdate(selectedApproval);
    const [leftJson, setLeftJson] = useState<any>({});
    const [rightJson, setRightJson] = useState<any>({});
    const [remarks, setRemarks] = useState<string>("");

    useEffect(() => {
        if (editApproval?.approval_id) {
            setLeftJson(editApproval.original_data ?? {});
            setRightJson(editApproval.modified_data ?? {});
        }
    }, [editApproval]);

    // const handleAction = async (status: "APPROVED" | "REJECTED") => {
    //     if (!editApproval?.approval_id) return;

    //     try {
    //         let res;

    //         if (editApproval?.operation_type === "UPDATE") {
    //             res = await approvedByUpdateMutation.mutateAsync({
    //                 approvalId: Number(editApproval?.approval_id),
    //                 approvalStatus: status,
    //                 username: loginId,
    //                 remarks: remarks || "No remarks added",
    //             });
    //         } else {
    //             res = await approveByInsertMutationMutation.mutateAsync({
    //                 approvalId: Number(editApproval?.approval_id),
    //                 approvalStatus: status,
    //                 username: loginId,
    //                 remarks: remarks || "No remarks added",
    //             });
    //         }

    //         if (!res?.success) {
    //             Toast("error", res?.message || `${status} failed`);
    //             return;
    //         }

    //         Toast("success", `${status} updated successfully`);

    //         onOpenChange(false);
    //         setRemarks("");

    //     } catch (err) {
    //         console.error("Failed to update approval:", err);
    //         Toast("error", "Failed to update changes.");
    //     }
    // };

    const handleAction = async (status: "APPROVED" | "REJECTED") => {
        if (!editApproval?.approval_id) return;

        // ✅ Block if already in progress
        if (approveByInsertMutationMutation.isPending || approvedByUpdateMutation.isPending) return;

        try {
            let res;

            if (editApproval?.operation_type === "UPDATE") {
                res = await approvedByUpdateMutation.mutateAsync({
                    tenant,
                    approvalId: Number(editApproval?.approval_id),
                    approvalStatus: status,
                    username: loginId,
                    remarks: remarks || "No remarks added",
                });
            } else {
                res = await approveByInsertMutationMutation.mutateAsync({
                    tenant,
                    approvalId: Number(editApproval?.approval_id),
                    approvalStatus: status,
                    username: loginId,
                    remarks: remarks || "No remarks added",
                });
            }

            if (!res?.success) {
                Toast("error", res?.message || `${status} failed`);
                return;
            }

            Toast("success", `${status} updated successfully`);
            onOpenChange(false);
            setRemarks("");

        } catch (err) {
            console.error("Failed to update approval:", err);
            Toast("error", "Failed to update changes.");
        }
    };
    

    return (
        <TorusModal
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            title="JSON Compare & Approve"
            titleStyle="h-[6vh]"
            modelClassName="max-h-[98vh] h-full"
            bodyStyle="flex flex-col h-full"
            body={
                <>
                    <div className="flex-1 overflow-auto">
                        <JSONEditor
                            leftData={leftJson}
                            rightData={rightJson}
                            setLeftData={setLeftJson}
                            setRightData={setRightJson}
                            needCompare={true}
                            gitDiff={true}
                        />
                    </div>

                    <div className="mt-4">
                        <textarea
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                            placeholder="Enter remarks before approving/rejecting..."
                            className="w-full text-torus-md h-[5vh] p-2 border border-torus-border-line rounded resize-none focus:ring-1 focus:ring-torus-accent-color outline-none"
                        />
                    </div>
                </>
            }

            cancelButton="Reject"
            cancelButtonStyle="bg-torus-bg-card text-torus-text text-torus-md"
            confirmButton={
                "Approve"
            }
            confirmButtonStyle="bg-torus-accent-color text-torus-accent-text-color text-torus-md"
            onConfirm={() => handleAction("APPROVED")}
            onCancel={() => handleAction("REJECTED")}
        />
    );
}
