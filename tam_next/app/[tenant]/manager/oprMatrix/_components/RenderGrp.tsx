import { FaRegFolderOpen } from "react-icons/fa";
import {
  Button,
  Dialog,
  DialogTrigger,
  Modal,
  ModalOverlay,
  Popover,
} from "react-aria-components";
import { useOPRMatrix } from ".";
import { useMemo, useState } from "react";
import { highlightText } from "../../_components/SearchHelpers";
import { useAppearanceStore } from "@/lib/store/appearance";
import { BiArrowToBottom, BiTrash } from "react-icons/bi";
import { DownArrow, Edit_icon } from "@/app/[tenant]/constants/SVGApplications";
import { PiPlus } from "react-icons/pi";
import { BsThreeDots } from "react-icons/bs";
import { Toast } from "@/components/Toast";
import { cn } from "@/lib/utils/utility";

// ============= RENDER GROUP (REUSABLE) =============
const RenderGroup = ({
  item,
  itemId,
  displayName,
  displayCode,
  codePrefix,
  onDelete,
  addModalContent,
  children,
  onEdit,
  resourceField,
  contextKey,
  path,
}: {
  item: any;
  itemId: string;
  displayName: string;
  displayCode: string;
  codePrefix: string;
  onDelete: (() => void) | null;
  addModalContent: (close: () => void) => React.ReactNode;
  children: React.ReactNode;
  onEdit: ((close: () => void) => React.ReactNode) | null;
  resourceField: string;
  contextKey: string;
  path: string;
}) => {
  const { accentColor,fontSize,theme } = useAppearanceStore();
  const {
    toggleDropdown,
    collapsedItems,
    isSearchOpen,
    searchTerm,
    handleDroppingOfResource,
  } = useOPRMatrix();
  const isOpen = !collapsedItems[itemId];
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const isCurrentContext = useMemo(
    () => isSearchOpen == contextKey && searchTerm,
    [isSearchOpen, contextKey, searchTerm]
  );

  const handleDropOPRNode = (e: React.DragEvent<HTMLDivElement>) => {
    const type = e.dataTransfer.getData("type"); //as contextKey
    const data = JSON.parse(e.dataTransfer.getData("data"));
    const codePrefixOfDroppedNode = e.dataTransfer.getData("codePrefix");
    if (type != contextKey || `${displayCode}-` == codePrefixOfDroppedNode) {
      Toast("warning", "Can't drop here");
      return;
    }
    handleDroppingOfResource(
      path,
      data,
      codePrefixOfDroppedNode,
      `${displayCode}-`
    );
  };

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDropOPRNode}
      
      className="flex flex-col bg-torus-accent-color/10 gap-[1vh] w-full rounded-lg px-[1vw] py-[1.5vh] cursor-pointer"
    >
      <div
        onClick={(e) => {
          toggleDropdown(itemId);
          e.stopPropagation();
        }}
        className="flex justify-between items-center"
      >
        <div
          className="flex gap-[.5vw] items-center"
          style={{ fontSize: `${fontSize * 0.7}vw` }}
        >
          <span
            className={`transition-transform duration-300 ease-in-out ${
              isOpen ? "rotate-[360deg]" : "rotate-[270deg]"
            }`}
          >
                        <DownArrow fill={theme["textOpacity/35"]} />

          </span>
          <FaRegFolderOpen color={theme["text"]} />
          <span>
            {isSearchOpen === contextKey && searchTerm
              ? highlightText(displayName, searchTerm, accentColor)
              : displayName}{" "}
            -{" "}
            <span
              style={{ fontSize: `${fontSize * 0.6}vw` }}
              className="text-torus-text-opacity-50"
            >
              {displayCode.replace(codePrefix, "")}
            </span>
          </span>
        </div>
        <div
          className={cn("flex items-center gap-[0.5vw]", isCurrentContext ? "hidden" : "")}
        >
          {/* Three Dots Popover */}
          {contextKey !== "org" && (
            <DialogTrigger
              isOpen={isPopoverOpen}
              onOpenChange={setIsPopoverOpen}
            >
              <Button className="flex outline-none p-[0.3vw] items-center rounded rotate-90">
                <BsThreeDots fill={theme["text"]} />
              </Button>
              <Popover>
                <Dialog className="border outline-none rounded-lg border-torus-border bg-torus-bg-card text-torus-text">
                  <div className="flex flex-col px-[0.46vw] py-[0.58vh] gap-[0.58vh]">
                    <div
                      className="outline-none p-[0.29vw] leading-[2.22vh] flex items-center gap-[0.5vw] cursor-pointer hover:bg-torus-bg-hover rounded"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsPopoverOpen(false); // Close popover first
                        setIsEditModalOpen(false);
                        setTimeout(() => setIsAddModalOpen(true), 100); // Then open modal with small delay
                      }}
                      style={{
                        fontSize: `${fontSize * 0.72}vw`,
                      }}
                    >
                      <PiPlus
                        height=".8vw"
                        width=".8vw"
                        fill="var(--torus-text-opacity-50)"
                      />
                      Add {resourceField}
                    </div>
                    <div
                      className="outline-none p-[0.29vw] leading-[2.22vh] flex items-center gap-[0.5vw] cursor-pointer hover:bg-torus-bg-hover rounded"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsPopoverOpen(false); // Close popover first
                        setIsAddModalOpen(false);
                        setTimeout(() => setIsEditModalOpen(true), 100); // Then open modal with small delay
                      }}
                      style={{
                        fontSize: `${fontSize * 0.72}vw`,
                      }}
                    >
                      <Edit_icon className="w-[0.83vw] h-[0.83vw] " />
                      Edit {resourceField} Group
                    </div>
                    {onDelete && (
                      <div
                        className="outline-none p-[0.29vw] leading-[2.22vh] flex items-center gap-[0.5vw] cursor-pointer hover:bg-torus-bg-hover rounded"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsPopoverOpen(false);
                          onDelete();
                        }}
                        style={{
                          fontSize: `${fontSize * 0.72}vw`,
                        }}
                      >
                        <BiTrash fill="#EF4444" height=".8vw" width=".8vw" />
                        Delete
                      </div>
                    )}
                  </div>
                </Dialog>
              </Popover>
            </DialogTrigger>
          )}

          {/* Separate Add Modal Trigger */}
          <DialogTrigger
            isOpen={isAddModalOpen}
            onOpenChange={setIsAddModalOpen}
          >
            <Button className="hidden" /> {/* Hidden trigger */}
            <ModalOverlay
              className="fixed z-[100] top-0 left-0 w-screen h-screen bg-black/45 flex items-center justify-center outline-none"
              onClick={(e) => e.stopPropagation()}
            >
              <Modal isDismissable className="outline-none">
                <Dialog className="rounded-lg outline-none bg-torus-bg text-torus-text">
                  {({ close }) => addModalContent(close)}
                </Dialog>
              </Modal>
            </ModalOverlay>
          </DialogTrigger>

          {/* Separate Edit Modal Trigger */}
          {onEdit && (
            <DialogTrigger
              isOpen={isEditModalOpen}
              onOpenChange={setIsEditModalOpen}
            >
              <Button className="hidden" /> {/* Hidden trigger */}
              <ModalOverlay
                className="fixed z-[100] top-0 left-0 w-screen h-screen bg-black/45 flex items-center justify-center outline-none"
                onClick={(e) => e.stopPropagation()}
              >
                <Modal isDismissable className="outline-none">
                  <Dialog className="rounded-lg outline-none bg-torus-bg text-torus-text">
                    {({ close }) => onEdit(close)}
                  </Dialog>
                </Modal>
              </ModalOverlay>
            </DialogTrigger>
          )}
        </div>
      </div>
      {isOpen && children}
    </div>
  );
};

export default RenderGroup;
