"use client";
import React, { useState } from "react";
import _ from "lodash";
import {
  Button,
  Input,
} from "react-aria-components";
import { CodeNameAndOtherProps } from "../../../../../../lib/types/commonTypes";
import {
  handleSelectGroupandMembers,
} from "../../../../../../lib/utils/utility";
import { FaClipboardCheck } from "react-icons/fa";
import { AxiosService } from "../../../../../../lib/utils/axiosService";
import { getCookie } from "../../../../../../lib/utils/cookiemgmt";
import { motion } from "motion/react";
import Link from "next/link";
import { useAppearanceStore } from "@/lib/store/appearance";
import Avatar from "./AvatarComponent";
import {
  Clipboard,
  RenameIcon,
  SettingsIcon,
} from "@/app/[tenant]/constants/SVGApplications";
import { Toast } from "@/components/Toast";
import ApplicationModal from "./EditApplicationModal";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useSettings } from "..";
import TorusDialog from "@/app/[tenant]/manager/releasemanagement/_components/builder/TorusDialogueModal";
import { useTenant } from "@/app/[tenant]/TenantProvider";

const AppCreation = ({
  assetType = "APPS",
  data,
  onUpdate,
}: {
  assetType?: string;
  data: any[];
  onUpdate: React.Dispatch<React.SetStateAction<any[]>>;
}) => {
  const [editingCell, setEditingCell] = useState<null | string>(null);
  const [copyState, setCopyState] = useState({});
  const [hostIP, setHostIP] = useState("");
  const { fontSize, accentColor, theme } = useAppearanceStore();
  const { setSelectedCategory, setSelectedApp } = useAppSelectorStore();
  const [selectedItems, setSelectedItems] = useState<Record<string, boolean>>({});
  const { searchTerm } = useSettings();
  const tenant = useTenant();

  const filteredData = Object.entries(data)
    .filter(([key, value]: any) => {
      if (typeof value === "string") {
        return value.toLowerCase().includes(searchTerm.toLowerCase());
      } else if (Array.isArray(value)) {
        return value.some((role) => {
          return Object.values(role).some((val) => {
            return (
              typeof val === "string" &&
              val.toLowerCase().includes(searchTerm.toLowerCase())
            );
          });
        });
      } else {
        return Object.values(value).some((val) => {
          if (typeof val === "string") {
            return val.toLowerCase().includes(searchTerm.toLowerCase());
          } else if (Array.isArray(val)) {
            return val.some((role) => {
              return Object.values(role).some((v) => {
                return (
                  typeof v === "string" &&
                  v.toLowerCase().includes(searchTerm.toLowerCase())
                );
              });
            });
          }
        });
      }
    })
    .map(([key, value], index) => ({ ...value, originalIndex: key }));

  const columns = [
    {
      header: "Status",
      key: "status",
      className: "w-[6.28vw]",
      childclassName: "w-[6.28vw] ml-[0.29vw]",
    },
    {
      header: "App Name",
      key: "apps",
      className: "w-[11vw]",
      childclassName: "w-[13vw] ml-[0.58vw]",
    },
    {
      header: "Artifact Group",
      key: "artifactGroup",
      className: "w-[10vw]",
      childclassName: "w-[10vw] ml-[0.58vw]",
    },
    {
      header: "Deployment Artifact",
      key: "deploymentArtifact",
      className: "w-[12vw]",
      childclassName: "w-[11vw] ml-[0.58vw]",
    },
    {
      header: "Access URL",
      key: "accessUrl",
      className: "w-[10vw]",
      childclassName: "w-[11vw] ml-[0.58vw]",
    },
  ];

  const RenderColumns = (
    app: CodeNameAndOtherProps,
    field: (typeof columns)[0],
    copyState: Record<string, boolean>,
    handleCopyState: (path: string, value: string) => void,
    parentPath: string,
    appGrpCode: string,
  ) => {
    switch (field.key) {
      case "status":
        if (app["accessUrl"]) {
          return (
            <div
              style={{ fontSize: `${fontSize * 0.52}vw` }}
              className="bg-[#00CE7D] rounded-full text-white text-center w-3/5 px-[0.1vw] py-[0.1vw]"
            >
              ACTIVE
            </div>
          );
        } else {
          return (
            <div
              style={{ fontSize: `${fontSize * 0.52}vw` }}
              className="bg-[#F14336] rounded-full text-white text-center w-3/5 px-[0.1vw] py-[0.1vw]"
            >
              {app[field.key] ?? "INACTIVE"}
            </div>
          );
        }
      case "apps":
        return (
          <div className="flex gap-[0.58vw] items-center">
            <Avatar
              imageUrl={app?.logo ?? ""}
              name={app?.name}
              size={`${fontSize * 1.5}vw`}
              isRounded
            />
            <div className="flex flex-col w-full ">
              <span style={{ fontSize: `${fontSize * 0.82}vw` }}>
                {app["name"]}
              </span>
              <span
                style={{
                  fontSize: `${fontSize * 0.62}vw`,
                }}
                className="text-torus-text-opacity-50"
              >
                {app["code"]} | {app["lastBuildVersion"] ?? "v1"}
              </span>
            </div>
          </div>
        );
      case "artifactGroup":
        return (
          <div className="flex flex-col">
            {app["deploymentArtifactKey"]
              ? app["deploymentArtifactKey"].split(":")[9]
              : "-"}
          </div>
        );
      case "deploymentArtifact":
        return (
          <div className="flex flex-col">
            {app["deploymentArtifactKey"]
              ? app["deploymentArtifactKey"].split(":")[11]
              : "-"}
          </div>
        );
      case "accessUrl":
        if (app["accessUrl"]) {
          return (
            <div className="flex w-full gap-[.5vw]">
              <Link
                target="_blank"
                rel="noreferrer noopener"
                href={app["accessUrl"] as any}
                prefetch={false}
                className="w-[10vw] truncate text-blue-600 underline hover:text-blue-800"
                style={{ fontSize: `${fontSize * 0.72}vw` }}
                title={app["accessUrl"]}
              >
                {app["accessUrl"]}
              </Link>
              <span
                className="cursor-pointer"
                onClick={() =>
                  handleCopyState(parentPath + ".accessUrl", app["accessUrl"])
                }
              >
                {copyState[parentPath + ".accessUrl"] ? (
                  <FaClipboardCheck className="text-green-500 " />
                ) : (
                  <Clipboard
                    fill={"var(--torus-text)"}
                    width="0.83vw"
                    height="0.83vw"
                  />
                )}
              </span>
            </div>
          );
        }
      default:
        return <div>{app[field.key]}</div>;
    }
  };

  const handleCopyState = async (path: string, value: string) => {
    setCopyState({ [path]: true });
    navigator.clipboard.writeText(value);
    setTimeout(() => {
      setCopyState({ [path]: true });
    }, 1000);
  };

  const handleSelect = (path: string, isParent: boolean = false) => {
    handleSelectGroupandMembers(
      path,
      isParent,
      assetType,
      setSelectedItems,
      data,
    );
  };

  const handleSetEditingCell = (path: string) => {
    setEditingCell(path);
  };

  const handleValueChange = (path: string, value: string, field: string) => {
    if (value == "") return;
    let agCodeExists = false;
    if (field == "code") {
      data.map((val) => {
        if (val.code && val.code === value) {
          Toast("warning", "AppGroup Code already exists");
          agCodeExists = true;
        }
      });
    }
    if (agCodeExists) {
      return;
    }
    handleUpdateData(value, path);
    setEditingCell(null);
  };

  const getPropertyValueFromNestedJson = (json: any, key: string): any => {
    if (typeof json !== "object" || json === null) return undefined;

    if (key in json) return json[key];
    if (key.toLowerCase() in json) return json[key.toLowerCase()];

    for (const value of Array.isArray(json) ? json : Object.values(json)) {
      const result = getPropertyValueFromNestedJson(value, key);
      if (result !== undefined) return result;
    }
    return undefined;
  };

  const getNodesInfo = async (artifactKey: string) => {
    const oddRedisKeyArray = artifactKey
      .split(":")
      .filter((_: string, index: number) => index % 2 === 1);
    const fab = oddRedisKeyArray[2];
    try {
      const response = await AxiosService.get(`${tenant}/getMod_nodeinfo`, {
        params: {
          redisKey: JSON.stringify(oddRedisKeyArray),
          fabric: fab,
        },
        headers: {
          Authorization: `Bearer ${getCookie("tp_tk")}`,
        },
      });
      if (response.status === 200) {
        const nodes = response.data.data.nodes;
        if (nodes && Array.isArray(nodes)) {
          const foundHostIp = getPropertyValueFromNestedJson(nodes, "hostIP");
          if (foundHostIp) {
            setHostIP(foundHostIp);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const handleUpdateData = (newContent: any, path: any) => {
    if (path) {
      const js = structuredClone(data);
      _.set(js as any, path, newContent);
      if (js.find((v: any) => v.code == "" || v.name == "")) {
        onUpdate(js);
      } else {
        onUpdate([...js, { code: "", name: "", APPS: [] }]);
      }
    }
  };

  return (
    <div className="overflow-y-auto scrollbar-hide">
      {filteredData.map((ag, index) => (
        <div key={`${ag.code + index}`} className="w-[70vw]">
          <div className="flex justify-between items-center group">
            <div className="flex gap-[0.83vw] my-[2.07vh] items-center h-[4.07vh]">
              <input
                type="checkbox"
                style={{ accentColor }}
                className="w-[0.85vw] cursor-pointer ml-[0.53vw] h-[1.04vw] rounded-[0.3vw] disabled:cursor-default"
                checked={!!selectedItems[`${ag.originalIndex}`]}
                onChange={() => handleSelect(`${ag.originalIndex}`, true)}
                aria-labelledby={`ag-${ag.code}`}
                // disabled={access != "edit"}
                disabled
              />
              {["name", "code"].map((field, index) => {
                return (
                  <div
                    key={field + index}
                    className={`${field == "code" ? "w-[15vw]" : "w-[69vw]"} h-full flex rounded-md pl-[1vw] items-center px-[0.29vw] bg-torus-bg-card text-torus-text`}
                    style={{
                      fontSize: `${fontSize * 0.72}vw`,
                    }}
                    onDoubleClick={() => {
                      if (field === "name") {
                        handleSetEditingCell(`${ag.originalIndex}.${field}`);
                      }
                    }}
                  >
                    {(editingCell &&
                      editingCell == `${ag.originalIndex}.${field}`) ||
                    !(ag as any)[field] ? (
                      <Input
                        type="text"
                        defaultValue={(ag as any)[field]}
                        placeholder={`Enter catalog ${field} here`}
                        onFocus={() =>
                          handleSetEditingCell(`${ag.originalIndex}.${field}`)
                        }
                        onChange={(e: any) => {
                          if (field == "code") {
                            e.target.value = e.target.value.replace(
                              /[^a-zA-Z0-9 ]/g,
                              "",
                            );
                          }
                        }}
                        onKeyDown={(e: any) => {
                          if (e.key === "Enter") {
                            handleValueChange(
                              `${ag.originalIndex}.${field}`,
                              e.target.value,
                              field,
                            );
                          }
                        }}
                        onBlur={(e) => {
                          handleValueChange(
                            `${ag.originalIndex}.${field}`,
                            e.target.value,
                            field,
                          );
                        }}
                        className="outline-none w-full bg-torus-bg-card"
                      />
                    ) : (
                      (ag as any)[field]
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="flex w-[85vw] py-[1vh] rounded-md justify-between group ml-[2.5vw] bg-torus-bg-card">
            <div
              className="flex gap-[0.87vw] rounded-md items-center h-[3.85vh]"
              role="row"
            >
              <div
                className="w-[0.8vw] ml-[0.58vw] mt-[.5vh]"
                role="columnheader"
              >
                <input
                  type="checkbox"
                  style={{ accentColor }}
                  className="w-[0.8vw] cursor-pointer h-[1.04vw] rounded-[0.3vw] disabled:cursor-default"
                  checked={!!selectedItems[`${ag.originalIndex}.${assetType}`]}
                  onChange={() =>
                    handleSelect(`${ag.originalIndex}.${assetType}`, true)
                  }
                  aria-labelledby={`ag-${ag.code}`}
                  disabled
                />
              </div>
              {columns.map((field, index) => (
                <div
                  key={field.key + index}
                  className={`font-semibold leading-[1.85vh] text-torus-text p-[0.58vw] ${field.className}`}
                  style={{
                    fontSize: `${fontSize * 0.72}vw`,
                  }}
                  role="columnheader"
                >
                  {field.header}
                </div>
              ))}
            </div>
          </div>
          <div
            style={{
              width: "86.3vw",
              height: ag[assetType].length > 2 ? "23vh" : undefined,
              overflowY: ag[assetType].length > 2 ? "scroll" : undefined,
              overflowX: "hidden",
            }}
          >
            {ag[assetType].map(
              (app: CodeNameAndOtherProps, memberIndex: number) => {
                const parentPath = `${ag.originalIndex}.${assetType}.${memberIndex}`;
                return (
                  <div className="flex flex-col" key={parentPath}>
                    <motion.div
                      whileHover={{ backgroundColor: theme["bgCard"] }}
                      key={memberIndex}
                      className="flex w-[84vw] ml-[2.5vw] rounded-md items-center gap-[0.29vw] p-[0.58vw] leading-[1.77vh] group relative text-torus-text"
                      style={{
                        fontSize: `${fontSize * 0.72}vw`,
                      }}
                      role="row"
                    >
                      <div className="w-[0.8vw]" role="cell">
                        <input
                          type="checkbox"
                          style={{ accentColor }}
                          className="w-[0.8vw] cursor-pointer h-[1.04vw] rounded-[0.3vw] disabled:cursor-default"
                          checked={!!selectedItems[`${parentPath}`]}
                          onChange={() => handleSelect(`${parentPath}`)}
                          disabled
                        />
                      </div>

                      {columns.map((field) => (
                        <div
                          key={field.key}
                          className={field.childclassName}
                          role="cell"
                        >
                          {RenderColumns(
                            app,
                            field,
                            copyState,
                            handleCopyState,
                            parentPath,
                            ag["code"],
                          )}
                        </div>
                      ))}
                      <div className="flex gap-[.5vw] justify-end w-[27vw]">
                        <TorusDialog
                          classNames={{
                            dialogClassName:
                              "focus:outline-none border rounded bg-torus-bg text-torus-text border-torus-text-opacity-15",
                            modalClassName:
                              "fixed inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center",
                          }}
                          triggerElement={
                            <Button
                              className="outline-none py-[0.29vw] cursor-pointer rounded-md transition-opacity disabled:cursor-default"
                              isDisabled={!ag.code && true}
                            >
                              <RenameIcon fill={"var(--torus-text)"} />
                            </Button>
                          }
                        >
                          {({ close }: any) => (
                            <ApplicationModal
                              parentPath={`${ag.originalIndex}.${assetType}.${memberIndex}`}
                              data={data}
                              handleUpdateData={handleUpdateData}
                              close={close}
                              agCode={ag.code}
                            />
                          )}
                        </TorusDialog>
                        <Link
                          href={`/manager/usermanagement`}
                          prefetch={false}
                          className="appearenceSetting focus:outline-none focus-within:border-none"
                          onClick={() => {
                            setSelectedCategory(ag.code!);
                            setSelectedApp(app);
                          }}
                        >
                          <SettingsIcon
                            fill={theme["text"]}
                            height="2vw"
                            width="2vw"
                            opacity="1"
                          />
                        </Link>
                      </div>
                    </motion.div>
                  </div>
                );
              },
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default AppCreation;
