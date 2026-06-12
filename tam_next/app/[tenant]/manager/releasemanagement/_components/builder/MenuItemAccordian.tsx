"use client";
import React, { ChangeEvent, useEffect, useRef, useState } from "react";
import {
  Button as RACButton,
  FieldError,
  Input,
  Label,
  Text,
  TextField,
  Button,
  ModalOverlay,
  Modal,
} from "react-aria-components";
import _ from "lodash";
import { Dialog, DialogTrigger, Popover } from "react-aria-components";
import RenderAccordian from "./RenderMenuItem";
import { useAppearanceStore } from "@/lib/store/appearance";
import {
  HandleDragStart,
  HandleDropNode,
  HandleUpdateJsonType,
  MenuType,
  NewContent,
  TreeProps,
} from "@/lib/types/builderTypes";
import { TreeNode } from "@/lib/utils/menuItemTree";
import { Toast } from "@/components/Toast";
import { DeleteIcon, PlusIcon, SixDotsSvg } from "@/app/[tenant]/constants/SVGApplications";
import { ImageOrFallback } from "@/components/imageFallBack";
import { DocumentIcon, FileGallery, Preview } from "./BuilderSVGApplication";
import TorusDialog from "./TorusDialogueModal";
import MenuItemDocs from "./MenuItemDocs";
import { getAFNameandVersion } from "@/lib/utils/utility";
import { useBuilder } from ".";
import IconSelectionModal from "./IconSelectionModal";

