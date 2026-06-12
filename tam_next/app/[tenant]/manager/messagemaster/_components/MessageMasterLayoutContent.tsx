"use client";

import { useEffect, useState } from "react";
import { Input, SearchField, Tab, TabList, Tabs } from "react-aria-components";
import { IoSearchOutline } from "react-icons/io5";
import { SearchEndIcon } from "@/app/[tenant]/constants/SVGApplications";
import { MessageMasterContext, TopTab } from "../messagesMasterContext";
import { useParams } from "next/navigation";

const TABS: TopTab[] = ["Message Schema Registry", "Message Schema", "Message Schema Data Type", "Product Data Schema"];

function useDebounce(value: string, delay = 500) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function MessageMasterLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const [rawSearch, setRawSearch] = useState("");
  const [topTab, setTopTab] = useState<TopTab>("Message Schema Registry");
  const search = useDebounce(rawSearch);
  const pathName = useParams()
  
  return (
    <MessageMasterContext.Provider
      value={{ search, rawSearch, setRawSearch, topTab, setTopTab }}
    >
      <div className="h-full flex flex-col" style={{ backgroundColor: "var(--torus-bg)" }}>
        {/* Shared Layout Header */}
        <div
          className="flex items-center justify-between px-3 py-2.5 border-b gap-[0.85vw] shrink-0"
          style={{ borderColor: "var(--torus-border-line)" }}
        >
          <h1 className="text-[1vw] text-torus-text font-bold whitespace-nowrap">
            Message Master
          </h1>

          <div className="flex items-center gap-[0.85vw]">
            <SearchField
              className="flex items-center gap-2 border rounded-md cursor-pointer"
              style={{
                backgroundColor: "var(--torus-bg-card)",
                borderColor: "var(--torus-border-line)",
                padding: "0.62vw 1rem",
                width: "20vw",
              }}
              value={rawSearch}
              onChange={setRawSearch}
            >
              <IoSearchOutline
                className="shrink-0"
                style={{ color: "var(--torus-text-opacity-50)", fontSize: "0.9vw" }}
              />
              <Input
                placeholder="Search"
                className="bg-transparent outline-none w-full"
                style={{ color: "var(--torus-text)", fontSize: "0.75vw" }}
              />
              <SearchEndIcon
                width="0.95vw"
                height="0.95vw"
                fill="var(--torus-text-opacity-50)"
              />
            </SearchField>

            <Tabs
              selectedKey={topTab}
              onSelectionChange={(key) => setTopTab(key as TopTab)}
            >
              <TabList
                className="flex p-[0.1vw] gap-[0.58vw] items-center border text-nowrap rounded-md"
                style={{
                  backgroundColor: "var(--torus-bg-card)",
                  borderColor: "var(--torus-border)",
                  color: "var(--torus-text)",
                }}
              >
                {TABS.map((tab) => (
                  <Tab
                    id={tab}
                    key={tab}
                    // isDisabled={Object.entries(pathName).length ? true : false}
                    className="outline-none cursor-pointer rounded-md font-semibold transition-colors disabled:cursor-default"
                    style={{
                      padding: "0.35vw 0.75vw",
                      fontSize: "0.75vw",
                      backgroundColor:
                        tab === topTab ? "var(--torus-bg)" : "transparent",
                      color:
                        tab === topTab
                          ? "var(--torus-text)"
                          : "var(--torus-text-opacity-50)",
                      border:
                        tab === topTab
                          ? "1px solid var(--torus-border)"
                          : "1px solid transparent",
                    }}
                  >
                    {tab}
                  </Tab>
                ))}
              </TabList>
            </Tabs>
          </div>
        </div>

        {/* Page Content */}
        <div className="flex-1 overflow-hidden">
          {children}
        </div>
      </div>
    </MessageMasterContext.Provider>
  );
}
