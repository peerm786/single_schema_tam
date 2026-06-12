/* eslint-disable */
import { cn } from "@/lib/utils/utility";
import React from "react";
import { Tabs, TabList, Tab, TabPanel, type Key } from "react-aria-components";

interface TorusTabItem {
  id: Key;
  label: React.ReactNode;
  isDisabled?: boolean;
}

interface TorusTabPanelItem {
  id: Key;
  content: React.ReactNode;
}

interface TorusTabProps {
  tabs: TorusTabItem[];
  panels?: TorusTabPanelItem[];
  selectedKey?: Key;
  defaultSelectedKey?: Key;
  onSelectionChange?: (key: Key) => void;
}

export default function TorusTab({
  tabs,
  panels = [],
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
}: TorusTabProps) {
  return (
    <Tabs
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey}
      onSelectionChange={onSelectionChange}
      className=""
    >
      <TabList
        aria-label="Application Tabs"
        className="flex gap-1 bg-torus-bg-card border border-torus-border-line p-1 rounded-xl w-fit"
      >
        {tabs.map((tab) => (
          <Tab
            key={tab.id}
            id={tab.id}
            isDisabled={tab.isDisabled}
            className={({ isSelected }) =>
              cn(
                "px-2 py-2 max-w-[150px] min-w-[100px] whitespace-nowrap text-[0.65vw] text-center font-medium rounded-lg transition-all",
                "outline-none cursor-pointer",
                isSelected
                  ? "bg-torus-bg shadow text-torus-text"
                  : "text-torus-text-opacity-50 hover:bg-torus-bg"
              )
            }
          >
           <> {tab.label}  </> 
          </Tab>
        ))}
      </TabList>

      {panels.map((panel) => (
        <TabPanel key={panel.id} id={panel.id} className="mt-4">
          <> {panel.content} </> 
        </TabPanel>
      ))}
    </Tabs>
  );
}