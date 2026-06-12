"use client";

import { Information_icon } from "@/app/[tenant]/constants/SVGApplications";
import TorusModal from "@/components/modal";
import { useDeleteUser } from "@/lib/query/user-management.query";
import { getCookie } from "@/lib/utils/cookiemgmt";

export default function DeleteUserModal({
    tenant,
    isOpen,
    onOpenChange,
    orgTuIds,
    selectedUser,
    onDeleteSuccess,
}: {
    tenant: string;
    isOpen: boolean;
    onOpenChange: (val: boolean) => void;
    orgTuIds: number[];
    selectedUser?: any;
    onDeleteSuccess?: () => void;
}) {
    const token = getCookie("token");

    const { mutate: deleteUser } = useDeleteUser();
    const handleDelete = () => {
        deleteUser(
            { tenant, orgTuIds, token },
            {
                onSuccess: () => {
                    onOpenChange(false);
                    onDeleteSuccess?.();
                },
            }
        );
    };

    const isBulk = orgTuIds.length > 1;

    return (
        <TorusModal
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            title="Delete User"
            modelClassName="w-full max-w-[30vw]"
            bodyStyle="p-0 max-h-[70vh] overflow-y-auto"
            confirmButton="Delete"
            cancelButton="Cancel"
            confirmButtonStyle="bg-red-600 text-white text-torus-md"
            cancelButtonStyle="bg-torus-bg-card text-torus-text text-torus-md"
            descriptionStyle="bg-torus-accent-color/40 py-[0.55vw] text-torus-accent-text-color"
            onConfirm={handleDelete}
            onCancel={() => onOpenChange(false)}
            body={
                <div className="flex flex-col gap-4 p-4 text-[0.8vw] text-torus-text">

                    {/* Warning Message */}
                    <div className="flex flex-col gap-1">
                        <p className="font-medium text-[0.85vw]">
                            {isBulk
                                ? `Are you sure you want to delete ${orgTuIds.length} users?`
                                : "Are you sure you want to delete this user?"}
                        </p>
                        <p className="text-torus-text-opacity-60 text-torus-md">
                            This action will permanently remove the {isBulk ? "users" : "user"} and all associated data.
                        </p>
                    </div>

                    {/* Highlighted User Info */}
                    <div className="border border-torus-accent-color bg-torus-accent-color/10 rounded-md px-3 py-2">
                        <p className="text-[0.7vw] text-torus-text-opacity-50">
                            {isBulk ? "Users" : "User"}
                        </p>
                        <p className="font-semibold text-torus-md text-torus-accent-color">
                            {isBulk
                                ? `${orgTuIds.length} users selected`
                                : selectedUser?.loginId}
                        </p>
                    </div>

                </div>
            }
            description={
                <div className="flex items-start gap-2 text-torus-md text-torus-text">
                    <Information_icon className="w-4 h-4 text-torus-accent-color mt-[2px]" />
                    <div>
                        <span className="font-semibold">Note:</span>{" "}
                        This action is irreversible. Deleted users cannot be restored.
                    </div>
                </div>
            }
        />
    );
}
