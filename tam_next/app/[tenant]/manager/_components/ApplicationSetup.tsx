"use client";
import { SaveIcon } from "@/app/[tenant]/constants/SVGApplications";
import { Toast } from "@/components/Toast";
import { useAppearanceStore } from "@/lib/store/appearance";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  Button,
  Input,
  SearchField,
  Tab,
  TabList,
  Tabs,
} from "react-aria-components";

import {
  useFetchAppSecurityData,
  useFetchSecurityTemplate,
  usePostOrganizationMutation,
} from "@/lib/query/opr.query";
import { IoSearchOutline } from "react-icons/io5";
import OPR from "../oprMatrix/_components";
import OrganizationLink from "./OrganizationLink";
import { OprMatrixSkeleton, OrganisationSetupSkeleton } from "./OPRSkeletons";
import { getCookie } from "@/lib/utils/cookiemgmt";
import { capitalize } from "@/lib/utils/utility";
import { useTenant } from "../../TenantProvider";

export interface AppSetupScreenContextType {
  orgGrpData: any;
  setOrgGrpData: React.Dispatch<React.SetStateAction<any>>;
  orgMasterData: any;
  setOrgMasterData: React.Dispatch<React.SetStateAction<any>>;
  securityData: any;
  setSecurityData: React.Dispatch<React.SetStateAction<any>>;
  searchTerm: string;
  setSearchTerm: React.Dispatch<React.SetStateAction<string>>;
  selectedTenant: string | null;
  selectedAppGrp: string | null;
  selectedApp: string | null;
  appProfileData: any;
  setAppProfileData: React.Dispatch<React.SetStateAction<any>>;
  srcOrgIds: Array<string>;
  assignedOPRList: Array<string>;
  isView: boolean;
  setIsView: React.Dispatch<React.SetStateAction<boolean>>;
  dragTypeRef: React.MutableRefObject<string>;
  deletedMasterIds: string[];
  setDeletedMasterIds: React.Dispatch<React.SetStateAction<string[]>>;
  deletedMatrixIds: string[];
  setDeletedMatrixIds: React.Dispatch<React.SetStateAction<string[]>>;
}

export const AppSetupScreenContext =
  React.createContext<AppSetupScreenContextType | null>(null);

