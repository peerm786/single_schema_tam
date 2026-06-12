

import { ComponentType } from "react";
import {
  Communication_icon,
  MessageMaster_icon,
  MessageSetup_icon,
  OPRMatrix_icon,
  ProcessFlow_icon,
  ReleaseManagement_icon,
  RuleSetup_icon,
  Schedular_icon,
  SystemSetup_icon,
  UserManagement_icon,
} from "../../constants/SVGApplications";

export interface SidebarItem {
  key: string;
  name: string;
  icon: ComponentType<any>;
  route: string;
}

export interface SidebarSection {
  configuration: SidebarItem[];
  monitoring: SidebarItem[];
}

export interface SidebarSectionIndex {
  configuration: SidebarItem[];
  monitoring: SidebarItem[];
  [key: string]: SidebarItem[];
}

export const sideBarTabs: SidebarSection = {
  configuration: [
    {
      key: "RM",
      name: "Release Management",
      icon: ReleaseManagement_icon,
      route: "/manager/releasemanagement",
    },
    {
      key: "OPR",
      name: "OPR Matrix",
      icon: OPRMatrix_icon,
      route: "/manager/oprMatrix",
    },
    {
      key: "UM",
      name: "User Management",
      icon: UserManagement_icon,
      route: "/manager/usermanagement",
    },
    {
      key: "RS",
      name: "Rule Setup",
      icon: RuleSetup_icon,
      route: "/manager/rulesetup",
    },
    {
      key: "SS",
      name: "System Setup",
      icon: SystemSetup_icon,
      route: "/manager/systemsetup",
    },
    {
      key: "PFS",
      name: "Process Flow Setup",
      icon: ProcessFlow_icon,
      route: "/manager/processflowsetup",
    },

    {
      key: "SR",
      name: "Scheduler",
      icon: Schedular_icon,
      route: "/manager/schedular",
    },
    // {
    //   key: "COM",
    //   name: "Communication",
    //   icon: Communication_icon,
    //   route: "/manager/communication",
    // },
    {
      key: "CA",
      name: "Change Approval",
      icon: UserManagement_icon,
      route: "/manager/changeapproval",
    },
    {
      key: "MM",
      name: "Message Master",
      icon: MessageMaster_icon,
      route: "/manager/messagemaster",
    },
    {
      key: "MS",
      name: "Message Setup",
      icon: MessageSetup_icon,
      route: "/manager/messagesetup",
    },
  ],

  monitoring: [
    {
      key: "LOG",
      name: "Logs",
      icon: UserManagement_icon,
      route: "/manager/logs",
    },
  ],
};
