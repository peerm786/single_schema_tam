"use client";
import React, { useEffect, useState } from "react";
import TopBar from "./TopBar";
import SettingsMenu from "./SettingsMenu";
import { Role } from "@/lib/types/settings.type";

export type MenuType =
  | "account"
  | "appearance"
  | "user"
  | "role"
  | "tenant"
  | "cdc";

// 1. Define the context type properly
interface SettingsContextType {
  activeMenu: MenuType;
  setActiveMenu: (activeMenu: MenuType) => void;

  userAddButtonRef: React.RefObject<HTMLButtonElement | null>;
  userEditButtonRef: React.RefObject<HTMLButtonElement | null>;

  selectedKeys: Set<number>;
  setSelectedKeys: React.Dispatch<React.SetStateAction<Set<number>>>;

  roles: Role[];
  setRoles: React.Dispatch<React.SetStateAction<Role[]>>;

  toggleStates: any[];
  setToggleStates: React.Dispatch<React.SetStateAction<any[]>>;

  searchTerm: string;
  setSearchTerm: React.Dispatch<React.SetStateAction<string>>;
}

const SettingsContext = React.createContext<SettingsContextType>({
  activeMenu: "tenant",
  setActiveMenu: () => {},

  userAddButtonRef: { current: null },
  userEditButtonRef: { current: null },

  selectedKeys: new Set(),
  setSelectedKeys: () => {},

  roles: [],
  setRoles: () => {},

  toggleStates: [],
  setToggleStates: () => {},

  searchTerm: "",
  setSearchTerm: () => {},
});

export const cdcTableList = [
  {
    table_name: "tam_app_deploy_dtl",
    label: "Release Management",
    cdc_enabled: false,
  },
  {
    table_name: "tam_rule_setup",
    label: "Rule Setup",
    cdc_enabled: false,
  },
  {
    table_name: "tam_system_setup",
    label: "System Setup",
    cdc_enabled: false,
  },
  {
    table_name: "tam_communication_template",
    label: "Communication Template",
    cdc_enabled: false,
  },
  {
    table_name: "tam_flow",
    label: "Flow",
    cdc_enabled: false,
  },
  {
    table_name: "tam_process",
    label: "Process",
    cdc_enabled: false,
  },
  {
    table_name: "tam_step",
    label: "Step",
    cdc_enabled: false,
  },
  {
    table_name: "tam_handler",
    label: "Handler",
    cdc_enabled: false,
  },
  {
    table_name: "tam_interface",
    label: "Interface",
    cdc_enabled: false,
  },
  {
    table_name: "tam_sch_job_template",
    label: "Scheduler Template",
    cdc_enabled: false,
  },
  {
    table_name: "tam_sch_scheduled_job",
    label: "Scheduler Job",
    cdc_enabled: false,
  },
];

const Settings = ({ children }: { children: React.ReactNode }) => {
  const [activeMenu, setActiveMenu] = React.useState<MenuType>("tenant");
  const userAddButtonRef = React.useRef<HTMLButtonElement>(null);
  const userEditButtonRef = React.useRef<HTMLButtonElement>(null);
  const [selectedKeys, setSelectedKeys] = React.useState<Set<number>>(
    new Set(),
  );
  const [roles, setRoles] = useState<Role[]>([]);
  const [toggleStates, setToggleStates] = useState<any[]>(cdcTableList);
  const [searchTerm, setSearchTerm] = useState<string>("");

  const switchActivemenu = (activeMenu: MenuType) => {
    setSelectedKeys(new Set());
    setActiveMenu(activeMenu);
  };

  return (
    <SettingsContext.Provider
      value={{
        activeMenu,
        setActiveMenu: switchActivemenu,
        userAddButtonRef,
        userEditButtonRef,
        selectedKeys,
        setSelectedKeys,
        roles,
        setRoles,
        toggleStates,
        setToggleStates,
        searchTerm,
        setSearchTerm
      }}
    >
      {/* Full viewport height, column layout */}
      <div className="w-full h-screen flex flex-col">
        {/* TopBar — fixed height at top */}
        <div className="h-16 shrink-0">
          <TopBar />
        </div>

        {/* Body — sidebar + content side by side */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-56 shrink-0 h-full overflow-y-auto">
            <SettingsMenu />
          </div>

          {/* Page content */}
          <main className="flex-1 h-full overflow-y-auto bg-torus-bg text-torus-text">
            {children}
          </main>
        </div>
      </div>
    </SettingsContext.Provider>
  );
};

export default Settings;

export const useSettings = () => {
  const context = React.useContext(SettingsContext);
  if (!context) throw new Error("useSettings must be used within Settings");
  return context;
};
