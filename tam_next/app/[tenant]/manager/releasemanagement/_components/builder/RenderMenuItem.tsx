import { useAppearanceStore } from "@/lib/store/appearance";
import { TreeNodeProps } from "@/lib/types/builderTypes";
import { ChangeEvent, KeyboardEvent, useState } from "react";
import {
  Button,
  Dialog,
  DialogTrigger,
  FieldError,
  Input,
  Label,
  Modal,
  ModalOverlay,
  Button as RACButton,
  Text,
  TextField,
} from "react-aria-components";
import { useBuilder } from ".";
import { cn, getAFNameandVersion } from "@/lib/utils/utility";
import { DeleteIcon, SixDotsSvg } from "@/app/[tenant]/constants/SVGApplications";
import { ImageOrFallback } from "@/components/imageFallBack";
import { DocumentIcon, FileGallery, UpArrow } from "./BuilderSVGApplication";
import TorusDialog from "./TorusDialogueModal";
import MenuItemDocs from "./MenuItemDocs";
import { AnimatePresence, motion } from "motion/react";
import IconSelectionModal from "./IconSelectionModal";

const RenderAccordian: React.FC<TreeNodeProps> = ({
  node,
  level,
  path,
  handleUpdateJson,
  handleDragStartOfNode,
  handleDropNode,
  handleDeleteKeys,
  handleDeleteMenuGrp,
  handleIconSelection,
  iconSelection,
  setIconSelection,
  nodeDragForMobile,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [isInput, setInput] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const { fontSize, theme } = useAppearanceStore();
  const { webOnBoarding, setWebOnBoarding } = useBuilder();

  const handleChangeTitle = (
    e: ChangeEvent<HTMLInputElement> | { target: { value: string } },
    path: string,
  ) => {
    if (e.target?.value) {
      handleUpdateJson(`${path}.title`, e.target.value.trim());
      setInput(false);
    }
  };

  return (
    <div>
      <div
        className={cn(
          `mt-[0.58vw] border rounded transition-all duration-150`,
          {
            "opacity-40 scale-95": isDragging,
          },
        )}
        draggable={nodeDragForMobile ? node.type == "item" : !node.static}
        onDragStart={(e) => {
          handleDragStartOfNode(e, path);
          setIsDragging(true);
        }}
        onDragEnd={() => {
          setIsDragging(false);
          setIsDragOver(false);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!isDragOver) setIsDragOver(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node))
            setIsDragOver(false);
        }}
        onDrop={(e) => {
          e.stopPropagation(); // prevent bubbling to parent group's onDrop
          setIsDragOver(false);
          if (node.static) return;
          const content = e.dataTransfer.getData("key");
          if (content) {
            // if the key here used as a landing screen it should be deleted from webOnBoarding
            // so that the landing screen should not point to a deleted screen
            if (
              webOnBoarding?.landingScreen &&
              webOnBoarding?.landingScreen == node.keys["uf"] &&
              webOnBoarding?.landingScreen !== JSON.parse(content)["uf"]
            ) {
              setWebOnBoarding({
                ...webOnBoarding,
                landingScreen: "",
              });
            }
            handleUpdateJson(`${path}.keys`, JSON.parse(content), true);
          } else {
            handleDropNode(e, path);
          }
        }}
        style={{
          borderColor:
            isDragOver && !isDragging
              ? "var(--torus-text)"
              : "var(--torus-text-opacity-15)",
          boxShadow:
            isDragOver && !isDragging
              ? `0 0 0 2px var(--torus-accent-color)40`
              : undefined,
        }}
      >
        <div
          className={`cursor-pointer flex items-center w-full focus:outline-gray-400 group relative ${node.type == "group" ? "" : "flex-col"} p-[0.29vw] rounded`}
        >
          <div className="flex w-full h-full items-center gap-[0.5vw] justify-between">
            <div className="flex w-full h-full items-center justify-start gap-[0.5vw]">
              <RACButton aria-label="dd" className="focus:outline-none">
                <SixDotsSvg fill={"var(--torus-text)"} />
              </RACButton>
              <DialogTrigger>
                <RACButton
                  isDisabled={node.static}
                  onPress={() => handleIconSelection(`${path}`)}
                  className={`outline-none`}
                >
                  <ImageOrFallback
                    htmlElement={
                      <FileGallery
                        width="1.25vw"
                        height="1.1vw"
                        fill={"var(--torus-text)"}
                      />
                    }
                    src={node.icon}
                    className="w-[1.25vw] h-[1.1vw]"
                    style={{
                      filter:
                        theme["name"] === "Midnight" ||
                        theme["name"] === "Eclipse"
                          ? "invert(1) sepia(1) hue-rotate(180deg) saturate(3)"
                          : "",
                    }}
                  />
                </RACButton>
                <ModalOverlay
                  isDismissable
                  className={`fixed z-100 top-0 left-0 w-screen h-screen bg-transparent/45 flex items-center justify-center outline-none`}
                >
                  <Modal className={"outline-none"}>
                    <Dialog
                      style={{
                        backgroundColor: "var(--torus-bg)",
                        color: "var(--torus-text)",
                      }}
                      className={`rounded-lg outline-none`}
                    >
                      {({ close: closeIconModal }) => (
                        <IconSelectionModal
                          iconSelection={iconSelection}
                          setIconSelection={setIconSelection}
                          handleUpdateMenuItem={handleUpdateJson}
                          selectedNodeIcon={node.icon}
                          closeIconModal={closeIconModal}
                        />
                      )}
                    </Dialog>
                  </Modal>
                </ModalOverlay>
              </DialogTrigger>
              {isInput ? (
                <Input
                  defaultValue={node.title}
                  title={node.title}
                  className="border leading-[2.22vh] mr-[0.58vw] w-full focus:outline-none rounded-lg p-[0.29vw] "
                  style={{
                    borderColor: "var(--torus-accent-color)",
                    backgroundColor: "var(--torus-bg-card)",
                    color: "var(--torus-text)",
                    fontSize: `${fontSize * 0.83}vw`,
                  }}
                  onKeyDown={(e: KeyboardEvent<HTMLInputElement>) =>
                    e.key === "Enter"
                      ? handleChangeTitle(
                          {
                            target: {
                              value: (e.currentTarget as HTMLInputElement)
                                .value,
                            },
                          },
                          path,
                        )
                      : null
                  }
                  onBlur={(e) => {
                    handleChangeTitle(e, path);
                    e.target.style.borderColor = "";
                  }}
                  onFocus={(e) =>
                    (e.target.style.borderColor = "var(--torus-accent-color)")
                  }
                />
              ) : (
                <span
                  className="leading-[2.22vh]"
                  style={{
                    color: "var(--torus-text)",
                    fontSize: `${fontSize * 0.83}vw`,
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    if (!node.static) {
                      setInput(!isInput);
                    }
                  }}
                >
                  {node.title}
                </span>
              )}
            </div>
            <div className="flex items-center gap-[0.5vw] justify-end">
              {/* Docs Button */}
              {node.type == "group" && (
                <TorusDialog
                  triggerElement={
                    <RACButton
                      className={
                        "outline-none opacity-0 group-hover:opacity-100 transition-opacity"
                      }
                    >
                      <DocumentIcon fill={"var(--torus-text)"} />{" "}
                    </RACButton>
                  }
                  classNames={{
                    dialogClassName:
                      "focus:outline-none rounded-lg w-[50vw] min-h-[70vh] rounded-md border",
                  }}
                  styles={{
                    backgroundColor: "var(--torus-bg)",
                    color: "var(--torus-text)",
                    borderColor: "var(--torus-text-opacity-15)",
                  }}
                >
                  {({ close }) => (
                    <MenuItemDocs
                      close={close}
                      docs={
                        typeof node?.docs?.value == "string"
                          ? node?.docs.value
                          : ""
                      }
                      updateDocs={(docs: string) =>
                        handleUpdateJson(`${path}.docs`, { value: docs })
                      }
                    />
                  )}
                </TorusDialog>
              )}
              {/*MenuItem Delete Button */}
              <RACButton
                onPress={() => handleDeleteMenuGrp(`${path}`)}
                className="focus:outline-none h-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                style={{
                  visibility: node.static ? "hidden" : "visible",
                }}
              >
                <DeleteIcon fill="#EF4444" />
              </RACButton>
              <RACButton
                className={cn(
                  "p-[0.58vw] transition-all duration-500 ease-in-out outline-none rotate-180",
                  {
                    "rotate-0": expanded,
                  },
                )}
                onPress={() => setExpanded(!expanded)}
              >
                <UpArrow fill={"var(--torus-text)"} />
              </RACButton>
            </div>
          </div>
          <AnimatePresence>
            {expanded && node.type == "item" && (
              <motion.div
                className="overflow-hidden"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                {["uf"].map((fab, id) => (
                  <TextField
                    className="m-[0.58vw] leading-[2.22vh] relative focus:outline-none"
                    style={{ fontSize: `${fontSize * 0.72}vw` }}
                    key={id}
                  >
                    <Label />
                    <Input
                      onDragOver={(e) => e.preventDefault()}
                      value={
                        node.keys &&
                        node.keys[fab] &&
                        typeof node.keys[fab] === "string"
                          ? node.static
                            ? node.keys[fab]
                            : getAFNameandVersion(node.keys[fab])
                          : ""
                      }
                      title={
                        node.keys &&
                        node.keys[fab] &&
                        typeof node.keys[fab] === "string"
                          ? node.static
                            ? node.keys[fab]
                            : getAFNameandVersion(node.keys[fab])
                          : ""
                      }
                      readOnly
                      onFocus={(e) =>
                        (e.target.style.borderColor =
                          "var(--torus-accent-color)")
                      }
                      onBlur={(e) =>
                        (e.target.style.borderColor =
                          "var(--torus-text-opacity-15")
                      }
                      className="p-[0.58vw] focus:outline-none border w-full rounded-lg pr-[2.34vw] "
                      style={{
                        backgroundColor: "var(--torus-bg-card)",
                        color: "var(--torus-text)",
                        borderColor: "var(--torus-text-opacity-15)",
                      }}
                      name={fab}
                      placeholder={fab}
                    />
                    {node?.keys && node.keys[fab] ? (
                      <RACButton
                        onPress={() => {
                          if (
                            webOnBoarding?.landingScreen &&
                            webOnBoarding?.landingScreen === node.keys[fab]
                          ) {
                            setWebOnBoarding({
                              ...webOnBoarding,
                              landingScreen: "",
                            });
                          }
                          handleDeleteKeys(`${path}.keys`, fab);
                        }}
                        className="absolute right-[0.58vw] top-[0.58vw] focus:outline-none"
                        style={{
                          visibility: node.static ? "hidden" : "visible",
                        }}
                      >
                        <DeleteIcon fill="#EF4444" />
                      </RACButton>
                    ) : null}
                    <Text slot="description" />
                    <FieldError />
                  </TextField>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <AnimatePresence>
        {expanded && node.items && node.type == "group" && (
          <motion.div
            className={`overflow-hidden`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {node.items.map((child: any, index: number) => (
              <div
                key={child.id}
                className="ml-[1.17vw] mt-[0.58vw] last:mb-[0.58vw]"
              >
                <RenderAccordian
                  key={child.id}
                  node={child}
                  level={level + 1}
                  path={`${path}.items.${index}`}
                  handleUpdateJson={handleUpdateJson}
                  handleDragStartOfNode={handleDragStartOfNode}
                  handleDropNode={handleDropNode}
                  handleDeleteKeys={handleDeleteKeys}
                  handleDeleteMenuGrp={handleDeleteMenuGrp}
                  handleIconSelection={handleIconSelection}
                  iconSelection={iconSelection}
                  setIconSelection={setIconSelection}
                  nodeDragForMobile={nodeDragForMobile}
                />
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RenderAccordian;
