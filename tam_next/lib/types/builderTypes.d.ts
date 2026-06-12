import { TreeNode } from "../../app/[tenant]/constants/MenuItemTree";

export type TenantObj = {
  code: string;
  name: string;
  logo?: string;
  type?: string;
};

export interface Nodedataprops {
  id: string;
  artifactName: Record<string, string>;
  node: Record<string, string>[];
  artifact: string;
  version: string;
  processId: string;
  status: string;
  time: string[];
  fabric: string;
}

export type selectedAppProps = {
  code: string;
  name: string;
  logo?: string;
  appLogo?: string;
  deploymentArtifactKey?: string;
  logType: string;
};

export interface filterationProps {
  closeModal: () => void;
  setKeyForReinitializeLogs: React.Dispatch<React.SetStateAction<number>>;
  showGeneralErrorLogs: boolean;
  setShowGeneralErrorLogs: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface logsHeaderProps extends Omit<filterationProps, "closeModal"> {
  handleLogTab: (e: "exception" | "log" | any) => void;
}

export interface logsSubHeaderProps {
  handleAppGroupselect: (appGrp: CodeName, tenant: string) => void;
  handleAppselect: (e: {
    code: string;
    name: string;
    deploymentArtifactKey?: string;
    logType: string;
  }) => void;
  handleVersionselect: (e: string) => void;
  handleNavigateToDPDiagram: (deploymentArtifactKey: string) => void;
}

export type NewContent =
  | string
  | string[]
  | Record<string, string>
  | Record<string, string>[]
  | TreeNode
  | TreeNode[]
  | undefined;

export type HandleUpdateJsonType = (
  path: string,
  newContent: NewContent,
  isDropContent?: boolean,
) => void;

export type HandleDragStart = (
  e: React.DragEvent<HTMLDivElement>,
  path: string,
) => void;

export type HandleDropNode = (
  e: React.DragEvent<HTMLDivElement>,
  path: string,
) => void;

export type handleDeleteKeys = (path: string, fab: string) => void;

type handleDeleteMenuGrp = (path: string) => void;

export type MenuType = "group" | "item";

export interface TreeNodeProps {
  node: TreeNode;
  level: number;
  path: string;
  handleUpdateJson: HandleUpdateJsonType;
  handleDropNode: HandleDropNode;
  handleDragStartOfNode: HandleDragStart;
  handleDeleteKeys: handleDeleteKeys;
  handleDeleteMenuGrp: handleDeleteMenuGrp;
  handleIconSelection: (icon: string) => void;
  iconSelection: null | string;
  setIconSelection: React.Dispatch<React.SetStateAction<null | string>>;
  nodeDragForMobile: boolean;
}

export interface TreeProps {
  data: TreeNode[];
  setData: (data: TreeNode[]) => void;
}
