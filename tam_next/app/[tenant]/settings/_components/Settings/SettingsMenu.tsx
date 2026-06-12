"use client";
import React from "react";
import { LuCircleUser, LuUsers, LuShield } from "react-icons/lu";
import { MdOutlineColorLens } from "react-icons/md";
import { MenuType, useSettings } from ".";

const tenantItems = [{ label: "Tenant", icon: LuCircleUser, key: "tenant" }];

const menuItems: { label: string; icon: React.ElementType; key: MenuType }[] = [
  { label: "My Account", icon: LuCircleUser, key: "account" },
  { label: "Appearance", icon: MdOutlineColorLens, key: "appearance" },
  { label: "User Roles", icon: LuShield, key: "role" },
  { label: "User Management", icon: LuUsers, key: "user" },
  { label: "CDC Table Config", icon: LuShield, key: "cdc" },
];

const SettingsMenu = () => {
  const { activeMenu, setActiveMenu } = useSettings();

  return (
    <div className="w-full h-full bg-torus-bg flex flex-col gap-1 px-3 py-4 border-r border-torus-border-line">
      <span className="text-torus-md font-semibold text-torus-text px-2 mb-2">
        Tenant Info
      </span>
      {tenantItems.map(({ label, icon: Icon, key }) => {
        const isActive = activeMenu === key;
        return (
          <button
            key={key}
            onClick={() => setActiveMenu(key as MenuType)}
            className={`
              w-full flex items-center gap-2 px-2 py-2 rounded-md
              text-[0.8vw] font-medium transition-colors duration-150
              outline-none cursor-pointer
              ${
                isActive
                  ? "text-torus-accent-color"
                  : "text-torus-text-opacity-50 hover:bg-torus-bg-card hover:text-torus-text"
              }
            `}
          >
            <Icon
              className={`size-[0.8vw] shrink-0 ${isActive ? "text-torus-accent-color" : "text-torus-text-opacity-50"}`}
            />
            <span>{label}</span>
          </button>
        );
      })}

      <span className="text-torus-md font-semibold text-torus-text px-2 mb-2">
        General
      </span>

      {menuItems.map(({ label, icon: Icon, key }) => {
        const isActive = activeMenu === key;
        return (
          <button
            key={key}
            onClick={() => setActiveMenu(key)}
            className={`
              w-full flex items-center gap-2 px-2 py-2 rounded-md
              text-[0.8vw] font-medium transition-colors duration-150
              outline-none cursor-pointer
              ${
                isActive
                  ? "text-torus-accent-color"
                  : "text-torus-text-opacity-50 hover:bg-torus-bg-card hover:text-torus-text"
              }
            `}
          >
            <Icon
              className={`size-[0.8vw] shrink-0 ${isActive ? "text-torus-accent-color" : "text-torus-text-opacity-50"}`}
            />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default SettingsMenu;
