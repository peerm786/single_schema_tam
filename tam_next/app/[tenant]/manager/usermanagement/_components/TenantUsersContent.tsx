"use client";

import TorusTable, { TableColumn } from "@/components/TorusTable_v2";
import {
  useCreateUser,
  useUpdateUser,
  useUsers,
} from "@/lib/query/user-management.query";
import { getCookie } from "@/lib/utils/cookiemgmt";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { BiPencil } from "react-icons/bi";
import { useManager } from "../../managerContext";
import DeleteUserModal from "./DeleteUserModal";
import { tenantUserColumns } from "./TenantManagerTableColumns";
import UserManagementModal from "./UserManagementModal";
import { useTenant } from "@/app/[tenant]/TenantProvider";

export default function TenantUsersContent() {
  const token = getCookie("token") ?? "";
  const tenant = useTenant();
  const {
    selectedCategory: ag,
    selectedApp,
  } = useAppSelectorStore();
  const app = selectedApp?.code ?? "";
  const {
    isOpen,
    setIsOpen,
    isEdit,
    setIsEdit,
    isDeleteOpen,
    setIsDeleteOpen,
    selectedUser,
    setSelectedUser,
    searchTerm,
    selectedusers,
    setSelectedUsers,
    selectedApplicationTenantDetail,
  } = useManager();

  const { data, isLoading } = useUsers(tenant, ag ?? "", app, token, selectedApplicationTenantDetail?.at_id);
  const { mutate: createUser } = useCreateUser();
  const { mutate: updateUser } = useUpdateUser(tenant, ag ?? "", app);

  const handleSubmit = (formData: any) => {
    const finalData = {
      ...formData,

      email:
        formData.email && formData.domain
          ? `${formData.email}${formData.domain}`
          : formData.email,

      accessProfile: formData.accessProfile ?? [],

      accessExpires: formData.accessExpires || null,

      isAppAdmin: formData.isAppAdmin ?? false,

      applicationTenantId: selectedApplicationTenantDetail?.at_id,
    };

    if (isEdit && selectedUser) {
      updateUser(
        {
          body: finalData,
          tenant,
          orgTuId: selectedUser.org_tu_id,
          ag: ag ?? "",
          app,
          token,
        },
        {
          onSuccess: () => {
            setIsOpen(false);
            setIsEdit(false);
          },
        },
      );
    } else {
      createUser(
        {
          body: finalData,
          tenant,
          ag: ag ?? "",
          app,
          token,
        },
        {
          onSuccess: () => {
            setIsOpen(false);
          },
        },
      );
    }
  };

  return (
    <div className="flex flex-col gap-[2vh] w-full">
      <div className="table-wrapper w-full relative">
        <TorusTable
          data={data ?? []}
          columns={tenantUserColumns as TableColumn<any>[]}
          selectionMode="multiple"
          stickyHeader
          selectedKeys={selectedusers as any}
          onSelectionChange={setSelectedUsers as any}
          rowActions={[
            {
              label: "",
              icon: (
                <BiPencil className="w-[1vw] h-[1vw] rotate-360 text-torus-text" />
              ),
              onClick: (event: React.MouseEvent, row: any) => {
                event.stopPropagation();
                setIsOpen(true);
                setIsEdit(true);
                setSelectedUser(row);
              },
            },
          ]}
          actionIndex={tenantUserColumns.length}
          className="w-full max-h-[75vh] overflow-y-auto"
          tableLayout="fixed"
          isLoading={isLoading}
          showSkeleton
          showSelection
        />

        <UserManagementModal
          isOpen={isOpen}
          onOpenChange={(val) => {
            setIsOpen(val);
            if (!val) setIsEdit(false);
          }}
          isEdit={isEdit}
          selectedUser={selectedUser}
          handleSubmit={handleSubmit}
          tenant={tenant}
        />

        <DeleteUserModal
          isOpen={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          tenant={tenant}
          orgTuIds={
            selectedUser
              ? [selectedUser.org_tu_id]
              : Array.from(selectedusers ?? ([] as any)).map(Number) || []
          }
          selectedUser={selectedUser}
          onDeleteSuccess={() => setSelectedUsers([])}
        />
      </div>
    </div>
  );
}
