"use client";
import React, { useMemo } from "react";
import { Button, Input, SearchField } from "react-aria-components";
import { LuSettings } from "react-icons/lu";
import { IoSearchOutline } from "react-icons/io5";
import { GoPlus } from "react-icons/go";
import { RiDeleteBin6Line } from "react-icons/ri";
import { RiSave3Line } from "react-icons/ri";
import { useSettings } from ".";
import { useAppearanceStore } from "@/lib/store/appearance";
import { useUserDataDeleteMutationQuery } from "@/lib/query/userList.query";
import { getCookie } from "@/lib/utils/cookiemgmt";
import {
  useRoleDataDeleteMutationQuery,
  useRoleDataUpdateMutationQuery,
  useRolesDataPostMutationQuery,
} from "@/lib/query/roles.query";
import { Role } from "@/lib/types/settings.type";
import { defaultRolePermissions } from "@/lib/utils/utility";
import { toast } from "react-toastify";
import { updateUser } from "@/lib/api/updateUser";
import { DeleteIcon, HomeIcon } from "@/app/[tenant]/constants/SVGApplications";
import Link from "next/link";
import { useUpdateCdcTableConfig } from "@/lib/query/cdcTableConfig.query";
import { useTenant } from "@/app/[tenant]/TenantProvider";
import DynamicModal from "@/components/dynamicModal";

const TopBar = () => {
  const { UserDetail, userInfo } = useAppearanceStore();

  const {
    userAddButtonRef,
    activeMenu,
    selectedKeys,
    setSelectedKeys,
    roles,
    setRoles,
    toggleStates,
    searchTerm,
    setSearchTerm,
  } = useSettings();
  const deleteUserMutation = useUserDataDeleteMutationQuery();
  const deleteRoleMutation = useRoleDataDeleteMutationQuery();
  const { mutate } = useRolesDataPostMutationQuery();
  const updateRoleMutation = useRoleDataUpdateMutationQuery(setRoles);
  const updateCdcTableMutation = useUpdateCdcTableConfig();
  const token = getCookie("token");
  const tenant = useTenant();

  const deleteButtonDisabled = useMemo(() => {
    if (activeMenu == "user" && selectedKeys.size == 0) {
      return true;
    } else if (activeMenu == "role" && selectedKeys.size == 0) {
      return true;
    } else if (
      activeMenu == "tenant" ||
      activeMenu == "account" ||
      activeMenu == "appearance"
    ) {
      return true;
    }
    return false;
  }, [activeMenu, selectedKeys]);

  const handleAdd = () => {
    if (activeMenu == "user" && userAddButtonRef.current) {
      userAddButtonRef.current.click();
    } else if (activeMenu == "role") {
      const availableMaxRoleId = roles.reduce(
        (max, role) => Math.max(max, role.id),
        0,
      );
      const maxRoleId = availableMaxRoleId ? availableMaxRoleId + 1 : 1;

      const payload = {
        role: `role ${maxRoleId}`,
        permissions: structuredClone(defaultRolePermissions),
      };

      mutate({
        tenant,
        payload,
      });
    }
  };

  const handleSave = async () => {
    if (activeMenu == "account") {
      const payload = {
        ...UserDetail,
        profile: userInfo?.profile, // ← add this line here
      };
      await updateUser({ tenant, payload, token });
    } else if (activeMenu === "role") {
      const payload = roles
        .filter((role) => role.modifyFlag)
        .map((role) => ({
          id: role.id,
          role: role.role,
          permissions: role.permissions,
          modifyFlag: role.modifyFlag,
        }));

      const res = await updateRoleMutation.mutateAsync({ tenant, payload });

      toast.success(res.message);
    } else if (activeMenu == "cdc") {
      await updateCdcTableMutation.mutate(toggleStates as any);
    }
  };

  const handleDelete = () => {
    if (activeMenu == "user") {
      deleteUserMutation.mutate({
        tenant,
        payload: Array.from(selectedKeys),
        token,
      });
      setSelectedKeys(new Set());
    } else if (activeMenu == "role") {
      deleteRoleMutation.mutate({ tenant, payload: Array.from(selectedKeys) });
      setSelectedKeys(new Set());
    }
  };

  return (
    <div className="w-full h-16 flex items-center justify-between px-4 bg-torus-bg border-b border-torus-border-line">
      {/* Left — Settings Icon + Title */}
      <div className="flex items-center gap-2">
        <LuSettings className="text-torus-text-opacity-50 size-[1.2vw]" />
        <span className="font-semibold text-torus-text text-[1vw]">
          Settings
        </span>
      </div>

      <div className="flex gap-[.5vw] items-center">
        {/* <Button onPress={}></Button> */}
        <Link
          href={`/${tenant}/manager/releasemanagement` as any}
          className="bg-torus-bg-card px-[.6vw] py-[1vh] rounded"
          prefetch={false}
        >
          <HomeIcon fill="var(--torus-text)" height="1vw" width="1vw" />
        </Link>
        {/* Center — Search Bar */}
        <SearchField className="flex items-center gap-2 border border-torus-border-line rounded-md px-3 py-1.5 bg-torus-bg w-[30vw]">
          <IoSearchOutline className="text-torus-text-opacity-50 shrink-0 size-[0.9vw]" />
          <Input
            placeholder="Search"
            className="bg-transparent outline-none w-full text-torus-text text-[0.85vw] placeholder:text-torus-text-opacity-50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </SearchField>
      </div>

      {/* Right — Action Buttons */}
      <div className="flex items-center gap-2">
        {/* Add Button */}
        <Button
          className="flex items-center justify-center rounded-md bg-torus-accent-color text-torus-accent-text-color size-[2.2vw] cursor-pointer pressed:opacity-80 hover:opacity-90 transition-opacity outline-none disabled:opacity-50 disabled:cursor-default"
          onPress={handleAdd}
          isDisabled={
            activeMenu == "tenant" ||
            activeMenu == "account" ||
            activeMenu == "appearance" ||
            activeMenu == "cdc"
          }
        >
          <GoPlus className="size-[1.1vw]" />
        </Button>

        {/* Delete Button */}

        <DynamicModal
          triggerButton={
            <Button
              className={
                "flex items-center justify-center rounded-md bg-[#e05252] text-[#fde8e8] size-[2.2vw] cursor-pointer pressed:opacity-80 hover:opacity-90 transition-opacity outline-none disabled:opacity-50 disabled:cursor-default"
              }
              isDisabled={
                deleteButtonDisabled ||
                activeMenu == "tenant" ||
                activeMenu == "cdc"
              }
            >
              <DeleteIcon fill="white" height="1vw" width="1vw" />
            </Button>
          }
          cancelLabel="cancel"
          deleteLabel="Confirm and Delete"
          title={`Delete ${activeMenu === "user" ? "User" : "Role"}`}
          message={`Are you sure you want to delete this ${activeMenu === "user" ? "User" : "Role"}?`}
          onDelete={handleDelete}
        />
        {/* Save Button */}
        <Button
          onClick={handleSave}
          className="flex items-center justify-center rounded-md bg-[#1e293b] text-white size-[2.2vw] cursor-pointer pressed:opacity-80 hover:opacity-90 transition-opacity outline-none disabled:opacity-50 disabled:cursor-default"
          isDisabled={
            activeMenu == "tenant" ||
            // activeMenu == "account" ||
            activeMenu == "appearance"
          }
        >
          <RiSave3Line className="size-[1vw]" />
        </Button>
      </div>
    </div>
  );
};
export const userAddButtonRef = React.createRef<HTMLButtonElement>();
export default TopBar;
