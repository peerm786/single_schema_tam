"use client";
import React, { useState } from "react";
import { Button as RACButton } from "react-aria-components";
import _ from "lodash";
import { Dialog, DialogTrigger, Popover } from "react-aria-components";
import RenderAccordian from "./RenderMenuItem";
import { HandleDragStart, HandleDropNode, HandleUpdateJsonType, MenuType, NewContent } from "@/lib/types/builderTypes";
import { useAppearanceStore } from "@/lib/store/appearance";
import { TreeNode } from "@/lib/utils/menuItemTree";
import { PlusIcon } from "@/app/[tenant]/constants/SVGApplications";
import { Toast } from "@/components/Toast";
import { useBuilder } from ".";

const MobileMenuItems = () => {
  const { fontSize } = useAppearanceStore();
  const [iconSelection, setIconSelection] = useState<null | string>(null);
  const { mobileMenuItems: data, setMobileMenuItems: setData, mobileOnBoarding } = useBuilder()

  const handleUpdateJson: HandleUpdateJsonType = (
    path: string,
    newContent: NewContent,
    isDropContent: boolean = false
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

  const handleNewMenuItem = (
    id: string | number,
    type: MenuType,
    close: () => void
  ) => {
    const copyOfData = structuredClone(data);
    const val: TreeNode[] | string[] | string | any = _.get(
      copyOfData,
      `${id}`
    );
    const newMenuItem: TreeNode = {
      id: `${val.length + 1}`,
      title: `Menu ${type} - ${val.length + 1}`,
      sortOrder: `${val.length + 1}`,
      type,
      keys: {},
      items: [],
    };
    val.push(newMenuItem);
    handleUpdateJson(`${id}`, val);
    close();
  };

  const handleDragStartOfNode: HandleDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    path: string
  ) => {
    e.dataTransfer.setData("pathOfSrcNode", path);
  };

  const handleDropNode: HandleDropNode = (
    e: React.DragEvent<HTMLDivElement>,
    pathOfTargetNode: string
  ) => {
    const pathOfSrcNode = e.dataTransfer.getData("pathOfSrcNode");
    const srcNode: any = _.get(data, pathOfSrcNode);
    const targetNode: any = _.get(data, pathOfTargetNode);
    const parentPathOfSrcNode = pathOfSrcNode.split(".").slice(0, -1).join(".");

    if (pathOfTargetNode == "navBar" || pathOfTargetNode == "drawer") {
      const copyOfData = structuredClone(data);
      copyOfData[pathOfTargetNode].push(srcNode);
      const parentOfSrcData = _.get(data, parentPathOfSrcNode);
      parentOfSrcData.splice(
        parseInt(pathOfSrcNode.split(".")[pathOfSrcNode.split(".").length - 1]),
        1
      );
      _.set(copyOfData, parentPathOfSrcNode, parentOfSrcData);
      setData(copyOfData);
      return;
    }

    if (targetNode.type == "group") {
      targetNode.items.push(srcNode);
      handleUpdateJson(pathOfTargetNode, targetNode);
      const parentOfSrcData = _.get(data, parentPathOfSrcNode);
      parentOfSrcData.splice(
        parseInt(pathOfSrcNode.split(".")[pathOfSrcNode.split(".").length - 1]),
        1
      );
      handleUpdateJson(parentPathOfSrcNode, parentOfSrcData);
    } else {
      Toast("warning", "Can't drop here");
    }
  };

  const handleDeleteKeys = (path: string, fab: string) => {
    const js = structuredClone(data);
    const datas = _.get(js, path);
    delete datas[fab as keyof typeof datas];
    handleUpdateJson(path, datas);
  };

  const handleDeleteMenuGrp = (path: string) => {
    const js = structuredClone(data);
    const parentPath = path.split(".").slice(0, -1).join(".");
    const indexToDelete = parseInt(path.split(".")[path.split(".").length - 1]);
    const parentData = _.get(js, parentPath);
    parentData.splice(indexToDelete, 1);
    handleUpdateJson(parentPath, parentData);
  };

  const handleIconSelection = (path: string) => {
    setIconSelection(path);
  };

  return (
    <div className="flex w-full">
      <div className="flex flex-col w-full">
        <div
          className="flex w-full overflow-x-auto p-[0.58vw] rounded-xl gap-[0.58vw] scrollbar-hide bg-torus-bg-card text-torus-text border-torus-border"
        >
          <div
            className="flex p-[0.73vw] items-center gap-[0.58vw] border rounded-md  group w-[15vw]"
            style={{
              backgroundColor: "var(--torus-bg)",
              color: "var(--torus-text)",
              borderColor: "var(--torus-border)",
              fontSize : `${fontSize * 0.83}vw`
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDropNode(e, "drawer")}
          >
            Drawer
          </div>
          <div
            className="flex p-[0.73vw] items-center gap-[0.58vw] border rounded-md  group w-[15vw]"
            style={{
              backgroundColor: "var(--torus-bg)",
              color: "var(--torus-text)",
              borderColor: "var(--torus-border)",
              fontSize : `${fontSize * 0.83}vw`
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDropNode(e, "navBar")}
          >
            Navigation Bar
          </div>
        </div>
        <div className="flex h-[72vh] w-[95%] overflow-x-auto scrollbar-thin gap-[1.17vw] ml-[1.5vw]">
          {Object.entries(data).map(([key, value], idx: number) => (
            <div key={idx} className="flex flex-col w-[14vw]">
              {Array.isArray(value) &&
                value.map((node: TreeNode, index: number) => (
                  <RenderAccordian
                    key={index}
                    node={node}
                    level={0}
                    path={`${key}.${index}`}
                    handleUpdateJson={handleUpdateJson}
                    handleDropNode={handleDropNode}
                    handleDragStartOfNode={handleDragStartOfNode}
                    handleDeleteKeys={handleDeleteKeys}
                    handleDeleteMenuGrp={handleDeleteMenuGrp}
                    handleIconSelection={handleIconSelection}
                    iconSelection={iconSelection}
                    setIconSelection={setIconSelection}
                    nodeDragForMobile={true}
                  />
                ))}
              <DialogTrigger>
                <RACButton
                  className="flex w-full items-center justify-center mt-[0.73vw] py-[0.58vw] rounded-lg border-[0.14vw] border-dashed focus:outline-none"
                  style={{
                    borderColor: "var(--torus-border)",
                  }}
                  isDisabled={!mobileOnBoarding[key]}
                >
                  <PlusIcon fill={"var(--torus-text)"} />
                </RACButton>
                <Popover placement="bottom">
                  <Dialog
                    className="border focus:outline-none rounded-lg  "
                    style={{
                      borderColor: "var(--torus-border)",
                      backgroundColor: "var(--torus-bg-card)",
                      color: "var(--torus-text)",
                    }}
                  >
                    {({ close }) => (
                      <div className="flex flex-col px-[1.46vw] py-[0.58vw] gap-[0.58vw]">
                        {key == "drawer" && (
                          <RACButton
                            onPress={() =>
                              handleNewMenuItem(key, "group", close)
                            }
                            className={
                              "focus:outline-blue-300 p-[0.29vw] leading-[2.22vh]"
                            }
                            style={{ fontSize: `${fontSize * 0.72}vw` }}
                          >
                            MenuGroup
                          </RACButton>
                        )}
                        <RACButton
                          onPress={() => handleNewMenuItem(key, "item", close)}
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
          ))}
        </div>
      </div>
    </div>
  );
};

export default MobileMenuItems;