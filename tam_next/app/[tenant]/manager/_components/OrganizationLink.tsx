import React, { useRef, useState } from "react";
import { useAppSetup } from "./ApplicationSetup";
import { v4 as uuidv4 } from "uuid";
import _ from "lodash";
import { FaRegFolderOpen } from "react-icons/fa";
import { LuBuilding2 } from "react-icons/lu";
import {
  DownArrow,
  DeleteIcon,
  SixDotsSvg,
  PlusIcon,
  EditIcon,
  ThreeDots,
} from "@/app/[tenant]/constants/SVGApplications";
import {
  Button,
  Dialog,
  DialogTrigger,
  Modal,
  ModalOverlay,
  Popover,
} from "react-aria-components";
import AddGroupLevelModal from "./AddGroupLevelModal";
import { cn, hexWithOpacity } from "@/lib/utils/utility";
import { Toast } from "@/components/Toast";
import { useAppearanceStore } from "@/lib/store/appearance";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useSaveOprMasterMutation } from "@/lib/query/opr.query";
import { getCookie } from "@/lib/utils/cookiemgmt";
import { useTenant } from "../../TenantProvider";

interface OrgLinkContextType {
  collapsedItems: Record<string, boolean>;
  toggleDropdown: (code: string) => void;
  handleDrop: (
    targetPath: string,
    droppedData: any,
    dropType: "orgGrp" | "org" | "subOrg",
  ) => void;
  handleRemoveFromLink: (path: string) => void;
  orgMaster: any[];
  setOrgMaster: React.Dispatch<React.SetStateAction<any[]>>;
  addOrgMasterContent: (
    path: string,
    value: { code: string; name: string },
    parentCode: string,
  ) => void;
  editOrgMasterContent: (
    path: string,
    value: { code: string; name: string },
  ) => void;
  deleteOrgMasterContent: (path: string, index: number) => void;
}

const OrgLinkContext = React.createContext<OrgLinkContextType | null>(null);

