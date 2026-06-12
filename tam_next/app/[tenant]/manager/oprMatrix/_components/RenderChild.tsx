import { useAppearanceStore } from "@/lib/store/appearance";
import { ReactNode, useState } from "react";
import {
  Button,
  Dialog,
  DialogTrigger,
  Modal,
  ModalOverlay,
  Popover,
} from "react-aria-components";
import { useOPRMatrix } from ".";
import { highlightText } from "../../_components/SearchHelpers";
import { RxDragHandleDots2 } from "react-icons/rx";
import { BiPlus } from "react-icons/bi";
import { BsThreeDots } from "react-icons/bs";
import { Edit_icon } from "@/app/[tenant]/constants/SVGApplications";
import { FiDelete } from "react-icons/fi";
import { cn, getTextColorForBackground } from "@/lib/utils/utility";

const RenderChild = ({
  item,
  displayName,
  displayCode,
  codePrefix,
  isSelected,
  onClick,
  existsInContext = true,
  onAddToContext,
  onDelete,
  resourceField,
  onEdit,
  children,
}: {
  item: any;
  displayName: string;
  displayCode: string;
  codePrefix: string;
  isSelected: boolean;
  onClick: () => void;
  existsInContext: boolean;
  onAddToContext?: () => void;
  onDelete: (() => void) | null;
  resourceField: string;
  onEdit?: ((close: () => void) => React.ReactNode) | null;
  children?: ReactNode;
}) => {
  const { fontSize, accentColor, theme } = useAppearanceStore();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { isSearchOpen, searchTerm } = useOPRMatrix();

  const handleDragStartOfOPRNode = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData("type", resourceField);
    e.dataTransfer.setData("data", JSON.stringify(item));
    e.dataTransfer.setData("codePrefix", codePrefix);
  };

  return (
    <div className="flex flex-col gap-[1vh] w-full p-2 rounded-md bg-torus-bg">
      <div
        draggable={
          resourceField !== "org" && resourceField !== "subOrg" && true
        }
        onDragStart={handleDragStartOfOPRNode}
        onDragOver={(e) => e.preventDefault()}
        style={{
          fontSize: `${fontSize * 0.7}vw`,
        }}
        className={cn(
          "flex w-full justify-between items-center bg-torus-bg px-[.5vw] py-[1vh] font-semibold rounded-lg border group border-torus-border group hover:border-torus-accent-color hover:shadow",
          !existsInContext ? "pr-[0.8vw]" : "",
          isSelected ? "border-torus-accent-color bg-torus-accent-color/10" : ""
        )}
        onClick={() => existsInContext && onClick()}
        key={displayCode}
      >
        {/* <div className="flex items-center gap-[0.5vw]"> */}
        <div className="flex items-center gap-[0.5vw] min-w-0 flex-1">
          {resourceField !== "org" && resourceField !== "subOrg" && (
            <span className="shrink-0">
              <RxDragHandleDots2 fill="var(--torus-text)" />
            </span>
          )}
          <div className="flex flex-col min-w-0 flex-1">
            {/* <span className="truncate w-[18vw]" title={displayName}> */}
            <span className="truncate min-w-0 max-w-full flex-1" title={displayName}>
              {isSearchOpen && searchTerm
                ? highlightText(displayName, searchTerm, accentColor)
                : displayName}
            </span>
            <span
              style={{
                fontSize: `${fontSize * 0.6}vw`,
              }}
              className="text-torus-text-opacity-50 truncate"
            >
              {displayCode.replace(codePrefix, "")}
            </span>
          </div>
        </div>
        {!existsInContext && onAddToContext ? (
          <div>
            <Button
              className={"flex items-center gap-[0.5vw] rounded px-[0.2vw]"}
              style={{
                fontSize: `${fontSize * 0.7}vw`,
                backgroundColor: accentColor,
                color: getTextColorForBackground(accentColor),
              }}
              onPress={onAddToContext}
            >
              <BiPlus
                fill={getTextColorForBackground(accentColor)}
                height=".8vw"
                width=".8vw"
              />
              Add
            </Button>
          </div>
        ) : (
          <DialogTrigger isOpen={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
            {resourceField !== "org" && resourceField !== "subOrg" && (
              <Button
                className={
                  "opacity-0 group-hover:opacity-100 transition-opacity"
                }
              >
                <BsThreeDots fill={theme["text"]} />
              </Button>
            )}
            <Popover>
              <Dialog className="border outline-none rounded-lg border-torus-border bg-torus-bg-card text-torus-text">
                <div className="flex flex-col px-[0.46vw] py-[0.58vh] gap-[0.58vh]">
                  <div
                    className="outline-none p-[0.29vw] leading-[2.22vh] flex items-center gap-[0.5vw] cursor-pointer hover:bg-torus-bg-hover rounded"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsPopoverOpen(false);
                      setTimeout(() => setIsEditModalOpen(true), 100);
                    }}
                    style={{
                      fontSize: `${fontSize * 0.72}vw`,
                    }}
                  >
                    <Edit_icon className="w-[0.83vw] h-[0.83vw]" />
                    Edit {resourceField}
                  </div>
                  {onDelete && (
                    <div
                      className="outline-none p-[0.29vw] leading-[2.22vh] flex items-center gap-[0.5vw] cursor-pointer hover:bg-torus-bg-hover rounded"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete();
                      }}
                      style={{
                        fontSize: `${fontSize * 0.72}vw`,
                      }}
                    >
                      <FiDelete fill="#EF4444" height=".8vw" width=".8vw" />
                      Delete
                    </div>
                  )}
                </div>
              </Dialog>
            </Popover>
          </DialogTrigger>
        )}

        {onEdit && (
          <DialogTrigger
            isOpen={isEditModalOpen}
            onOpenChange={setIsEditModalOpen}
          >
            <Button className="hidden" />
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

      {/* Render children (nested subOrgGrp) */}
      {children && <div>{children}</div>}
    </div>
  );
};

export default RenderChild;
