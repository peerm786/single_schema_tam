"use client";

import { PlusIcon } from "@/app/[tenant]/constants/SVGApplications";
import { Button, Input, SearchField } from "react-aria-components";
import { FiUsers } from "react-icons/fi";
import { IoSearchOutline } from "react-icons/io5";
import { MdDeleteOutline, MdOutlineAppRegistration } from "react-icons/md";
import { useManager } from "../managerContext";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import TorusDropDown from "@/components/dropdown";
import { IoIosArrowDown } from "react-icons/io";
import { useFetchSelectedApplicationTenants } from "@/lib/query/builder.query";
import { useEffect, useMemo, useState } from "react";
import { useTenant } from "../../TenantProvider";

const menuItems = [
  {
    key: "tenant-users",
    name: "Tenant Users",
    icon: FiUsers,
  },
  {
    key: "app-users",
    name: "App Users",
    icon: MdOutlineAppRegistration,
  },
];

export default function UserManagementLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const {
    searchTerm,
    setSearchTerm,
    isOpen,
    setIsOpen,
    isEdit,
    setIsEdit,
    selectedUser,
    setSelectedUser,
    selectedusers,
    setIsDeleteOpen,
    selectedApplicationTenantDetail,
    setSelectedApplicationTenantDetail,
  } = useManager();

  const { selectedApp, selectedCategory, } = useAppSelectorStore();
  const app = selectedApp?.code ?? "";
  const isAppSelected = !!app;

  const hasSelection = selectedusers && (selectedusers as any).size > 0;
  const tenant = useTenant();
  const { data: selectedApplicationTenants } =
    useFetchSelectedApplicationTenants(
      tenant,
      selectedCategory as string,
      app,
      selectedApp?.isSaasApplication,
    );

  useEffect(() => {
    if (selectedApplicationTenantDetail?.tenant_name) {
      const tenant_id = selectedApplicationTenants?.data?.find(
        (tenant: any) =>
          tenant.tenant_name === selectedApplicationTenantDetail?.tenant_name,
      )?.at_id;

      setSelectedApplicationTenantDetail((prev: any) => ({
        ...prev,
        at_id: tenant_id,
      }));
    }
  }, [
    selectedApplicationTenantDetail?.tenant_name,
    selectedApplicationTenants,
  ]);

  return (
    <div className="flex flex-col w-full h-full">
      {/* HEADER */}
      <div className="flex justify-between items-center px-3 py-2.5 border-b border-torus-border-line">
        <div className="flex flex-col gap-1 flex-1 min-w-0">
          <h1 className="text-[1vw] text-torus-text font-bold truncate">
            User Management
          </h1>
          <span className="text-torus-md text-torus-text-opacity-50 truncate">
            Manage tenant and application users
          </span>
        </div>

        <div className="flex items-center gap-[.3vw] px-[0.3vw]">
          {/* <SearchField className="flex flex-1 min-w-[16vw] items-center gap-2 bg-torus-bg-card border border-torus-border-line rounded-md px-3 py-[0.25vw]">
            <IoSearchOutline className="text-torus-text-opacity-50 shrink-0 size-[0.9vw]" />
            <Input
              placeholder="Search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent outline-none w-full text-torus-text text-torus-md placeholder:text-torus-text-opacity-50"
            />
          </SearchField> */}
          <SearchField className="flex flex-1 min-w-[24vw] items-center gap-2 bg-torus-bg-card border border-torus-border-line rounded-md px-4 py-[0.45vw]">
            <IoSearchOutline className="text-torus-text-opacity-50 shrink-0 size-[1.1vw]" />
            <Input
              placeholder="Search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent outline-none w-full text-torus-text text-[0.85vw] placeholder:text-torus-text-opacity-50"
            />
          </SearchField>
          <Button
            onPress={() => {
              setSelectedUser(null);
              setIsDeleteOpen(true);
            }}
            isDisabled={!hasSelection}
            className={` ${!hasSelection ? "opacity-50 cursor-not-allowed bg-red-300 border-red-500 " : "bg-red-600 border border-red-600"}  rounded-md px-3 py-[0.45vw] flex items-center justify-center`}
          >
            <MdDeleteOutline
              size="1vw"
              className="text-white"
              style={{ width: "1.3vw", height: "1.3vw" }}
            />
          </Button>

          <Button
            onPress={() => {
              // if (!isAppSelected) return;
              setIsEdit(false);
              setSelectedUser(null);
              setIsOpen(true);
            }}
            isDisabled={!isAppSelected}
            // className="bg-torus-accent-color border border-torus-border-line rounded-md p-[0.4vw] flex items-center justify-center"
            className={`bg-torus-accent-color rounded-lg px-3 py-[0.45vw] flex items-center justify-center
              ${!isAppSelected ? "opacity-40 cursor-not-allowed" : ""}
            `}
          >
            <PlusIcon
              height="1.3vw"
              width="1.3vw"
              fill="var(--torus-accent-text-color)"
            />
          </Button>

          {selectedApp?.isSaasApplication && <TorusDropDown
            items={
              selectedApplicationTenants?.data?.map((tenant: any) => ({
                key: tenant.tenant_id,
                label: tenant.tenant_name,
              })) || []
            }
            selected={[selectedApplicationTenantDetail?.tenant_name]}
            setSelected={(keys) =>
              setSelectedApplicationTenantDetail({
                tenant_name: keys[0],
              })
            }
            selectionMode="single"
            title={
              <div className="flex items-center justify-between w-[12vw]">
                <span
                  style={{ fontSize: "0.75vw", color: "var(--torus-text)" }}
                >
                  {selectedApplicationTenants?.data?.find(
                    (item: any) =>
                      item.tenant_name ===
                      selectedApplicationTenantDetail?.tenant_name,
                  )?.tenant_name || "Select Tenant"}
                </span>
                <IoIosArrowDown
                  size={18}
                  className="text-torus-text-opacity-50"
                  style={{ width: "2vw", height: "2vh", position: "absolute", right: "0.2vw", top: "50%", transform: "translateY(-50%)" }}
                />
              </div>
            }
            classNames={{
              buttonClassName:
                "relative flex pl-[0.58vw] py-[1vh] bg-torus-bg-card w-[14vw] border border-torus-text-opacity-15 rounded-lg  shrink-0",
              popoverClassName: "max-w-[16vw]" ,
            }}
          />}
        </div>
      </div>

      {/* BODY */}
      <div className="flex flex-1 min-h-0">
        {/* CONTENT */}
        <div className="flex-1 min-w-0 overflow-auto pt-[1.5vh] px-[1vw]">
          {children}
        </div>
      </div>
    </div>
  );
}