const OrganizationLink = () => {
  const { fontSize, accentColor, userId } = useAppearanceStore();
  const [collapsedItems, setCollapsedItems] = useState<Record<string, boolean>>(
    {},
  );
  const tenant = useTenant()
  const {
    orgGrpData: linkedOrgData,
    setOrgGrpData: setLinkedOrgData,
    orgMasterData: orgMaster,
    setOrgMasterData: setOrgMaster,
  } = useAppSetup();
  const postOPRMaster = useSaveOprMasterMutation();
  const { selectedApp, selectedCategory } =
    useAppSelectorStore();
  const token = getCookie("token");

  const toggleDropdown = (id: string) => {
    setCollapsedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getResource = (path: string) => {
    const copyOfLinkedData = structuredClone(linkedOrgData);
    return _.get(copyOfLinkedData, path) || [];
  };

  const setResource = (path: string, value: any) => {
    const copyOfLinkedData = structuredClone(linkedOrgData);
    _.set(copyOfLinkedData, path, value);
    setLinkedOrgData(copyOfLinkedData);
  };

  const updateRecursively = (
    data: any,
    {
      replaceCode = false,
      sourceCode = "",
      targetCode = "",
      replaceIds = false,
    } = {},
  ): any => {
    if (Array.isArray(data)) {
      return data.map((item) =>
        updateRecursively(item, {
          replaceCode,
          sourceCode,
          targetCode,
          replaceIds,
        }),
      );
    }

    if (typeof data === "object" && data !== null) {
      const updated: Record<string, any> = {};

      for (const [key, value] of Object.entries(data)) {
        if (replaceIds && key.toLowerCase().endsWith("id")) {
          updated[key] = uuidv4();
        } else if (
          replaceCode &&
          key.toLowerCase().endsWith("code") &&
          typeof value === "string"
        ) {
          updated[key] = value.replace(sourceCode, targetCode);
        } else if (typeof value === "object") {
          updated[key] = updateRecursively(value, {
            replaceCode,
            sourceCode,
            targetCode,
            replaceIds,
          });
        } else {
          updated[key] = value;
        }
      }

      return updated;
    }

    return data;
  };

  const checkCodeExist = (data: any[], code: string) => {
    return data.find((val) =>
      Object.entries(val).find(([key, value]) => {
        if (
          key.toLowerCase().includes("code") &&
          typeof value === "string" &&
          value.split("-").pop() === code.split("-").pop()
        ) {
          return true;
        }
        return false;
      }),
    );
  };

  const handleDrop = (
    targetPath: string,
    droppedData: any,
    dropType: "orgGrp" | "org" | "subOrg",
  ) => {
    const resource = getResource(targetPath);

    const codeKey =
      dropType === "orgGrp"
        ? "orgGrpCode"
        : dropType === "org"
          ? "orgCode"
          : "subOrgCode";

    const codeValue = droppedData[codeKey];

    if (!codeValue) {
      Toast("warning", "Invalid data - code not found");
      return;
    }

    const isCodeExist = checkCodeExist(resource, codeValue);
    if (isCodeExist) {
      Toast("warning", "Item with same code already exists");
      return;
    }

    let dataToAdd: any;

    if (dropType === "orgGrp") {
      dataToAdd = {
        orgGrpCode: droppedData.orgGrpCode,
        orgGrpName: droppedData.orgGrpName,
        srcId: droppedData.orgGrpId,
        orgGrpId: uuidv4(),
        org: [],
      };
    } else if (dropType === "org") {
      const pathParts = targetPath.split(".");
      const isSubOrgGrp = pathParts.includes("subOrgGrp");

      if (isSubOrgGrp) {
        // Dropping into sub-org group
        dataToAdd = {
          subOrgCode: droppedData.orgCode,
          subOrgName: droppedData.orgName,
          srcId: droppedData.orgId,
          subOrgId: uuidv4(),
          psGrp: droppedData.psGrp || [],
        };
      } else {
        // Dropping into org group
        dataToAdd = {
          orgCode: droppedData.orgCode,
          orgName: droppedData.orgName,
          srcId: droppedData.orgId,
          orgId: uuidv4(),
          psGrp: droppedData.psGrp || [],
        };
      }
    }

    setResource(targetPath, [...resource, dataToAdd]);
    Toast("success", "Item added to link successfully");
  };

  const handleRemoveFromLink = (path: string) => {
    const pathParts = path.split(".");
    const indexToRemove = parseInt(pathParts.pop() || "0");
    const parentPath = pathParts.join(".");
    if (!parentPath) {
      setLinkedOrgData((prev: any) =>
        prev.filter((_: any, idx: number) => idx !== indexToRemove),
      );
      Toast("success", "Item removed from link");
      return;
    }
    const resource = getResource(parentPath);
    const updatedResource = resource.filter(
      (_: any, idx: number) => idx !== indexToRemove,
    );
    setResource(parentPath, updatedResource);
    Toast("success", "Item removed from link");
  };

  // ============= ORG MASTER MANAGEMENT FUNCTIONS =============
  const checkCodeExistInMaster = (
    data: Record<string, any>[],
    code: string,
  ) => {
    return data.find((val) =>
      Object.entries(val).find(([key, value]) => {
        if (
          key.toLowerCase().includes("code") &&
          typeof value === "string" &&
          value.split("-").pop() === code.split("-").pop()
        ) {
          return true;
        }
        return false;
      }),
    );
  };

  const addOrgMasterContent = (
    path: string,
    value: { code: string; name: string },
    parentCode: string,
  ) => {
    const depthOfPath = path.split(".").length;
    if (!value.code || !value.name) {
      Toast("warning", "Please fill all the fields");
      return;
    }

    const valueToBeAdded: Record<string, any> = {};
    const copyOfOrgMaster = structuredClone(orgMaster);

    switch (depthOfPath) {
      case 1:
        // Adding org group
        valueToBeAdded["orgGrpCode"] = value.code;
        valueToBeAdded["orgGrpName"] = value.name;
        valueToBeAdded["orgGrpId"] = uuidv4();
        valueToBeAdded["org"] = [];

        const isExist = checkCodeExistInMaster(
          copyOfOrgMaster,
          `${parentCode}${value.code}`,
        );
        if (isExist) {
          Toast("warning", "Code already exists");
          return;
        } else {
          postOPRMaster.mutate({
            ag: selectedCategory!,
            app: selectedApp,
            body: [valueToBeAdded],
            token: token,
            tenant: tenant,
            username: userId!,
          });
          // setOrgMaster((prev: any) => [...prev, valueToBeAdded]);
          return;
        }
      case 2:
        // Adding org
        valueToBeAdded["orgCode"] = value.code;
        valueToBeAdded["orgName"] = value.name;
        valueToBeAdded["orgId"] = uuidv4();
        valueToBeAdded["psGrp"] = [];
        valueToBeAdded["subOrg"] = [];
        break;
      default:
        break;
    }

    const resource = _.get(copyOfOrgMaster, path) || [];
    const isExist = checkCodeExistInMaster(resource, value.code);
    if (isExist) {
      Toast("warning", "Code already exists");
    } else {
      _.set(copyOfOrgMaster, path, [...resource, valueToBeAdded]);
      setOrgMaster(copyOfOrgMaster);
    }
  };

  const editOrgMasterContent = (
    path: string,
    value: { code: string; name: string },
  ) => {
    const copyOfOrgMaster = structuredClone(orgMaster);
    const resource = _.get(copyOfOrgMaster, path);

    if (resource && typeof resource === "object") {
      Object.keys(resource).forEach((key) => {
        if (key.toLowerCase().endsWith("name")) {
          resource[key] = value.name;
        }
      });
      _.set(copyOfOrgMaster, path, resource);
      setOrgMaster(copyOfOrgMaster);
    }
  };

  const deleteOrgMasterContent = (path: string, deletionIndex: number) => {
    const copyOfOrgMaster = structuredClone(orgMaster);
    let resource: any[] = _.get(copyOfOrgMaster, path);
    resource = resource.filter((_, idx) => idx !== deletionIndex);
    _.set(copyOfOrgMaster, path, resource);
    setOrgMaster(copyOfOrgMaster);
  };

  const handleOrgDroppedIntoOrg = (
    targetOrgPath: string,
    droppedOrgData: any,
  ) => {
    // When an org is dropped into another org, create/add to subOrgGrp
    const subOrgGrpPath = `${targetOrgPath}.subOrgGrp`;
    const existingSubOrgGrps = getResource(subOrgGrpPath) || [];

    // Create a new sub-org group or add to existing
    if (existingSubOrgGrps.length === 0) {
      // Create first sub-org group
      const newSubOrgGrp = {
        subOrgGrpCode: `${droppedOrgData.orgCode}-SOG`,
        subOrgGrpName: `${droppedOrgData.orgName} Group`,
        subOrgGrpId: uuidv4(),
        subOrg: [
          {
            subOrgCode: droppedOrgData.orgCode,
            subOrgName: droppedOrgData.orgName,
            subOrgId: uuidv4(),
            psGrp: droppedOrgData.psGrp || [],
          },
        ],
      };
      setResource(subOrgGrpPath, [newSubOrgGrp]);
    } else {
      // Add to first existing sub-org group
      const subOrg = {
        subOrgCode: droppedOrgData.orgCode,
        subOrgName: droppedOrgData.orgName,
        subOrgId: uuidv4(),
        psGrp: droppedOrgData.psGrp || [],
      };

      const updatedSubOrgGrps = [...existingSubOrgGrps];
      updatedSubOrgGrps[0].subOrg.push(subOrg);
      setResource(subOrgGrpPath, updatedSubOrgGrps);
    }

    Toast("success", "Organization converted to sub-organization");
  };

  return (
    <OrgLinkContext.Provider
      value={{
        collapsedItems,
        toggleDropdown,
        handleDrop,
        handleRemoveFromLink,
        orgMaster,
        setOrgMaster,
        addOrgMasterContent,
        editOrgMasterContent,
        deleteOrgMasterContent,
      }}
    >
      <div className="flex w-full h-full gap-[1vw]">
        {/* LEFT PANEL - Organization Master */}
        <div className="w-1/2 h-full flex flex-col border rounded-lg border-torus-border">
          {/* Header */}
          <div className="flex items-center justify-between px-[1vw] py-[1.5vh] border-b border-torus-border">
            <h2
              style={{ fontSize: `${fontSize * 0.9}vw` }}
              className="font-semibold text-torus-text"
            >
              Available Organizations
            </h2>

            <AddOrgGroupButton />
          </div>

          {/* Scrollable Content */}
          <div className="flex flex-col gap-[1vh] px-[0.5vw] py-[1.5vh] flex-1 min-h-0 overflow-y-auto">
            {orgMaster.map((orgGrp: any, orgGrpIndex: number) => (
              <LeftPanelOrgGroup
                key={orgGrpIndex}
                orgGrp={orgGrp}
                orgGrpIndex={orgGrpIndex}
              />
            ))}
          </div>
        </div>

        {/* RIGHT PANEL - Linked Organization Structure */}
        <div className="w-1/2 h-full flex flex-col border rounded-lg border-torus-border">
          {/* Header */}
          <div className="flex items-center justify-between px-[1vw] py-[1.5vh] border-b border-torus-border">
            <h2
              style={{ fontSize: `${fontSize * 0.9}vw` }}
              className="font-semibold text-torus-text"
            >
              Organization Links
            </h2>
          </div>

          {/* Scroll Area */}
          <div
            className="flex flex-col gap-[1vh] px-[0.5vw] py-[1.5vh] flex-1 min-h-0 overflow-y-auto"
            onDragOver={(e) => {
              e.preventDefault();
              e.currentTarget.style.borderColor = accentColor;
            }}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.style.borderColor = "";
              const type = e.dataTransfer.getData("type");
              const data = JSON.parse(e.dataTransfer.getData("data"));
              if (
                Array.isArray(linkedOrgData) &&
                linkedOrgData.find(
                  (orgGrp: any) => orgGrp.orgGrpCode === data.orgGrpCode,
                )
              ) {
                Toast("warning", "Organization group already linked");
                return;
              }

              if (type === "orgGrp") {
                let orgArr =
                  data["org"] && Array.isArray(data["org"])
                    ? data["org"].map((org) => ({
                        ...org,
                        srcId: org.orgId,
                        orgId: uuidv4(),
                      }))
                    : [];
                const newOrgGrp = {
                  orgGrpCode: data.orgGrpCode,
                  orgGrpName: data.orgGrpName,
                  srcId: data.orgGrpId,
                  orgGrpId: uuidv4(),
                  org: orgArr,
                };
                setLinkedOrgData([...linkedOrgData, newOrgGrp]);
                Toast("success", "Organization group added to links");
              }
            }}
            onDragLeave={(e) => (e.currentTarget.style.borderColor = "")}
          >
            {linkedOrgData.length === 0 ? (
              <div className="flex flex-1 items-center justify-center border-2 border-dashed border-torus-border rounded-lg">
                <p className="text-torus-text-opacity-50 text-torus-md">
                  Drag organization groups here to create links
                </p>
              </div>
            ) : (
              linkedOrgData.map((orgGrp: any, orgGrpIndex: number) => (
                <RightPanelOrgGroup
                  key={orgGrpIndex}
                  orgGrp={orgGrp}
                  orgGrpIndex={orgGrpIndex}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </OrgLinkContext.Provider>
  );
};

// Add Org Group Button
const AddOrgGroupButton = () => {
  const { accentColor, fontSize, theme } = useAppearanceStore();
  const { addOrgMasterContent, orgMaster } = useOrgLink();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const { selectedApp } = useAppSelectorStore();

  return (
    <DialogTrigger isOpen={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
      <Button
        style={{ backgroundColor: accentColor }}
        className="outline-none rounded-md px-[0.4vw] py-[0.4vw] disabled:opacity-50"
        isDisabled={!selectedApp}
      >
        <PlusIcon fill="white" height=".8vw" width=".8vw" />
      </Button>
      <ModalOverlay className="fixed z-[100] top-0 left-0 w-screen h-screen bg-black/40 flex items-center justify-center outline-none">
        <Modal isDismissable className="outline-none">
          <Dialog className="rounded-lg outline-none bg-torus-bg text-torus-text">
            {({ close }) => (
              <AddGroupLevelModal
                close={close}
                path={`${orgMaster.length}`}
                addFunction={addOrgMasterContent}
                parentCode=""
                modalTitle="Add Organization Group"
                modalSubText="Create a new organization group."
                resourceField="organization group"
              />
            )}
          </Dialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
};

// LEFT PANEL COMPONENTS
const LeftPanelOrgGroup = ({
  orgGrp,
  orgGrpIndex,
}: {
  orgGrp: any;
  orgGrpIndex: number;
}) => {
  const { accentColor, fontSize, theme } = useAppearanceStore();
  const {
    collapsedItems,
    toggleDropdown,
    addOrgMasterContent,
    editOrgMasterContent,
    deleteOrgMasterContent,
    setOrgMaster,
    orgMaster,
  } = useOrgLink();
  const { srcOrgIds, dragTypeRef, setDeletedMasterIds } = useAppSetup();
  const isOpen = !collapsedItems[orgGrp.orgGrpId];
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleDragStart = (e: React.DragEvent) => {
    dragTypeRef.current = "orgGrp";
    e.dataTransfer.setData("type", "orgGrp");
    e.dataTransfer.setData("data", JSON.stringify(orgGrp));
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      style={{
        backgroundColor: hexWithOpacity(accentColor, 0.1),
      }}
      className="flex flex-col gap-[1vh] w-full rounded-lg px-[1vw] py-[1.5vh] cursor-grab active:cursor-grabbing"
    >
      <div className="flex justify-between items-center">
        <div
          onClick={() => toggleDropdown(orgGrp.orgGrpId)}
          className="flex gap-[0.5vw] items-center flex-1"
          style={{ fontSize: `${fontSize * 0.7}vw` }}
        >
          <span
            className={`transition-transform duration-300 ${
              isOpen ? "rotate-[360deg]" : "rotate-[270deg]"
            }`}
          >
            <DownArrow fill={theme["textOpacity/35"]} />
          </span>
          <FaRegFolderOpen color={theme["text"]} />
          <span>{orgGrp.orgGrpName}</span>
          <span
            style={{ fontSize: `${fontSize * 0.6}vw` }}
            className="text-torus-text-opacity-50"
          >
            ({orgGrp.orgGrpCode})
          </span>
        </div>

        {/* Three Dots Menu */}
        <DialogTrigger isOpen={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
          <Button className="flex outline-none p-[0.3vw] items-center rounded rotate-90">
            <ThreeDots fill={theme["text"]} />
          </Button>
          <Popover>
            <Dialog className="border outline-none rounded-lg border-torus-border bg-torus-bg-card text-torus-text">
              <div className="flex flex-col px-[0.46vw] py-[0.58vh] gap-[0.58vh]">
                <div
                  className="outline-none p-[0.29vw] leading-[2.22vh] flex items-center gap-[0.5vw] cursor-pointer hover:bg-torus-bg-hover rounded"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsPopoverOpen(false);
                    setTimeout(() => setIsAddModalOpen(true), 100);
                  }}
                  style={{ fontSize: `${fontSize * 0.72}vw` }}
                >
                  <PlusIcon
                    height=".8vw"
                    width=".8vw"
                    fill="var(--torus-text-opacity-50)"
                  />
                  Add Organization
                </div>
                <div
                  className="outline-none p-[0.29vw] leading-[2.22vh] flex items-center gap-[0.5vw] cursor-pointer hover:bg-torus-bg-hover rounded"
                  onClick={(e) => {
                    if (srcOrgIds.includes(orgGrp.orgGrpId)) {
                      Toast(
                        "warning",
                        "Organization group is linked with matrix and cannot be edited",
                      );
                      return;
                    }
                    e.stopPropagation();
                    setIsPopoverOpen(false);
                    setTimeout(() => setIsEditModalOpen(true), 100);
                  }}
                  style={{ fontSize: `${fontSize * 0.72}vw` }}
                >
                  <EditIcon height=".8vw" width=".8vw" />
                  Edit Group
                </div>
                <div
                  className="outline-none p-[0.29vw] leading-[2.22vh] flex items-center gap-[0.5vw] cursor-pointer hover:bg-torus-bg-hover rounded"
                  onClick={(e) => {
                    if (srcOrgIds.includes(orgGrp.orgGrpId)) {
                      Toast(
                        "warning",
                        "Organization group is linked with matrix and cannot be deleted",
                      );
                      return;
                    }
                    e.stopPropagation();
                    setIsPopoverOpen(false);
                    if (orgGrp?.opr_om_id) {
                      setDeletedMasterIds((prev: string[]) => [
                        ...prev,
                        orgGrp.opr_om_id,
                      ]);
                    }
                    setOrgMaster((prev: any) =>
                      prev.filter((_: any, idx: number) => idx !== orgGrpIndex),
                    );
                    Toast("success", "Organization group deleted");
                  }}
                  style={{ fontSize: `${fontSize * 0.72}vw` }}
                >
                  <DeleteIcon fill="#EF4444" height=".8vw" width=".8vw" />
                  Delete
                </div>
              </div>
            </Dialog>
          </Popover>
        </DialogTrigger>

        {/* Add Modal */}
        <DialogTrigger isOpen={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
          <Button className="hidden" />
          <ModalOverlay className="fixed z-[100] top-0 left-0 w-screen h-screen bg-black/45 flex items-center justify-center outline-none">
            <Modal isDismissable className="outline-none">
              <Dialog className="rounded-lg outline-none bg-torus-bg text-torus-text">
                {({ close }) => (
                  <AddGroupLevelModal
                    close={close}
                    path={`${orgGrpIndex}.org`}
                    addFunction={addOrgMasterContent}
                    parentCode={`${orgGrp.orgGrpCode}-`}
                    modalTitle="Add Organization"
                    modalSubText="Create a new organization in this group."
                    resourceField="organization"
                  />
                )}
              </Dialog>
            </Modal>
          </ModalOverlay>
        </DialogTrigger>

        {/* Edit Modal */}
        <DialogTrigger
          isOpen={isEditModalOpen}
          onOpenChange={setIsEditModalOpen}
        >
          <Button className="hidden" />
          <ModalOverlay className="fixed z-[100] top-0 left-0 w-screen h-screen bg-transparent/45 flex items-center justify-center outline-none">
            <Modal isDismissable className="outline-none">
              <Dialog className="rounded-lg outline-none bg-torus-bg text-torus-text">
                {({ close }) => (
                  <AddGroupLevelModal
                    close={close}
                    path={`${orgGrpIndex}`}
                    addFunction={editOrgMasterContent}
                    parentCode=""
                    modalTitle="Edit Organization Group"
                    modalSubText="Update organization group name."
                    resourceField="organization group"
                    resource={{
                      code: orgGrp.orgGrpCode,
                      name: orgGrp.orgGrpName,
                    }}
                  />
                )}
              </Dialog>
            </Modal>
          </ModalOverlay>
        </DialogTrigger>
      </div>

      {isOpen && (
        <div className="flex flex-col gap-[0.5vh] px-[0.5vw]">
          {(orgGrp.org || []).map((org: any, orgIndex: number) => (
            <LeftPanelOrg
              key={orgIndex}
              org={org}
              orgIndex={orgIndex}
              orgGrpIndex={orgGrpIndex}
              orgGrp={orgGrp}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const LeftPanelOrg = ({
  org,
  orgIndex,
  orgGrpIndex,
  orgGrp,
}: {
  org: any;
  orgIndex: number;
  orgGrpIndex: number;
  orgGrp: any;
}) => {
  const { fontSize, accentColor, theme } = useAppearanceStore();
  const { editOrgMasterContent, deleteOrgMasterContent } = useOrgLink();
  const { srcOrgIds, dragTypeRef } = useAppSetup();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleDragStart = (e: React.DragEvent) => {
    dragTypeRef.current = "org";
    e.stopPropagation();
    e.dataTransfer.setData("type", "org");
    e.dataTransfer.setData(
      "data",
      JSON.stringify({
        ...org,
        orgGrpCode: orgGrp.orgGrpCode,
        orgGrpName: orgGrp.orgGrpName,
        orgGrpId: orgGrp.orgGrpId,
      }),
    );
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      style={{ fontSize: `${fontSize * 0.7}vw` }}
      className="flex items-center justify-between gap-[0.5vw] bg-torus-bg px-[0.5vw] py-[1vh] rounded-lg border border-torus-border hover:border-torus-accent-color cursor-grab active:cursor-grabbing group"
    >
      <div className="flex items-center gap-[0.5vw]">
        <SixDotsSvg fill="var(--torus-text)" />
        <LuBuilding2 className="w-[0.9vw] h-[0.9vw]" />
        <div className="flex flex-col">
          <span>{org.orgName}</span>
          <span
            style={{ fontSize: `${fontSize * 0.6}vw` }}
            className="text-torus-text-opacity-50"
          >
            {org.orgCode}
          </span>
        </div>
      </div>

      {/* Three Dots Menu */}
      <DialogTrigger isOpen={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <Button className="opacity-0 group-hover:opacity-100 transition-opacity outline-none p-[0.2vw]">
          <ThreeDots fill={theme["text"]} />
        </Button>
        <Popover>
          <Dialog className="border outline-none rounded-lg border-torus-border bg-torus-bg-card text-torus-text">
            <div className="flex flex-col px-[0.46vw] py-[0.58vh] gap-[0.58vh]">
              <div
                className="outline-none p-[0.29vw] leading-[2.22vh] flex items-center gap-[0.5vw] cursor-pointer hover:bg-torus-bg-hover rounded"
                onClick={(e) => {
                  if (srcOrgIds.includes(orgGrp.orgGrpId)) {
                    Toast(
                      "warning",
                      "Organization group is linked with matrix and cannot be edited",
                    );
                    return;
                  }
                  e.stopPropagation();
                  setIsPopoverOpen(false);
                  setTimeout(() => setIsEditModalOpen(true), 100);
                }}
                style={{ fontSize: `${fontSize * 0.72}vw` }}
              >
                <EditIcon height=".8vw" width=".8vw" />
                Edit Organization
              </div>
              <div
                className="outline-none p-[0.29vw] leading-[2.22vh] flex items-center gap-[0.5vw] cursor-pointer hover:bg-torus-bg-hover rounded"
                onClick={(e) => {
                  if (srcOrgIds.includes(org.orgId)) {
                    Toast(
                      "warning",
                      "Organization is linked with matrix and cannot be deleted",
                    );
                    return;
                  }
                  e.stopPropagation();
                  setIsPopoverOpen(false);
                  deleteOrgMasterContent(`${orgGrpIndex}.org`, orgIndex);
                  Toast("success", "Organization deleted");
                }}
                style={{ fontSize: `${fontSize * 0.72}vw` }}
              >
                <DeleteIcon fill="#EF4444" height=".8vw" width=".8vw" />
                Delete
              </div>
            </div>
          </Dialog>
        </Popover>
      </DialogTrigger>

      {/* Edit Modal */}
      <DialogTrigger isOpen={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <Button className="hidden" />
        <ModalOverlay className="fixed z-[100] top-0 left-0 w-screen h-screen bg-transparent/45 flex items-center justify-center outline-none">
          <Modal isDismissable className="outline-none">
            <Dialog className="rounded-lg outline-none bg-torus-bg text-torus-text">
              {({ close }) => (
                <AddGroupLevelModal
                  close={close}
                  path={`${orgGrpIndex}.org.${orgIndex}`}
                  addFunction={editOrgMasterContent}
                  parentCode={`${orgGrp.orgGrpCode}-`}
                  modalTitle="Edit Organization"
                  modalSubText="Update organization name."
                  resourceField="organization"
                  resource={{
                    code: org.orgCode,
                    name: org.orgName,
                  }}
                />
              )}
            </Dialog>
          </Modal>
        </ModalOverlay>
      </DialogTrigger>
    </div>
  );
};

// RIGHT PANEL COMPONENTS
const RightPanelOrgGroup = ({
  orgGrp,
  orgGrpIndex,
}: {
  orgGrp: any;
  orgGrpIndex: number;
}) => {
  const { accentColor, fontSize, theme } = useAppearanceStore();
  const { collapsedItems, toggleDropdown, handleDrop, handleRemoveFromLink } =
    useOrgLink();
  const { assignedOPRList, dragTypeRef } = useAppSetup();
  const isOpen = !collapsedItems[`linked-${orgGrp.orgGrpId}`];

  const handleDropOnOrgGroup = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const type = e.dataTransfer.getData("type");
    const data = JSON.parse(e.dataTransfer.getData("data"));

    if (type === "org") {
      handleDrop(`${orgGrpIndex}.org`, data, "org");
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (dragTypeRef.current === "org") {
          e.currentTarget.style.borderColor = accentColor;
        }
        e.stopPropagation();
      }}
      onDragLeave={(e) => (e.currentTarget.style.borderColor = "")}
      onDrop={(e) => {
        handleDropOnOrgGroup(e);
        e.currentTarget.style.borderColor = "";
      }}
      style={{
        backgroundColor: hexWithOpacity(accentColor, 0.1),
      }}
      className="flex flex-col gap-[1vh] w-full rounded-lg px-[1vw] py-[1.5vh] border border-torus-border"
    >
      <div
        onClick={() => toggleDropdown(`linked-${orgGrp.orgGrpId}`)}
        className="flex justify-between items-center group"
      >
        <div
          className="flex gap-[0.5vw] items-center"
          style={{ fontSize: `${fontSize * 0.7}vw` }}
        >
          <span
            className={`transition-transform duration-300 ${
              isOpen ? "rotate-[360deg]" : "rotate-[270deg]"
            }`}
          >
            <DownArrow fill={theme["textOpacity/35"]} />
          </span>
          <FaRegFolderOpen color={theme["text"]} />
          <span className="font-semibold">{orgGrp.orgGrpName}</span>
          <span
            style={{ fontSize: `${fontSize * 0.6}vw` }}
            className="text-torus-text-opacity-50"
          >
            ({orgGrp.orgGrpCode})
          </span>
        </div>

        <Button
          onPress={() => {
            if (assignedOPRList.includes(orgGrp.orgGrpId)) {
              Toast(
                "warning",
                "Organization Group is assigned with a Template and cannot be deleted",
              );
              return;
            }
            handleRemoveFromLink(`${orgGrpIndex}`);
          }}
          className="p-[0.3vw] hover:bg-red-500/20 rounded opacity-0 group-hover:opacity-100 "
        >
          <DeleteIcon fill="#EF4444" height=".8vw" width=".8vw" />
        </Button>
      </div>

      {isOpen && (
        <div className="flex flex-col gap-[0.5vh] px-[0.2vw]">
          {(orgGrp.org || []).map((org: any, orgIndex: number) => (
            <RightPanelOrg
              key={orgIndex}
              org={org}
              orgIndex={orgIndex}
              parentPath={`${orgGrpIndex}.org`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const RightPanelOrg = ({
  org,
  orgIndex,
  parentPath,
}: {
  org: any;
  orgIndex: number;
  parentPath: string;
}) => {
  const { fontSize, accentColor, theme } = useAppearanceStore();
  const { collapsedItems, toggleDropdown, handleRemoveFromLink } = useOrgLink();
  const {
    orgGrpData: linkedOrgData,
    setOrgGrpData: setLinkedOrgData,
    assignedOPRList,
  } = useAppSetup();

  const isOpen = !collapsedItems[`linked-${org.orgId}`];
  const hasSubOrgs = org.subOrgGrp && org.subOrgGrp.length > 0;
  const orgPath = `${parentPath}.${orgIndex}`;

  const handleDropOnOrg = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const type = e.dataTransfer.getData("type");
    const data = JSON.parse(e.dataTransfer.getData("data"));

    if (type === "org") {
      // Create sub-org group when org is dropped into another org
      const subOrgGrpPath = `${orgPath}.subOrgGrp`;
      const existingSubOrgGrps = _.get(linkedOrgData, subOrgGrpPath) || [];

      if (existingSubOrgGrps.length === 0) {
        // Create first sub-org group
        const newSubOrgGrp = {
          subOrgGrpCode: data.orgGrpCode,
          subOrgGrpName: data.orgGrpName,
          srcId: data.orgGrpId,
          subOrgGrpId: uuidv4(),
          subOrg: [
            {
              subOrgCode: data.orgCode,
              subOrgName: data.orgName,
              srcId: data.orgId,
              subOrgId: uuidv4(),
              psGrp: data.psGrp || [],
            },
          ],
        };

        const updatedLinkedData = structuredClone(linkedOrgData);
        _.set(updatedLinkedData, subOrgGrpPath, [newSubOrgGrp]);
        setLinkedOrgData(updatedLinkedData);
      } else {
        const isGroupExist = existingSubOrgGrps.find(
          (so: any) => so.subOrgGrpCode === data.orgGrpCode,
        );

        if (isGroupExist) {
          const subGrpIndex = existingSubOrgGrps.findIndex(
            (so: any) => so.subOrgGrpCode === data.orgGrpCode,
          );

          // Add to first existing sub-org group
          const checkExist = existingSubOrgGrps[subGrpIndex].subOrg.find(
            (so: any) => so.subOrgCode === data.orgCode,
          );

          if (checkExist) {
            Toast("warning", "Sub-organization with same code already exists");
            return;
          }

          const newSubOrg = {
            subOrgCode: data.orgCode,
            subOrgName: data.orgName,
            srcId: data.orgId,
            subOrgId: uuidv4(),
            psGrp: data.psGrp || [],
          };

          const updatedLinkedData = structuredClone(linkedOrgData);
          const currentSubOrgGrps = _.get(updatedLinkedData, subOrgGrpPath);
          currentSubOrgGrps[subGrpIndex].subOrg.push(newSubOrg);
          setLinkedOrgData(updatedLinkedData);
        } else {
          const newSubOrgGrp = {
            subOrgGrpCode: data.orgGrpCode,
            subOrgGrpName: data.orgGrpName,
            srcId: data.orgGrpId,
            subOrgGrpId: uuidv4(),
            subOrg: [
              {
                subOrgCode: data.orgCode,
                subOrgName: data.orgName,
                srcId: data.orgId,
                subOrgId: uuidv4(),
                psGrp: data.psGrp || [],
              },
            ],
          };

          const updatedLinkedData = structuredClone(linkedOrgData);
          const prevSubOrgGrps = _.get(updatedLinkedData, subOrgGrpPath);
          _.set(updatedLinkedData, subOrgGrpPath, [
            ...prevSubOrgGrps,
            newSubOrgGrp,
          ]);
          setLinkedOrgData(updatedLinkedData);
        }
      }

      Toast("success", "Organization converted to sub-organization");
    } else if (type === "orgGrp") {
      // Create sub-org group when org is dropped into another org
      const subOrgGrpPath = `${orgPath}.subOrgGrp`;
      const existingSubOrgGrps = _.get(linkedOrgData, subOrgGrpPath) || [];

      if (existingSubOrgGrps.length === 0) {
        // Create first sub-org group
        const newSubOrgGrp = {
          subOrgGrpCode: data.orgGrpCode,
          subOrgGrpName: data.orgGrpName,
          srcId: data.orgGrpId,
          subOrgGrpId: uuidv4(),
          subOrg:
            data.org && Array.isArray(data.org)
              ? data.org.map((org: any) => ({
                  subOrgCode: org.orgCode,
                  subOrgName: org.orgName,
                  srcId: org.orgId,
                  subOrgId: uuidv4(),
                  psGrp: org.psGrp || [],
                }))
              : [],
        };

        const updatedLinkedData = structuredClone(linkedOrgData);
        _.set(updatedLinkedData, subOrgGrpPath, [newSubOrgGrp]);
        setLinkedOrgData(updatedLinkedData);
      } else {
        const isGroupExist = existingSubOrgGrps.find(
          (so: any) => so.subOrgGrpCode === data.orgGrpCode,
        );

        if (isGroupExist) {
          Toast(
            "warning",
            "Sub-organization group with same code already exists",
          );
          return;
        }
        const newSubOrgGrp = {
          subOrgGrpCode: data.orgGrpCode,
          subOrgGrpName: data.orgGrpName,
          srcId: data.orgGrpId,
          subOrgGrpId: uuidv4(),
          subOrg:
            data.org && Array.isArray(data.org)
              ? data.org.map((org: any) => ({
                  subOrgCode: org.orgCode,
                  subOrgName: org.orgName,
                  srcId: org.orgId,
                  subOrgId: uuidv4(),
                  psGrp: org.psGrp || [],
                }))
              : [],
        };

        const updatedLinkedData = structuredClone(linkedOrgData);
        _.set(updatedLinkedData, subOrgGrpPath, [
          ...existingSubOrgGrps,
          newSubOrgGrp,
        ]);
        setLinkedOrgData(updatedLinkedData);
      }
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        e.currentTarget.style.borderColor = accentColor;
        e.stopPropagation();
      }}
      onDragLeave={(e) => (e.currentTarget.style.borderColor = "")}
      onDrop={(e) => {
        handleDropOnOrg(e);
        e.currentTarget.style.borderColor = "";
      }}
      className="flex flex-col gap-[0.5vh] bg-torus-bg border border-torus-border pb-[1vh] rounded-lg"
    >
      <div
        style={{ fontSize: `${fontSize * 0.7}vw` }}
        className={cn(
          "flex items-center justify-between bg-torus-bg px-[0.5vw] py-[1vh] group rounded-lg",
        )}
      >
        <div className="flex items-center gap-[0.5vw] flex-1">
          <LuBuilding2 className="w-[0.9vw] h-[0.9vw]" />
          <div className="flex flex-col">
            <span className="font-semibold">{org.orgName}</span>
            <span
              style={{ fontSize: `${fontSize * 0.6}vw` }}
              className="text-torus-text-opacity-50"
            >
              {org.orgCode}
            </span>
          </div>
        </div>

        <Button
          onPress={() => {
            if (assignedOPRList.includes(org.orgId)) {
              Toast(
                "warning",
                "Organization is assigned with a Template and cannot be deleted",
              );
              return;
            }
            handleRemoveFromLink(`${parentPath}.${orgIndex}`);
          }}
          className="p-[0.3vw] hover:bg-red-500/20 rounded opacity-0 group-hover:opacity-100"
        >
          <DeleteIcon fill="#EF4444" height=".8vw" width=".8vw" />
        </Button>
      </div>

      {isOpen && hasSubOrgs && (
        <div className="flex flex-col gap-[0.5vh] px-[0.5vw]">
          {org.subOrgGrp.map((subOrgGrp: any, subOrgGrpIndex: number) => (
            <RightPanelSubOrgGroup
              key={subOrgGrpIndex}
              subOrgGrp={subOrgGrp}
              subOrgGrpIndex={subOrgGrpIndex}
              parentPath={`${orgPath}.subOrgGrp`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const RightPanelSubOrgGroup = ({
  subOrgGrp,
  subOrgGrpIndex,
  parentPath,
}: {
  subOrgGrp: any;
  subOrgGrpIndex: number;
  parentPath: string;
}) => {
  const { fontSize, accentColor, theme } = useAppearanceStore();
  const { collapsedItems, toggleDropdown, handleRemoveFromLink } = useOrgLink();
  const isOpen = !collapsedItems[`linked-${subOrgGrp.subOrgGrpId}`];
  const {
    orgGrpData: linkedOrgData,
    setOrgGrpData: setLinkedOrgData,
    assignedOPRList,
    dragTypeRef,
  } = useAppSetup();

  const handleDropSubOrg = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const type = e.dataTransfer.getData("type");
    const data = JSON.parse(e.dataTransfer.getData("data"));

    if (type === "org") {
      const checkExist = subOrgGrp.subOrg.find(
        (so: any) => so.subOrgCode === data.orgCode,
      );
      if (checkExist) {
        Toast("warning", "Organization already exists in this group");
        return;
      }

      const newSubOrg = {
        subOrgName: data.orgName,
        subOrgCode: data.orgCode,
        subOrgId: data.orgId,
      };

      const existingSubOrgs = subOrgGrp.subOrg || [];
      const updatedLinkedData = structuredClone(linkedOrgData);
      _.set(updatedLinkedData, `${parentPath}.${subOrgGrpIndex}.subOrg`, [
        ...existingSubOrgs,
        newSubOrg,
      ]);
      setLinkedOrgData(updatedLinkedData);
    }
  };

  return (
    <div
      style={{
        backgroundColor: hexWithOpacity(accentColor, 0.05),
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (dragTypeRef.current === "org") {
          e.currentTarget.style.borderColor = accentColor;
        }
        e.stopPropagation();
      }}
      onDragLeave={(e) => (e.currentTarget.style.borderColor = "")}
      onDrop={(e) => {
        handleDropSubOrg(e);
        e.currentTarget.style.borderColor = "";
      }}
      className="flex flex-col gap-[0.5vh] rounded-lg px-[0.5vw] py-[0.5vh] border border-torus-border"
    >
      <div
        onClick={() => toggleDropdown(`linked-${subOrgGrp.subOrgGrpId}`)}
        className="flex items-center justify-between group"
      >
        <div
          className="flex gap-[0.5vw] items-center"
          style={{ fontSize: `${fontSize * 0.65}vw` }}
        >
          <span
            className={`transition-transform duration-300 ${
              isOpen ? "rotate-[360deg]" : "rotate-[270deg]"
            }`}
          >
            <DownArrow fill={theme["textOpacity/35"]} />
          </span>
          <FaRegFolderOpen color={theme["text"]} size="0.7vw" />
          <span className="font-medium">{subOrgGrp.subOrgGrpName}</span>
        </div>

        <Button
          onPress={() => {
            if (assignedOPRList.includes(subOrgGrp.subOrgGrpId)) {
              Toast(
                "warning",
                "Organization Group is assigned with a Template and cannot be deleted",
              );
              return;
            }
            handleRemoveFromLink(`${parentPath}.${subOrgGrpIndex}`);
          }}
          className="p-[0.2vw] hover:bg-red-500/20 rounded opacity-0 group-hover:opacity-100"
        >
          <DeleteIcon fill="#EF4444" height=".7vw" width=".7vw" />
        </Button>
      </div>

      {isOpen && (
        <div className="ml-[1vw] flex flex-col gap-[0.5vh] pb-[1vh]">
          {(subOrgGrp.subOrg || []).map((subOrg: any, subOrgIndex: number) => (
            <RightPanelSubOrg
              key={subOrgIndex}
              subOrg={subOrg}
              subOrgIndex={subOrgIndex}
              parentPath={`${parentPath}.${subOrgGrpIndex}.subOrg`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const RightPanelSubOrg = ({
  subOrg,
  subOrgIndex,
  parentPath,
}: {
  subOrg: any;
  subOrgIndex: number;
  parentPath: string;
}) => {
  const { fontSize } = useAppearanceStore();
  const { handleRemoveFromLink } = useOrgLink();
  const { assignedOPRList } = useAppSetup();

  return (
    <div
      style={{ fontSize: `${fontSize * 0.65}vw` }}
      className="flex items-center justify-between bg-torus-bg px-[0.5vw] py-[0.5vh] rounded border border-torus-border group"
    >
      <div className="flex items-center gap-[0.5vw]">
        <LuBuilding2 className="w-[0.8vw] h-[0.8vw]" />
        <div className="flex flex-col">
          <span>{subOrg.subOrgName}</span>
          <span
            style={{ fontSize: `${fontSize * 0.6}vw` }}
            className="text-torus-text-opacity-50"
          >
            {subOrg.subOrgCode}
          </span>
        </div>
      </div>

      <Button
        onPress={() => {
          if (assignedOPRList.includes(subOrg.subOrgId)) {
            Toast(
              "warning",
              "Organization is assigned with a Template and cannot be deleted",
            );
            return;
          }
          handleRemoveFromLink(`${parentPath}.${subOrgIndex}`);
        }}
        className="p-[0.2vw] hover:bg-red-500/20 rounded opacity-0 group-hover:opacity-100"
      >
        <DeleteIcon fill="#EF4444" height=".7vw" width=".7vw" />
      </Button>
    </div>
  );
};

export default OrganizationLink;

function useOrgLink() {
  const context = React.useContext(OrgLinkContext);
  if (!context) {
    throw new Error("useOrgLink must be used within OrgLinkContext");
  }
  return context;
}