const AppSetup = ({
  tenantAccess = "edit",
}: {
  tenantAccess?: "view" | "edit" | null | undefined;
}) => {
  const { fontSize } = useAppearanceStore();
  const tenant = useTenant()
  const {
    selectedCategory: ag,
    selectedApp: app,
  } = useAppSelectorStore();
  const token = getCookie("token");

  // ── Fetch all data from store values ──────────────────────────────────────
  const { data: appSecurityData, isLoading: isOprLoading } =
    useFetchAppSecurityData(tenant ?? "", ag ?? "", app ?? "", token as string);
  const { data: securityTemplateRaw } = useFetchSecurityTemplate(
    tenant ?? "",
    ag ?? "",
    app ?? "",
    token as string,
  );

  // ── Computed values from query data (memoized to prevent infinite loops) ──
  const securityTemplateData = useMemo(
    () =>
      (securityTemplateRaw ?? []).map((item: any) => ({
        accessProfile: item.accessProfile,
        dap: item.dap ?? "",
        organization: item.organization ?? [],
        orgGrp: item.orgGrp ?? [],
        "no.ofusers": item["no.ofusers"],
        createdOn: item.createdOn,
        roleUniqueId: item?.roleUniqueId,
        edit: "",
        assignedKeys: item?.assignedKeys ?? [],
      })),
    [securityTemplateRaw],
  );

  const assignedOPRList = useMemo<string[]>(() => {
    const reservedKeys = [
      "orgGrpId",
      "orgId",
      "subOrgGrpId",
      "subOrgId",
      "psGrpId",
      "psId",
      "roleGrpId",
      "roleId",
    ];
    const oprSet = new Set<string>();
    const traverse = (node: any) => {
      if (!node || typeof node !== "object") return;
      for (const key in node) {
        if (reservedKeys.includes(key) && typeof node[key] === "string")
          oprSet.add(node[key]);
        else if (typeof node[key] === "object") traverse(node[key]);
      }
    };
    if (Array.isArray(securityTemplateRaw)) {
      securityTemplateRaw.forEach((t: any) => {
        if (Array.isArray(t?.orgGrp)) traverse(t.orgGrp);
      });
    }
    return Array.from(oprSet);
  }, [securityTemplateRaw]);

  const srcOrgIds = useMemo<string[]>(() => {
    const set = new Set<string>();
    const traverse = (node: any) => {
      if (!node || typeof node !== "object") return;
      if (typeof node.srcId === "string") set.add(node.srcId);
      for (const key in node) {
        const v = node[key];
        if (Array.isArray(v)) v.forEach(traverse);
        else if (typeof v === "object" && v !== null) traverse(v);
      }
    };
    const matrix = appSecurityData?.orgMatrix ?? [];
    Array.isArray(matrix) ? matrix.forEach(traverse) : traverse(matrix);
    return Array.from(set);
  }, [appSecurityData]);

  // ── State ────────────────────────────────────────────────────────────────
  const [orgGrpData, setOrgGrpData] = useState<any>([]);
  const [appProfileData, setAppProfileData] = useState<any>({});
  const [securityData, setSecurityData] = useState<any>([]);
  const [isClient, setIsClient] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [masterState, setMasterState] = useState<Record<string, any>>({
    profile: {},
    org: [],
    st: [],
    user: [],
  });
  const selectedTenant = tenant;
  const selectedAppGrp = ag;
  const selectedApp = app;
  const [selectedOrgTab, setSelectedOrgTab] = useState<
    "Organization Setup" | "OPR Matrix"
  >("Organization Setup");
  const [orgMasterData, setOrgMasterData] = useState<any>([]);
  const [isView, setIsView] = useState<boolean>(false);
  const [deletedMasterIds, setDeletedMasterIds] = useState<string[]>([]);
  const [deletedMatrixIds, setDeletedMatrixIds] = useState<string[]>([]);
  const dragTypeRef = useRef("");
  const lastSavedMasterRef = useRef<string>("[]");
  const lastSavedMatrixRef = useRef<string>("[]");
  const postOrgDataMutation = usePostOrganizationMutation();

  const [isTabSwitching, setIsTabSwitching] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") setIsClient(true);
  }, []);

  // Sync app security data → state
  useEffect(() => {
    if (!appSecurityData) return;
    const orgMatrix = appSecurityData.orgMatrix ?? [];
    const orgMaster = appSecurityData.orgMaster ?? [];
    const appearance = appSecurityData.appearance ?? {};
    setOrgGrpData(orgMatrix);
    setOrgMasterData(orgMaster);
    setAppProfileData(appearance);
    lastSavedMatrixRef.current = JSON.stringify(orgMatrix);
    lastSavedMasterRef.current = JSON.stringify(orgMaster);
  }, [appSecurityData]);

  // Sync security template → state
  useEffect(() => {
    if (!securityTemplateData) return;
    setSecurityData(securityTemplateData);
    setMasterState((prev) => ({ ...prev, st: securityTemplateData }));
  }, [securityTemplateData]);

  const handleSaveButtonClick = async () => {
    if (!tenant || !ag || !app) {
      Toast("error", "Please select app group and app");
      return;
    }
    postOrgDataMutation.mutate({
      ag: ag ?? "",
      app: app ? app?.code : "",
      orgMasterData: orgMasterData,
      orgMatrixData: orgGrpData,
      token,
    });
  };

  if (!isClient) {
    return null;
  }

  return (
    <>
      <AppSetupScreenContext.Provider
        value={{
          orgGrpData,
          setOrgGrpData,
          orgMasterData,
          setOrgMasterData,
          securityData,
          setSecurityData,
          searchTerm,
          setSearchTerm,
          selectedTenant,
          selectedAppGrp,
          selectedApp,
          appProfileData,
          setAppProfileData,
          srcOrgIds,
          assignedOPRList,
          isView,
          setIsView,
          dragTypeRef,
          deletedMasterIds,
          setDeletedMasterIds,
          deletedMatrixIds,
          setDeletedMatrixIds,
        }}
      >
        <div className="flex flex-col h-full">
          {/* top part */}
          <div className="flex justify-between items-center px-3 py-2.5 border-b border-torus-border-line">
            <div className="flex flex-col gap-1 flex-1 min-w-0">
              <h1 className="text-[1vw] text-torus-text font-bold truncate">
                OPR Matrix
              </h1>
            </div>

            <div className="h-full flex items-stretch gap-2 flex-shrink-0">
              {/* Search */}
              <SearchField className="flex items-center gap-2 bg-torus-bg-card border border-torus-border-line rounded-md px-3 py-[0.25vw] w-[22vw] min-w-[20vw]">
                <IoSearchOutline className="text-torus-text-opacity-50 shrink-0 size-[0.9vw]" />

                <Input
                  placeholder="Search"
                  className="bg-transparent outline-none w-full text-torus-text text-torus-md placeholder:text-torus-text-opacity-50"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </SearchField>

              {/* Save Btn */}
              <Button
                onPress={handleSaveButtonClick}
                className={`outline-none h-full bg-[#1C274C] rounded-md px-[0.5vw] py-[0.92vh]`}
                isDisabled={tenantAccess != "edit" || isView || isTabSwitching}
              >
                <SaveIcon />
              </Button>

              {/* Tabs */}
              <div className="flex items-center w-[20vw] max-w-[22vw]">
                <Tabs
                  className="w-full px-[.5vw]"
                  selectedKey={selectedOrgTab}
                  onSelectionChange={(key) => {
                    setIsTabSwitching(true);
                    setSelectedOrgTab(key as typeof selectedOrgTab);
                    setTimeout(() => setIsTabSwitching(false), 300);
                  }}
                >
                  <TabList className="flex w-full p-[0.1vw] gap-[0.58vw] items-center border text-nowrap rounded-md text-torus-text bg-torus-bg-card border-torus-border">
                    {["Organization Setup", "OPR Matrix"].map((tab) => (
                      <Tab
                        id={tab}
                        key={tab}
                        className={`text-center p-[0.45vw] w-1/2 outline-none rounded-md font-semibold cursor-pointer ${tab === selectedOrgTab
                            ? "bg-torus-bg border-torus-border"
                            : ""
                          }`}
                        style={{
                          fontSize: `${fontSize * 0.72}vw`,
                        }}
                      >
                        {capitalize(tab)}
                      </Tab>
                    ))}
                  </TabList>
                </Tabs>
              </div>
            </div>
          </div>

          {/* bottom part */}
          <div className="flex-1 min-h-0 bg-torus-bg text-torus-text">
            <div className="w-full h-full px-3 py-2.5 overflow-auto">
              {isOprLoading || isTabSwitching ? (
                selectedOrgTab === "Organization Setup" ? (
                  <OrganisationSetupSkeleton />
                ) : (
                  <OprMatrixSkeleton />
                )
              ) : selectedOrgTab === "Organization Setup" ? (
                <OrganizationLink />
              ) : (
                <OPR assignedOPRList={assignedOPRList} />
              )}
            </div>
          </div>
        </div>
      </AppSetupScreenContext.Provider>
    </>
  );
};

export default AppSetup;

export function useAppSetup() {
  const context = useContext(AppSetupScreenContext);
  if (!context) {
    throw new Error(
      "useAppSetup must be used within a AppSetupScreenContextProvider",
    );
  }
  return context;
}
