import { DownArrow, Edit_icon } from "@/app/[tenant]/constants/SVGApplications";
import { Toast } from "@/components/Toast";
import { useAppearanceStore } from "@/lib/store/appearance";
import React from "react";
import {
  Button,
  Dialog,
  DialogTrigger,
  Modal,
  ModalOverlay,
  Popover,
} from "react-aria-components";
import { BiDownArrow, BiPlus } from "react-icons/bi";
import { FaRegFolderOpen } from "react-icons/fa";
import { FiDelete } from "react-icons/fi";
import { useOPRMatrix } from ".";
import { hasMatchingSubOrg, highlightText } from "../../_components/SearchHelpers";
import AddGroupLevelModal from "./AddGroupLevelModal";
import RenderChild from "./RenderChild";
import { cn, hexWithOpacity } from "@/lib/utils/utility";

interface RenderSubOrgProps {
  subOrgGrp: any;
  subOrgGrpIndex: number;
  parentPath: string;
  parentCode: string;
  assignedOPRList: string[];
  deleteResource: (path: string, index: number) => void;
  handleOrgClick: (obj: Record<string, string>) => void;
  editContent: (
    path: string,
    value: { code: string; name: string },
    parentCode: string
  ) => void;
  addContent: (
    path: string,
    value: { code: string; name: string },
    parentCode: string
  ) => void;
  isSearchOpen: string;
  searchTerm: string;
  orgGrpCode: string;
  orgGrpName: string;
  selectedOrg: Record<string, string>;
}

