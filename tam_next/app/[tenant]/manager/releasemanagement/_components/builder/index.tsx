import {
  ArrowBackward,
  ReleaseManagement_icon,
} from "@/app/[tenant]/constants/SVGApplications";
import { useAppearanceStore } from "@/lib/store/appearance";
import { cn, getTextColorForBackground } from "@/lib/utils/utility";
import React, { useContext, useEffect, useState } from "react";
import { Button, Tab, TabList, Tabs } from "react-aria-components";
import ArtifactKeyList from "./ArtifactKeyList";
import MenuItemAccordian from "./MenuItemAccordian";
import { TreeNode } from "@/lib/utils/menuItemTree";
import MobileMenuItems from "./MobileMenuItem";
import ApiKeysForBuilder from "./ApiKeys";
import { AxiosService } from "@/lib/utils/axiosService";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import LoadingScreenModal from "./LoadingScreen";
import { useFetchArtifactWithVersionQuery } from "@/lib/query/builder.query";
import SplashScreenModal from "./SplashScreen";
import MenuItemDocs from "./docs/MenuItemDocs";
import ApplicationInfo from "./ApplicationInfo";
import JSONEditor from "@/components/jsonEditor";
import DDLScripts from "./DDLScripts";
import { Toast } from "@/components/Toast";
import { useCreateAppDeployDetail } from "@/lib/query/manager.query";
import { useTenant } from "@/app/[tenant]/TenantProvider";
import { useManager } from "../../../managerContext";

type TabId =
  | "web"
  | "mobile"
  | "apis"
  | "webonboarding"
  | "mobileonboarding"
  | "docs"
  | "appinfo"
  | "deploymentdetails"
  | "databasescripts";

const TABS: { id: TabId; label: string }[] = [
  { id: "web", label: "Web Artifacts" },
  { id: "mobile", label: "Mobile Artifacts" },
  { id: "apis", label: "API Keys" },
  { id: "webonboarding", label: "Web Onboarding" },
  { id: "mobileonboarding", label: "Mobile Onboarding" },
  { id: "docs", label: "Docs" },
  { id: "appinfo", label: "App Info" },
  { id: "deploymentdetails", label: "Deployment Details" },
  { id: "databasescripts", label: "Database Scripts" },
];

export interface BuilderContextType {
  selectedTab: TabId;
  setSelectedTab: React.Dispatch<React.SetStateAction<TabId>>;
  webOnBoarding: Record<string, any>;
  setWebOnBoarding: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  mobileOnBoarding: Record<string, any>;
  setMobileOnBoarding: React.Dispatch<
    React.SetStateAction<Record<string, any>>
  >;
  mobileMenuItems: {
    [key: string]: TreeNode[];
  };
  setMobileMenuItems: React.Dispatch<React.SetStateAction<TreeNode[] | any>>;
  appearanceDataObj: Record<string, string>;
  setAppearanceDataObj: React.Dispatch<
    React.SetStateAction<Record<string, string>>
  >;
  applicationInfo: Record<string, any>;
  setApplicationInfo: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  script: string;
  setScript: React.Dispatch<React.SetStateAction<string>>;
}

export const BuilderContext = React.createContext<BuilderContextType | null>(
  null,
);