const MenuItemAccordian: React.FC<TreeProps> = ({ data, setData }) => {
  const [isInput, setInput] = useState<null | string>(null);
  const headerSectionRef = useRef<HTMLDivElement>(null);
  const contentSectionRef = useRef<HTMLDivElement>(null);
  const { fontSize, theme } = useAppearanceStore();
  const [iconSelection, setIconSelection] = useState<null | string>(null);
  const { webOnBoarding, setWebOnBoarding } = useBuilder()

  const handleUpdateJson: HandleUpdateJsonType = (
    path: string,
    newContent: NewContent,
    isDropContent: boolean = false,
  ) => {
    const js = structuredClone(data);
    if (isDropContent) {
      const getExistingContent = _.get(js, path);
      _.set(js, path, {
        ...getExistingContent,
        ...(newContent as Record<string, string>),
      });
      setData(js);
    } else {
      _.set(js, path, newContent);
      setData(js);
    }
  };

  const handleAddMenuGrp = (type: MenuType, close: () => void) => {
    if (type == "group") {
      const newMenuGrp: TreeNode = {
        id: `${data.length + 1}`,
        title: `Menu Grp ${data.length + 1}`,
        sortOrder: `${data.length + 1}`,
        type: "group",
        items: [],
      };
      setData([...data, newMenuGrp]);
      close();
    } else {
      const newMenuGrp: TreeNode = {
        id: `${data.length + 1}`,
        title: `Menu Item ${data.length + 1}`,
        sortOrder: `${data.length + 1}`,
        type: "item",
        keys: {},
      };
      setData([...data, newMenuGrp]);
      close();
    }
  };

  const handleNewMenuItem = (id: number, type: MenuType, close: () => void) => {
    const val: TreeNode[] | string[] | string | any = _.get(
      data,
      `${id}.items`,
    );
    var newMenuItem: TreeNode;
    if (type == "group") {
      newMenuItem = {
        id: `${id + 1}_${val.length + 1}`,
        title: `Menu Grp ${id + 1}_${val.length + 1}`,
        sortOrder: `${val.length + 1}`,
        type: "group",
        items: [],
      };
    } else {
      newMenuItem = {
        id: `${id + 1}_${val.length + 1}`,
        title: `Menu Item ${id + 1}_${val.length + 1}`,
        sortOrder: `${val.length + 1}`,
        type: "item",
        items: [],
        keys: {},
      };
    }
    val.push(newMenuItem);
    handleUpdateJson(`${id}.items`, val);
    close();
  };

  const handleChangeTitle = (
    e: React.ChangeEvent<HTMLInputElement>,
    path: string,
  ) => {
    if (e.target.value) {
      handleUpdateJson(`${path}.title`, e.target.value.trim());
      setInput(null);
    }
  };

  const handleDragStartOfNode: HandleDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    path: string,
  ) => {
    e.dataTransfer.setData("pathOfSrcNode", path);
  };

  const handleDropNode: HandleDropNode = (
    e: React.DragEvent<HTMLDivElement>,
    pathOfTargetNode: string,
  ) => {
    const pathOfSrcNode = e.dataTransfer.getData("pathOfSrcNode");
    const srcNode = _.get(data, pathOfSrcNode);
    const targetNode = _.get(data, pathOfTargetNode);

    //Code to sort node from within the same group at the Nav level working fine
    if (
      pathOfSrcNode.split(".").length == 1 &&
      pathOfTargetNode.split(".").length == 1
    ) {
      const js = structuredClone(data);
      _.update(js, pathOfSrcNode, () => targetNode);
      _.update(js, pathOfTargetNode, () => srcNode);
      const updatedSortOrder = js.map((node, index) => ({
        ...node,
        sortOrder: `${index + 1}`,
      }));
      setData(updatedSortOrder);
      return;
    }

    const parentPathOfSrcNode = pathOfSrcNode.split(".").slice(0, -1).join(".");
    const indexToModify = parseInt(
      pathOfSrcNode.split(".")[pathOfSrcNode.split(".").length - 1],
    );
    const parentPathOfTargetNode = pathOfTargetNode
      .split(".")
      .slice(0, -1)
      .join(".");

    //Code to sort node from within the same group working finely
    if (parentPathOfSrcNode == parentPathOfTargetNode) {
      const js = structuredClone(data);
      _.update(js, pathOfSrcNode, () => targetNode);
      _.update(js, pathOfTargetNode, () => srcNode);
      const updatedParentNode = _.get(js, parentPathOfSrcNode);
      const updatedSortOrder = updatedParentNode.map(
        (node: TreeNode, index: number) => ({
          ...node,
          sortOrder: `${index + 1}`,
        }),
      );
      handleUpdateJson(parentPathOfSrcNode, updatedSortOrder);
      return;
    }

    //Code To Drop nodes from any group to any other group working finely
    if (pathOfSrcNode !== pathOfTargetNode && targetNode.type == "group") {
      const js = structuredClone(data);

      if (!parentPathOfSrcNode) {
        // src is a nav-level item — after splice, higher indices shift left by 1
        const srcIndex = indexToModify;
        const targetIndex = parseInt(pathOfTargetNode);
        const removedNode = js.splice(srcIndex, 1)[0];
        const adjustedTargetIndex =
          srcIndex < targetIndex ? targetIndex - 1 : targetIndex;
        // use cloned target from js to avoid mutating original state
        const clonedTarget: any = js[adjustedTargetIndex];
        clonedTarget.items.push({
          ...removedNode,
          sortOrder: `${clonedTarget.items.length + 1}`,
        });
        const updatedMainGroup = js.map((node: TreeNode, index: number) => ({
          ...node,
          sortOrder: `${index + 1}`,
        }));
        setData(updatedMainGroup);
        return;
      }

      const parentOfSrcNode = _.get(js, parentPathOfSrcNode);

      // Remove the node from the source group
      const srcNode = parentOfSrcNode.splice(indexToModify, 1)[0];

      // Update the sort order of the source group
      const sortedItemsOfSrcNode = parentOfSrcNode.map(
        (node: TreeNode, index: number) => ({
          ...node,
          sortOrder: `${index + 1}`,
        }),
      );

      // Use cloned target from js to avoid mutating original state
      const clonedTargetNode = _.get(js, pathOfTargetNode);

      // Add the node to the target group
      clonedTargetNode.items.push({
        ...srcNode,
        sortOrder: `${clonedTargetNode.items.length + 1}`,
      });

      // Update the sort order of the target group
      const sortedItemsOfTargetNode = clonedTargetNode.items.map(
        (node: TreeNode, index: number) => ({
          ...node,
          sortOrder: `${index + 1}`,
        }),
      );

      // Update the source group and target group in the state
      _.set(js, parentPathOfSrcNode, sortedItemsOfSrcNode);
      _.set(js, pathOfTargetNode, {
        ...clonedTargetNode,
        items: sortedItemsOfTargetNode,
      });
      setData(js);
    } else {
      Toast("warning", "Can't drop here");
    }
  };

  const handleDeleteKeys = (path: string, fab: string) => {
    const js = structuredClone(data);
    const datas = _.get(js, path);
    delete datas[fab];
    handleUpdateJson(path, datas);
  };

  const isLandingScreenExistsInNestedMenuItem = (node: TreeNode): boolean => {
    const landingScreenKey = webOnBoarding?.landingScreen;
    if (!landingScreenKey) return false;
    if (node.type === "group") {
      return node?.items!.some((item) =>
        isLandingScreenExistsInNestedMenuItem(item),
      );
    } else {
      return Object.values(node.keys || {}).includes(landingScreenKey);
    }
  };

  const handleDeleteMenuGrp = (path: string, isCalledfromNav?: boolean) => {
    const js = structuredClone(data);
    if (isCalledfromNav) {
      const indexToDelete = parseInt(path);
      if (isLandingScreenExistsInNestedMenuItem(js[indexToDelete])) {
        setWebOnBoarding({ ...webOnBoarding, landingScreen: "" });
      }
      js.splice(indexToDelete, 1);
      setData(js);
    } else {
      const parentPath = path.split(".").slice(0, -1).join(".");
      const indexToDelete = parseInt(
        path.split(".")[path.split(".").length - 1],
      );
      const parentData = _.get(js, parentPath);
      if (isLandingScreenExistsInNestedMenuItem(parentData[indexToDelete])) {
        setWebOnBoarding({ ...webOnBoarding, landingScreen: "" });
      }
      parentData.splice(indexToDelete, 1);
      handleUpdateJson(parentPath, parentData);
    }
  };

  const syncScroll = (source: HTMLDivElement, target: HTMLDivElement) => {
    target.scrollLeft = source.scrollLeft;
  };

  useEffect(() => {
    const headerSection = headerSectionRef.current;
    const contentSection = contentSectionRef.current;

    if (headerSection && contentSection) {
      const handleHeaderScroll = () =>
        syncScroll(headerSection, contentSection);
      const handleContentScroll = () =>
        syncScroll(contentSection, headerSection);

      headerSection.addEventListener("scroll", handleHeaderScroll);
      contentSection.addEventListener("scroll", handleContentScroll);

      return () => {
        headerSection.removeEventListener("scroll", handleHeaderScroll);
        contentSection.removeEventListener("scroll", handleContentScroll);
      };
    }
  }, []);

  const handleIconSelection = (path: string) => {
    setIconSelection(path);
  };

  return (
    <div className="flex w-full">
      <div className="flex flex-col w-full">
        <div
          ref={headerSectionRef}
          className="flex w-full overflow-x-auto p-[0.58vw] rounded-xl gap-[0.58vw] scrollbar-hide bg-torus-bg-card text-torus-text border border-torus-border"
        >
          {data.map((node: TreeNode, id: number) => (
            <div
              // draggable={!node.static}
              draggable
              onDragStart={(e) => handleDragStartOfNode(e, `${id}`)}
              onDragOver={(e) => {
                if (node.static) return;
                e.preventDefault();
              }}
              onDrop={(e) => {
                if (node.static) return;
                handleDropNode(e, `${id}`);
              }}
              key={id}
              className="flex w-full p-[0.73vw] items-center gap-[0.58vw] border rounded flex-[0_0_23%] group relative cursor-pointer justify-between bg-torus-bg text-torus-text border-torus-border"
              onContextMenu={(e) => {
                e.preventDefault();
              }}
            >
              <div className="flex gap-[.7vw] items-center justify-center">
                <SixDotsSvg fill={"var(--torus-text)"} />
                <div className="flex gap-[0.3vw] items-center">
                <DialogTrigger>
                  <RACButton
                    isDisabled={node.static}
                    onPress={() => handleIconSelection(`${id}`)}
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
                        className={`rounded-lg outline-none bg-torus-bg text-torus-text`}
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
                {isInput === `${id}` ? (
                  <Input
                    defaultValue={node.title}
                    title={node.title}
                    className="border leading-[2.22vh] mr-[0.58vw] w-full focus:outline-none rounded-lg p-[0.29vw] bg-torus-bg-card text-torus-text border-torus-border"
                    style={{ fontSize: `${fontSize * 0.83}vw` }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleChangeTitle(
                          {
                            target: e.target as HTMLInputElement,
                          } as ChangeEvent<HTMLInputElement>,
                          id.toString(),
                        );
                      }
                    }}
                    onBlur={(e) => {
                      handleChangeTitle(
                        e as ChangeEvent<HTMLInputElement>,
                        id.toString(),
                      );
                      e.target.style.borderColor = "";
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "var(--torus-accent-color)";
                    }}
                  />
                ) : (
                  <span
                    className="leading-[2.22vh]"
                    style={{ fontSize: `${fontSize * 0.83}vw` }}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      if (!node.static) {
                        setInput(id.toString());
                      }
                    }}
                  >
                    {node.title}
                  </span>
                )}
                </div>
              </div>
              <div className="flex gap-[0.58vw] items-center justify-center">
                {/* Docs Button */}
                {node.type == "group" && (
                  <TorusDialog
                    triggerElement={
                      <RACButton
                        className={
                          "outline-none opacity-0 group-hover:opacity-100 transition-opacity"
                        }                        
                      >
                        <DocumentIcon fill={theme["text"]} width=".8vw" height=".8vw"/>{" "}
                      </RACButton>
                    }
                    classNames={{
                      dialogClassName:
                        "focus:outline-none rounded-lg w-[50vw] min-h-[70vh] rounded-md border",
                    }}
                    styles={{
                      backgroundColor: theme["bg"],
                      color: theme["text"],
                      borderColor: theme["textOpacity/15"],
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
                          handleUpdateJson(`${id}.docs`, { value: docs })
                        }
                      />
                    )}
                  </TorusDialog>
                )}
                {/* MenuGroup Button */}
                <RACButton
                  onPress={() => handleDeleteMenuGrp(`${id}`, true)}
                  style={{
                    visibility: node.static ? "hidden" : "visible",
                  }}
                  className="ml-auto mr-[0.58vw] focus:outline-none h-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <DeleteIcon fill="#EF4444" />
                </RACButton>
              </div>
            </div>
          ))}

          <DialogTrigger>
            <RACButton className="buildMenuItem flex focus:outline-none p-[0.73vw] items-center rounded border border-torus-border bg-torus-bg">
              <PlusIcon fill={theme["text"]} />
            </RACButton>
            <Popover placement="left">
              <Dialog className="border focus:outline-none rounded-lg border-torus-border bg-torus-bg-card text-torus-text">
                {({ close }) => (
                  <div className="flex flex-col px-[1.46vw] py-[0.58vw] gap-[0.58vw]">
                    <RACButton
                      onPress={() => handleAddMenuGrp("group", close)}
                      className={
                        "focus:outline-blue-300 p-[0.29vw] leading-[2.22vh]"
                      }
                      style={{ fontSize: `${fontSize * 0.72}vw` }}
                    >
                      MenuGroup
                    </RACButton>
                    <RACButton
                      onPress={() => handleAddMenuGrp("item", close)}
                      className={
                        "focus:outline-blue-300 p-[0.29vw] leading-[2.22vh]"
                      }
                      style={{ fontSize: `${fontSize * 0.72}vw` }}
                    >
                      MenuItem
                    </RACButton>
                  </div>
                )}
              </Dialog>
            </Popover>
          </DialogTrigger>
        </div>
        <div
          ref={contentSectionRef}
          className="flex h-[70.5vh] w-[95%] overflow-x-auto scrollbar-thin gap-[1.17vw]"
        >
          {data.map((node: TreeNode, id: number) => {
            if (node.type === "group") {
              return (
                <div className="flex-[0_0_23%]" key={id}>
                  {node.items?.map((subNode, index) => (
                    <div className="w-[95%] ml-[1.8vw]" key={index}>
                      <RenderAccordian
                        node={subNode}
                        level={0}
                        path={`${id}.items.${index}`}
                        handleUpdateJson={handleUpdateJson}
                        handleDropNode={handleDropNode}
                        handleDragStartOfNode={handleDragStartOfNode}
                        handleDeleteKeys={handleDeleteKeys}
                        handleDeleteMenuGrp={handleDeleteMenuGrp}
                        handleIconSelection={handleIconSelection}
                        iconSelection={iconSelection}
                        setIconSelection={setIconSelection}
                        nodeDragForMobile={false}
                      />
                    </div>
                  ))}
                  <DialogTrigger>
                    <RACButton
                      className="flex ml-[2.5vw] w-[90%] items-center justify-center mt-[0.73vw] py-[0.58vw] rounded-lg border-[0.14vw] border-dashed focus:outline-none border-torus-border"
                      style={{
                        visibility: node.static ? "hidden" : "visible",
                      }}
                    >
                      <PlusIcon fill={theme["text"]} />
                    </RACButton>
                    <Popover placement="bottom">
                      <Dialog className="border focus:outline-none rounded-lg border-torus-border bg-torus-bg-card text-torus-text">
                        {({ close }) => (
                          <div className="flex flex-col px-[1.46vw] py-[0.58vw] gap-[0.58vw]">
                            <RACButton
                              onPress={() =>
                                handleNewMenuItem(id, "group", close)
                              }
                              className={
                                "focus:outline-blue-300 p-[0.29vw] leading-[2.22vh]"
                              }
                              style={{ fontSize: `${fontSize * 0.72}vw` }}
                            >
                              MenuGroup
                            </RACButton>
                            <RACButton
                              onPress={() =>
                                handleNewMenuItem(id, "item", close)
                              }
                              className={
                                "focus:outline-blue-300 p-[0.29vw] leading-[2.22vh]"
                              }
                              style={{ fontSize: `${fontSize * 0.72}vw` }}
                            >
                              MenuItem
                            </RACButton>
                          </div>
                        )}
                      </Dialog>
                    </Popover>
                  </DialogTrigger>
                </div>
              );
            } else {
              return (
                <div
                  className="flex-[0_0_21.5%] ml-[1.5vw] h-fit border mt-[0.87vw] rounded border-torus-border"
                  key={id}
                >
                  {["uf"].map((fab, index) => (
                    <TextField
                      className="m-[0.58vw] leading-[2.22vh] relative"
                      style={{ fontSize: `${fontSize * 0.72}vw` }}
                      key={index}
                    >
                      <Label />
                      <Input
                        value={
                          node.keys &&
                          node.keys[fab] &&
                          typeof node.keys[fab] === "string"
                            ? getAFNameandVersion(node.keys[fab])
                            : ""
                        }
                        title={
                          node.keys &&
                          node.keys[fab] &&
                          typeof node.keys[fab] === "string"
                            ? getAFNameandVersion(node.keys[fab])
                            : ""
                        }
                        readOnly
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          const content = e.dataTransfer.getData("key");
                          if (content) {
                            // if the key here used as a landing screen it should be deleted from webOnBoarding
                            // so that the landing screen should not point to a deleted screen
                            if (
                              webOnBoarding?.landingScreen &&
                              webOnBoarding?.landingScreen == node.keys[fab] &&
                              webOnBoarding?.landingScreen !==
                                JSON.parse(content)["uf"]
                            ) {
                              setWebOnBoarding({
                                ...webOnBoarding,
                                landingScreen: "",
                              });
                            }
                            handleUpdateJson(
                              `${id}.keys`,
                              JSON.parse(content),
                              true,
                            );
                          }
                        }}
                        onFocus={(e) =>
                          (e.target.style.borderColor = "var(--torus-text)")
                        }
                        onBlur={(e) =>
                          (e.target.style.borderColor = theme["textOpacity/15"])
                        }
                        className="p-[0.58vw] focus:outline-none border w-full rounded-lg pr-[2.34vw] bg-torus-bg-card text-torus-text border-torus-text-opacity-15"
                        name={fab}
                        placeholder={fab}
                      />
                      {node.keys?.[fab] ? (
                        <Button
                          onPress={() => {
                            if (
                              webOnBoarding?.landingScreen &&
                              webOnBoarding?.landingScreen == node.keys[fab]
                            ) {
                              setWebOnBoarding({
                                ...webOnBoarding,
                                landingScreen: "",
                              });
                            }
                            handleDeleteKeys(`${id}.keys`, fab);
                          }}
                          className={
                            "absolute right-[0.58vw] top-[0.58vw] focus:outline-none"
                          }
                          style={{
                            visibility: node.static ? "hidden" : "visible",
                          }}
                        >
                          <DeleteIcon fill="#EF4444" />
                        </Button>
                      ) : null}
                      <Text slot="description" />
                      <FieldError />
                    </TextField>
                  ))}
                </div>
              );
            }
          })}
        </div>
      </div>
    </div>
  );
};

export default MenuItemAccordian;
