"use client";
import {
  Button,
  Dialog,
  DialogTrigger,
  Input,
  Modal,
  ModalOverlay,
  Popover,
} from "react-aria-components";
import React, { useEffect, useMemo, useState } from "react";
import { useAppearanceStore } from "@/lib/store/appearance";
import { useBuilder } from ".";
import {
  APIConsumerInternal,
  APIERD,
  APIMSD,
  APIProviderInternal,
  DFDFD,
} from "./BuilderSVGApplication";
import { FilterIcon, SearchIcon } from "@/app/[tenant]/constants/SVGApplications";
import FilterItems from "./FilterItems";
import { cn } from "@/lib/utils/utility";
import { apiTabs, ufTabs } from "./Utils";
import { useFetchArtifactWithVersionQuery } from "@/lib/query/builder.query";
import { useTenant } from "@/app/[tenant]/TenantProvider";

function ArtifactKeyList({
  bldcData,
  artifactversions,
  isArifactVersionsLoading,
}: {
  bldcData: any;
  artifactversions: any[] | null | undefined;
  isArifactVersionsLoading: boolean | undefined;
}) {
  const tenant = useTenant();
  const { selectedTab } = useBuilder();
  const [modelKeys, setModelKeys] = useState<{ key: string; label: string }[]>(
    [],
  );
  const [searchValue, setSearchValue] = useState<string>("");
  const { fontSize } = useAppearanceStore();
  const [selectedFabric, setSelectedFabric] = useState<Set<string>>(
    new Set([]),
  );
  const [selectedUFFabric, setSelectedUFFabric] = useState<Set<string>>(
    new Set([]),
  );

  const fabIcons = [
    {
      id: "API-ERD",
      Icon: APIERD,
    },
    {
      id: "API-MSD",
      Icon: APIMSD,
    },
    {
      id: "API-APIPD",
      Icon: APIProviderInternal,
    },
    {
      id: "API-APICD",
      Icon: APIConsumerInternal,
    },
    {
      id: "DF-DFD",
      Icon: DFDFD,
    },
    {
      id: "PF-PFD",
      Icon: DFDFD,
    },
  ];

  const handleGetModelKeys = async (fabs: string | string[]) => {
    if (Array.isArray(artifactversions)) {
      const requiredFabs = typeof fabs === "string" ? [fabs] : fabs;
      const result = new Map(); // Map ensures uniqueness based on 'key'
      artifactversions
        .filter((item: string) =>
          requiredFabs.some((fab) =>
            item.toLowerCase().includes(`:${fab.toLowerCase()}:`),
          ),
        ) // Check for any matching id
        .forEach((item: string) => {
          const keyData = {
            key: item,
            label: `${item.split(":")[11]} ${item.split(":")[13]}`,
          };
          result.set(keyData.key, keyData); // Ensure uniqueness
        });

      setModelKeys(Array.from(result.values())); // Convert Map values to array
    } else {
      setModelKeys([]);
    }
  };

  useEffect(() => {
    if (artifactversions) {
      switch (selectedTab) {
        case "web":
          if (selectedUFFabric.size) {
            handleGetModelKeys(Array.from(selectedUFFabric));
          } else {
            handleGetModelKeys(["UF-UFW", "UF-UFR"]);
          }
          break;
        case "mobile":
          handleGetModelKeys("UF-UFM");
          break;
        case "apis":
          if (selectedFabric.size) {
            handleGetModelKeys(Array.from(selectedFabric));
          } else {
            handleGetModelKeys(["PF-PFD", "DF-DFD", "API-ERD", "API-MSD"]);
          }
          break;
        default:
          setModelKeys([]);
          break;
      }
    }
  }, [
    bldcData,
    selectedTab,
    artifactversions,
    selectedFabric,
    selectedUFFabric,
  ]);

  useEffect(() => {
    setModelKeys([]);
  }, [tenant]);

  const handleDragKey = (
    e: React.DragEvent<HTMLDivElement>,
    content: string,
  ) => {
    e.dataTransfer.setData("key", JSON.stringify({ uf: content }));
  };

  const filteredKeys = useMemo(() => {
    return modelKeys.filter((key) =>
      key.label.toLowerCase().includes(searchValue.toLowerCase()),
    );
  }, [modelKeys, searchValue]);

  return (
    <div className="flex flex-col gap-[1.5vh] w-[18.07vw] h-[80vh] py-[1vh] rounded-lg bg-torus-bg-card border border-torus-border">
      {selectedTab === "apis" || selectedTab === "web" ? (
        <div className="flex items-center w-[17vw] gap-[.2vw] border rounded-md py-[.5vh] ml-[.5vw] pl-[.5vw] border-torus-text-opacity-15">
          <SearchIcon
            width="0.83vw"
            height="0.83vw"
            fill={"var(--torus-text)"}
          />
          <Input
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search Artifacts"
            className={`w-[12vw] leading-[2.22vh] px-[0.29vw] py-[0.62vh] focus:outline-none border-none bg-torus-bg-card text-torus-text`}
            style={{
              fontSize: `${fontSize * 0.72}vw`,
            }}
          />
          <DialogTrigger>
            <Button
              style={{
                fontSize: `${fontSize * 0.69}vw`,
              }}
              className={`outline-none flex items-center gap-[0.29vw] py-[0.62vh] cursor-pointer self-end text-torus-text bg-torus-bg-card border-torus-text-opacity-15`}
            >
              Filter
              <FilterIcon fill={"var(--torus-text)"} />
            </Button>
            <Popover placement="bottom right">
              <Dialog className="border focus:outline-none rounded-lg bg-torus-bg text-torus-text border-torus-text-opacity-15">
                <FilterItems
                  items={selectedTab === "apis" ? apiTabs : ufTabs}
                  selectedKeys={
                    selectedTab === "apis" ? selectedFabric : selectedUFFabric
                  }
                  setSelectedKeys={
                    selectedTab === "apis"
                      ? setSelectedFabric
                      : setSelectedUFFabric
                  }
                  title={selectedTab === "apis" ? "API list" : "web list"}
                  classNames={{
                    container:
                      "flex flex-col gap-[0.58vh] p-[0.58vw] py-[1.24vh] w-[10vw]",
                    listbox: "flex flex-col gap-[0.90vh]",
                  }}
                  isSearchNeeded={false}
                />
              </Dialog>
            </Popover>
          </DialogTrigger>
        </div>
      ) : (
        <div className="flex gap-[.5vw] w-[92%] items-center rounded-md border px-[1vw] py-[1vh] ml-[.7vw] mt-[1.5vh] bg-torus-bg-card border-torus-text-opacity-15">
          <span>
            <SearchIcon
              fill={"var(--torus-text)"}
              height="0.83vw"
              width="0.83vw"
            />
          </span>
          <Input
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search Artifacts"
            onFocus={(e) =>
              (e.target.style.borderColor = "var(--torus-accent-color)")
            }
            onBlur={(e) =>
              (e.target.style.borderColor = "var(--torus-text-opacity-15")
            }
            className={`w-full outline-none bg-torus-bg-card text-torus-text`}
            style={{ fontSize: `${fontSize * 0.72}vw` }}
          />
        </div>
      )}

      <div
        style={{
          fontSize: `${fontSize * 0.83}vw`,
        }}
        className={cn(
          `flex flex-col gap-[0.62vh] h-[90%] overflow-y-auto overflow-x-hidden leading-[2.22vh] text-torus-text`,
          {
            "items-center justify-center":
              isArifactVersionsLoading || !filteredKeys.length,
          },
        )}
      >
        {isArifactVersionsLoading ? (
          <div className="w-[1.25vw] h-[1.25vw] border-4 border-torus-accent-color/50 border-t-torus-accent-color rounded-full animate-spin"></div>
        ) : filteredKeys.length > 0 ? (
          filteredKeys.map((key, index: number) => (
            <div
              draggable
              onDragStart={(e) => {
                handleDragKey(e as any, key.key);
              }}
              className={`w-[90%] cursor-grab mx-auto flex gap-[.5vw] justify-start items-center py-3 px-2 border leading-[2.22vh] rounded-md bg-torus-bg text-torus-text border-torus-border`}
              style={{ fontSize: `${fontSize * 0.83}vw` }}
              key={index}
              title={key.label.length > 35 ? key.label : ""}
            >
              {fabIcons.map(
                ({ Icon, id }, index) =>
                  id === key.key.split(":")[5] && (
                    <Icon
                      className="h-[1vw] w-[1vw]"
                      strokeColor={"var(--torus-text)"}
                      key={index}
                    />
                  ),
              )}
              <div
                className="max-w-60 text-ellipsis truncate overflow-hidden whitespace-nowrap text-torus-text"
                style={{ fontSize: `${fontSize * 0.83}vw` }}
                title={key.label}
              >
                {key.label
                  .replace(/\b(?:undefined|null|v\d+)\b/gi, "")
                  .replace(/\s+/g, " ")
                  .trim()}
              </div>
              <div className="ml-auto">{key.label.split(" ").pop()}</div>
            </div>
          ))
        ) : (
          !modelKeys.length && "No Data Available"
        )}
      </div>
    </div>
  );
}

export default ArtifactKeyList;
