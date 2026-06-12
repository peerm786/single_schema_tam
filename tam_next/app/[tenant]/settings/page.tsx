"use client";
import React from "react";
import { useSettings } from "./_components/Settings";
import UserManagement from "./_components/UserManagement";
import Appearance from "./_components/Settings/appearance";
import Account from "./_components/Settings/account";
import UserRole from "./_components/Settings/UserRoles";
import TenantProfile from "./_components/Settings/tenantInfo";
import CdcTableConfig from "./_components/Settings/CdcTableConfig";
// import UserRole from "./_components/Settings/UserRoles";

const page = () => {
  const { activeMenu } = useSettings();

  return (
    <div className="h-full">
      {(() => {
        if (activeMenu == "tenant") {
          return (
            <div>
              <TenantProfile />
            </div>
          );
        } else if (activeMenu == "appearance") {
          return (
            <div>
              <Appearance />
            </div>
          );
        } else if (activeMenu == "user") {
          return (
            <div>
              {" "}
              <h1 className="font-bold text-xl text-torus-text py-[2vh] px-[1.5vw]">
                User Management
              </h1>
              <div>
                <UserManagement />
              </div>
            </div>
          );
        } else if (activeMenu == "account") {
          return (
            <div>
              {" "}
              {/* <h1>My Account</h1> */}
              <div>
                <Account />
              </div>
            </div>
          );
        } else if (activeMenu == "role") {
          return (
            <div className="h-full">
              <UserRole />
            </div>
          );
        } else if (activeMenu == "cdc") {
          return (
            <div className="h-full">
              <CdcTableConfig />
            </div>
          );
        }
      })()}
    </div>
  );
};

export default page;