const Builder = ({
  setIsEditOpen,
}: {
  setIsEditOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const { editDeploy } = useManager();
  const [selectedTab, setSelectedTab] = useState<TabId>("web");
  const { fontSize } = useAppearanceStore();
  const [menuItemData, setMenuItemData] = useState<TreeNode[]>(
    editDeploy.webartifacts,
  );
  const [mobileMenuItems, setMobileMenuItems] = useState<TreeNode[] | any>(
    editDeploy.mobileartifacts,
  );
  const [webOnBoarding, setWebOnBoarding] = useState(editDeploy.webonboarding);
  const [mobileOnBoarding, setMobileOnBoarding] = useState(
    editDeploy.mobileonboarding,
  );
  const [apiKeys, setApiKeys] = useState<Record<string, Set<string>>>(
    editDeploy.apikeys,
  );
  const [appearanceDataObj, setAppearanceDataObj] = useState({});
  const [applicationDocs, setApplicationDocs] = useState(editDeploy.docs);
  const [applicationInfo, setApplicationInfo] = useState(editDeploy.app_info);
  const [leftJson, setLeftJson] = useState<any>(
    JSON.parse(JSON.stringify(editDeploy.deploymentartifactkeyvalue)),
  );
  const [script, setScript] = useState(editDeploy.ddl_changes);
  const createAppDetailMutation = useCreateAppDeployDetail();
  const token = getCookie("token");
  const user = token ? decodeToken(token) : null;
  const loginId = user?.loginId ?? "";
  const tenant = useTenant();

  const { data: artifactversions, isLoading: isArifactVersionsLoading } =
    useFetchArtifactWithVersionQuery(
      editDeploy.ag_code,
      editDeploy.app_code,
      false,
      editDeploy,
      undefined,
      undefined,
      tenant,
    );

  useEffect(() => {
    getAppearanceData();
  }, []);

  const getAppearanceData = async () => {
    try {
      const res = await AxiosService.get(`${tenant}/getAppearanceData`, {
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
        },
        params: {
          tenant: tenant.toUpperCase(),
          appGrpCode: editDeploy.ag_code,
          appCode: editDeploy.app_code,
        },
      });
      if (res.status === 200) {
        setAppearanceDataObj(res.data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleSave = async () => {
    try {
      let res;
      const payload = {
        tableName: "tam_app_deploy_dtl",
        data: {
          webartifacts: menuItemData,
          mobileartifacts: mobileMenuItems,
          webonboarding: webOnBoarding,
          mobileonboarding: mobileOnBoarding,
          apikeys: apiKeys,
          docs: applicationDocs,
          app_info: applicationInfo,
          deploymentartifactkeyvalue: leftJson,
          ddl_changes: script,
        },
        status: "UPDATE",
        username: loginId,
        recordId: editDeploy?.deploy_id,
        remarks: "No remarks added",
      };

      res = await createAppDetailMutation.mutateAsync(payload);

      if (!res?.success) {
        Toast("error", res?.message || "Update failed");
        return;
      }
      Toast("success", "Deploy detail updated successfully");

      setIsEditOpen(false);
    } catch (err) {
      console.error("Failed to update deploy detail:", err);
      Toast("error", "Failed to update deploy detail.");
    }
  };
  return (
    <BuilderContext.Provider
      value={{
        selectedTab,
        setSelectedTab,
        webOnBoarding,
        setWebOnBoarding,
        mobileOnBoarding,
        setMobileOnBoarding,
        mobileMenuItems,
        setMobileMenuItems,
        appearanceDataObj,
        setAppearanceDataObj,
        applicationInfo,
        setApplicationInfo,
        script,
        setScript,
      }}
    >
      <div className="w-full h-full bg-torus-bg">
        <div className="flex items-center w-full justify-between">
          <div className="flex flex-col gap-[.5vh] py-[1.5vh] px-[1vw]">
            <div className="flex items-center gap-[1vw]">
              <h1 className="flex gap-[.5vw] items-center text-torus-text-opacity-50 text-nowrap text-[0.85vw]">
                <ReleaseManagement_icon strokeColor="var(text-[0.97vw] --torus-text-opacity-50)" />
                Release Management
              </h1>
              {/* <span>{">"}</span> */}
              <span className="text-[0.97vw]">{">"}</span>

              <h1 className="flex gap-[0.35vw] items-center text-nowrap text-[0.97vw] text-torus-text font-semibold">
                DEP - {editDeploy?.deploy_id}
              </h1>
            </div>
            <div className="flex items-center gap-[1vw]">
              <span
                className=" cursor-pointer"
                onClick={() => setIsEditOpen(false)}
              >
                <ArrowBackward
                  height="1vw"
                  width="1vw"
                  fill="var(--torus-text)"
                />
              </span>
              <h1 className="flex gap-[0.35vw] items-center text-[0.97vw] text-torus-text font-semibold text-xl ">
                {/* <h1 className="flex flex-col w-[20.4vw] h-[6.4vh] gap-[0.7vw]"></h1> */}
                DEP - {editDeploy?.deploy_id}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-[.5vw] px-[1vw] py-[1vh]">
            <Tabs
              className="w-[55vw]"
              selectedKey={selectedTab}
              onSelectionChange={(key) => setSelectedTab(key as TabId)}
            >
              <TabList className="flex w-full px-[0.1vw] py-[.4vh] gap-[0.4vw] items-center border text-nowrap rounded-md text-torus-text bg-torus-bg-card border-torus-border mr-[0.5vw]">
                {TABS.map((tab) => (
                  <Tab
                    id={tab.id}
                    key={tab.id}
                    className={cn(
                      "text-center px-[0.45vw] py-[.8vh] w-1/2 outline-none rounded-md font-semibold cursor-pointer",
                      {
                        "bg-torus-bg border-torus-border":
                          tab.id === selectedTab,
                      },
                    )}
                    style={{ fontSize: `${fontSize * 0.65}vw` }}
                  >
                    {tab.label}
                  </Tab>
                ))}
              </TabList>
            </Tabs>

            <Button
              style={{
                backgroundColor: "var(--torus-accent-color)",
                fontSize: `${fontSize * 0.83}vw`,
                color: `${getTextColorForBackground("var(--torus-accent-color)")}`,
              }}
              onPress={handleSave}
              className="outline-none px-[1.01vw] py-[1.01vh] rounded-md"
            >
              Save
            </Button>
          </div>
        </div>
        <hr className="w-full" style={{ borderColor: "var(--torus-text-opacity-15)", opacity: 0.8 }} />
        <div className="flex w-full h-[83vh] overflow-y-auto px-[1vw] py-[0.5vh]">
        {/* <div className="flex w-[95%] mx-auto h-[83vh] overflow-y-auto px-[3.9vw] py-[1vh] pr-[7vw]"> */}
          {selectedTab === "web" ||
            selectedTab === "mobile" ||
            selectedTab === "apis" ? (
            <div className="flex w-full h-full pt-[1vh] flex-nowrap">
              <div className="w-[20%] rounded-lg">
                <ArtifactKeyList
                  bldcData={editDeploy}
                  artifactversions={artifactversions}
                  isArifactVersionsLoading={isArifactVersionsLoading}
                />
              </div>
              <div className="w-[80%] min-w-0 flex-shrink-0 flex-nowrap pl-[2.5vw]">
                {selectedTab == "web" ? (
                  <MenuItemAccordian
                    data={menuItemData}
                    setData={setMenuItemData}
                  />
                ) : selectedTab == "mobile" ? (
                  <MobileMenuItems />
                ) : (
                  <ApiKeysForBuilder data={apiKeys} setData={setApiKeys} />
                )}
              </div>
            </div>
          ) : selectedTab === "webonboarding" ? (
            <LoadingScreenModal
              artifactWithVersions={artifactversions}
              menuItemData={menuItemData}
            />
          ) : selectedTab === "mobileonboarding" ? (
            <SplashScreenModal artifactWithVersions={artifactversions} />
          ) : selectedTab === "docs" ? (
            <MenuItemDocs
              docs={applicationDocs}
              updateDocs={setApplicationDocs}
            />
          ) : selectedTab === "appinfo" ? (
            <ApplicationInfo />
          ) : selectedTab === "deploymentdetails" ? (
            <JSONEditor
              leftData={leftJson}
              setLeftData={setLeftJson}
              needCompare={false}
              title="JSON"
            />
          ) : (
            selectedTab === "databasescripts" && <DDLScripts />
          )}
        </div>
      </div>
    </BuilderContext.Provider>
  );
};

export default Builder;

export function useBuilder() {
  const context = useContext(BuilderContext);
  if (!context) {
    throw new Error(
      "useCommunication must be used within a CommunicationScreenContextProvider",
    );
  }
  return context;
}