const RenderSubOrg: React.FC<RenderSubOrgProps> = ({
  subOrgGrp,
  subOrgGrpIndex,
  parentPath,
  parentCode,
  assignedOPRList,
  deleteResource,
  handleOrgClick,
  editContent,
  addContent,
  isSearchOpen,
  searchTerm,
  orgGrpCode,
  orgGrpName,
  selectedOrg,
}) => {
  const { accentColor, fontSize, theme } = useAppearanceStore();
  const { toggleDropdown, collapsedItems } = useOPRMatrix();
  const isOpen = !collapsedItems[subOrgGrp.subOrgGrpId];
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = React.useState(false);

  // Add this inside RenderSubOrg component
  const matchesSearch = React.useMemo(() => {
    return hasMatchingSubOrg(subOrgGrp, searchTerm);
  }, [subOrgGrp, searchTerm]);

  // Auto-expand on search
  React.useEffect(() => {
    if (searchTerm && matchesSearch && isSearchOpen === "org") {
      // Don't collapse when searching
    }
  }, [searchTerm, matchesSearch, isSearchOpen]);

  // Don't render if doesn't match
  if (isSearchOpen === "org" && searchTerm && !matchesSearch) {
    return null;
  }

  return (
    <div
      style={{
        backgroundColor: hexWithOpacity(accentColor, 0.05),
      }}
      className="flex flex-col mt-[1vh] w-full rounded-lg px-[1vw] py-[1.5vh]"
    >
      {/* Sub Org Group Header */}
      <div
        onClick={(e) => {
          toggleDropdown(subOrgGrp.subOrgGrpId);
          e.stopPropagation();
        }}
        className="flex justify-between items-center cursor-pointer"
      >
        <div
          className="flex gap-[.5vw] items-center"
          style={{ fontSize: `${fontSize * 0.65}vw` }}
        >
          <span
            className={`transition-transform duration-300 ease-in-out ${
              isOpen ? "rotate-[360deg]" : "rotate-[270deg]"
            }`}
          >
                        <DownArrow fill={theme["textOpacity/35"]} />

          </span>
          <FaRegFolderOpen color={theme["text"]} />
          <span className="text-torus-text">
            {isSearchOpen === "org" && searchTerm
              ? highlightText(subOrgGrp.subOrgGrpName, searchTerm, accentColor)
              : subOrgGrp.subOrgGrpName}{" "}
            -{" "}
            <span
              style={{ fontSize: `${fontSize * 0.55}vw` }}
              className="text-torus-text-opacity-50"
            >
              {subOrgGrp.subOrgGrpCode.replace(`${parentCode}-`, "")}
            </span>
          </span>
        </div>

        {/* Actions */}
        <div
          className={cn("flex items-center gap-[0.5vw]", isSearchOpen === "org" ? "hidden" : "")}
        >
          <DialogTrigger isOpen={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
            {/* <Button className="flex outline-none p-[0.3vw] items-center rounded rotate-90">
              <ThreeDots fill={theme["text"]} />
            </Button> */}
            <Popover>
              <Dialog className="border outline-none rounded-lg border-torus-border bg-torus-bg-card text-torus-text">
                <div className="flex flex-col px-[0.46vw] py-[0.58vh] gap-[0.58vh]">
                  {/* Add Sub Org */}
                  <div
                    className="outline-none p-[0.29vw] leading-[2.22vh] flex items-center gap-[0.5vw] cursor-pointer hover:bg-torus-bg-hover rounded"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsPopoverOpen(false);
                      setIsEditModalOpen(false);
                      setTimeout(() => setIsAddModalOpen(true), 100);
                    }}
                    style={{ fontSize: `${fontSize * 0.72}vw` }}
                  >
                    <BiPlus height=".8vw" width=".8vw" />
                    Add Sub Organization
                  </div>

                  {/* Edit Sub Org Group */}
                  <div
                    className="outline-none p-[0.29vw] leading-[2.22vh] flex items-center gap-[0.5vw] cursor-pointer hover:bg-torus-bg-hover rounded"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsPopoverOpen(false);
                      setIsAddModalOpen(false);
                      setTimeout(() => setIsEditModalOpen(true), 100);
                    }}
                    style={{ fontSize: `${fontSize * 0.72}vw` }}
                  >
                    <Edit_icon className="w-[0.83vw] h-[0.83vw] " />
                    Edit Sub Org Group
                  </div>

                  {/* Delete */}
                  <div
                    className="outline-none p-[0.29vw] leading-[2.22vh] flex items-center gap-[0.5vw] cursor-pointer hover:bg-torus-bg-hover rounded"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsPopoverOpen(false);
                      if (assignedOPRList.includes(subOrgGrp.subOrgGrpId)) {
                        Toast(
                          "warning",
                          "Can't delete this sub organization group as it assigned to a template"
                        );
                        return;
                      }
                      deleteResource(parentPath, subOrgGrpIndex);
                    }}
                    style={{ fontSize: `${fontSize * 0.72}vw` }}
                  >
                    <FiDelete fill="#EF4444" height=".8vw" width=".8vw" />
                    Delete
                  </div>
                </div>
              </Dialog>
            </Popover>
          </DialogTrigger>

          {/* Add Modal */}
          <DialogTrigger
            isOpen={isAddModalOpen}
            onOpenChange={setIsAddModalOpen}
          >
            <Button className="hidden" />
            <ModalOverlay
              className="fixed z-[100] top-0 left-0 w-screen h-screen bg-transparent/45 flex items-center justify-center outline-none"
              onClick={(e) => e.stopPropagation()}
            >
              <Modal isDismissable className="outline-none">
                <Dialog className="rounded-lg outline-none bg-torus-bg text-torus-text">
                  {({ close }) => (
                    <AddGroupLevelModal
                      close={close}
                      path={`${parentPath}.${subOrgGrpIndex}.subOrg`}
                      addFunction={addContent}
                      parentCode={`${subOrgGrp.subOrgGrpCode}-`}
                      modalTitle="Add Sub Organization"
                      modalSubText="Create a new sub organization in this group."
                      resourceField="sub organization"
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
            <ModalOverlay
              className="fixed z-[100] top-0 left-0 w-screen h-screen bg-transparent/45 flex items-center justify-center outline-none"
              onClick={(e) => e.stopPropagation()}
            >
              <Modal isDismissable className="outline-none">
                <Dialog className="rounded-lg outline-none bg-torus-bg text-torus-text">
                  {({ close }) => (
                    <AddGroupLevelModal
                      close={close}
                      path={`${parentPath}.${subOrgGrpIndex}`}
                      addFunction={editContent}
                      parentCode={`${parentCode}-`}
                      modalTitle="Edit Sub Org Group"
                      modalSubText="Update sub organization group."
                      resourceField="sub organization group"
                      resource={{
                        code: subOrgGrp.subOrgGrpCode,
                        name: subOrgGrp.subOrgGrpName,
                      }}
                    />
                  )}
                </Dialog>
              </Modal>
            </ModalOverlay>
          </DialogTrigger>
        </div>
      </div>

      {/* Sub Organizations */}
      {isOpen && (
        <div className="flex flex-col gap-[1vh] ml-[1vw]">
          {subOrgGrp.subOrg
            ?.filter((subOrg: any) => {
              if (isSearchOpen !== "org" || !searchTerm) return true;

              // Check if this subOrg matches or has matching children
              return (
                subOrg.subOrgName
                  .toLowerCase()
                  .includes(searchTerm.toLowerCase()) ||
                subOrg.subOrgGrp?.some((nested: any) =>
                  hasMatchingSubOrg(nested, searchTerm)
                )
              );
            })
            .map((subOrg: any, subOrgIndex: number) => (
              <RenderChild
                key={subOrg.subOrgId}
                item={subOrg}
                displayName={subOrg.subOrgName}
                displayCode={subOrg.subOrgCode}
                codePrefix={`${subOrgGrp.subOrgGrpCode}-`}
                isSelected={selectedOrg.id === subOrg.subOrgId}
                onClick={() =>
                  handleOrgClick({
                    orgGrpCode: orgGrpCode,
                    orgGrpName: orgGrpName,
                    orgName: subOrg.subOrgName,
                    orgCode: subOrg.subOrgCode,
                    path: `${parentPath}.${subOrgGrpIndex}.subOrg.${subOrg.originalIndex}.psGrp`,
                    id: subOrg.subOrgId,
                  })
                }
                existsInContext={true}
                onDelete={
                  isSearchOpen === "org"
                    ? null
                    : () => {
                        if (assignedOPRList.includes(subOrg.subOrgId)) {
                          Toast(
                            "warning",
                            "Can't delete this sub organization as it assigned to a template"
                          );
                          return;
                        }
                        deleteResource(
                          `${parentPath}.${subOrgGrpIndex}.subOrg`,
                          subOrg.originalIndex
                        );
                      }
                }
                onEdit={(close) => (
                  <AddGroupLevelModal
                    close={close}
                    path={`${parentPath}.${subOrgGrpIndex}.subOrg.${subOrg.originalIndex}`}
                    addFunction={editContent}
                    parentCode={`${subOrgGrp.subOrgGrpCode}-`}
                    modalTitle="Edit Sub Organization"
                    modalSubText="Update sub organization."
                    resourceField="sub organization"
                    resource={{
                      code: subOrg.subOrgCode,
                      name: subOrg.subOrgName,
                    }}
                  />
                )}
                resourceField="subOrg"
              >
                {/* Recursively render nested subOrgGrp */}
                {subOrg.subOrgGrp?.map(
                  (nestedSubOrgGrp: any, nestedIndex: number) => (
                    <RenderSubOrg
                      key={nestedSubOrgGrp.subOrgGrpId}
                      subOrgGrp={nestedSubOrgGrp}
                      subOrgGrpIndex={nestedIndex}
                      parentPath={`${parentPath}.${subOrgGrpIndex}.subOrg.${subOrg.originalIndex}.subOrgGrp`}
                      parentCode={subOrg.subOrgCode}
                      assignedOPRList={assignedOPRList}
                      deleteResource={deleteResource}
                      handleOrgClick={handleOrgClick}
                      editContent={editContent}
                      addContent={addContent}
                      isSearchOpen={isSearchOpen}
                      searchTerm={searchTerm}
                      orgGrpCode={orgGrpCode}
                      orgGrpName={orgGrpName}
                      selectedOrg={selectedOrg}
                    />
                  )
                )}
              </RenderChild>
            ))}
        </div>
      )}
    </div>
  );
};

export default RenderSubOrg;
