"use client";
 
import { Information_icon } from "@/app/[tenant]/constants/SVGApplications";
import JSONEditor from "@/components/jsonEditor";
import TorusModal from "@/components/modal";
import { Toast } from "@/components/Toast";
import { useCreateAppDeployDetail } from "@/lib/query/manager.query";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import { useEffect, useState } from "react";
import { useManager } from "../../managerContext";
 
export default function JsonCompareModal({
    isOpen,
    onOpenChange,
}: {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { editDeploy, selectedKey } = useManager();
    const [leftJson, setLeftJson] = useState<any>({});
    const [remarks, setRemarks] = useState<string>("");
    const createAppDetailMutation = useCreateAppDeployDetail();
 
    const token = getCookie("token");
    const user = token ? decodeToken(token) : null;
    const loginId = user?.loginId ?? "";
 
    useEffect(() => {
        if (isOpen && editDeploy?.deploy_id) {
            const data = editDeploy["deploymentartifactkeyvalue"] ?? {};
            setLeftJson(JSON.parse(JSON.stringify(data)));
        }
    }, [isOpen, editDeploy, selectedKey]);
 
    const handleUpdate = async () => {
        try {
            let res;
            const payload = {
                tableName: 'tam_app_deploy_dtl',
                data: {...leftJson,id : undefined} ,
                status: "UPDATE",
                username: loginId,
                recordId: editDeploy?.deploy_id,
                remarks: remarks || "No remarks added",
            };
 
            res = await createAppDetailMutation.mutateAsync(payload);
 
            if (!res?.success) {
                Toast("error", res?.message || "Update failed");
                return;
            }
 
            Toast("success", "Deploy detail updated successfully");
 
            onOpenChange(false);
            setRemarks("");
        } catch (err) {
            console.error("Failed to update deploy detail:", err);
            Toast("error", "Failed to update deploy detail.");
        }
    };
 
    return (
        <TorusModal
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            title="JSON Editor & Update"
            description={
                <div className="flex items-center gap-2 text-torus-text text-[0.70vw]">
                    <Information_icon className="w-4 h-4 text-torus-accent-color" />
                    <span>Make changes to JSON and provide remarks before updating.</span>
                </div>
            }
            descriptionStyle="px-6 py-2 bg-torus-accent-color/20 rounded text-torus-text-opacity-35 flex items-center text-[0.70vw]"
            modelClassName="w-full max-w-[50vw] h-[90vh]"
            bodyStyle="flex flex-col h-full"
            body={
                <>
                    <div className="flex-1 overflow-auto">
                        <JSONEditor
                            leftData={leftJson}
                            setLeftData={setLeftJson}
                            needCompare={false}
                            title="JSON"
                        />
                    </div>
 
                    <div className="mt-4">
                        <textarea
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                            placeholder="Enter remarks before updating..."
                            className="w-full text-torus-md h-10 p-2 border border-torus-border-line rounded resize-none focus:ring-1 focus:ring-torus-accent-color outline-none"
                        />
                    </div>
                </>
            }
            cancelButton="Cancel"
            cancelButtonStyle="bg-torus-bg-card text-torus-text text-torus-md"
            confirmButton="Update"
            confirmButtonStyle="bg-torus-accent-color text-torus-accent-text-color text-torus-md"
            onConfirm={handleUpdate}
        />
    );
}
 