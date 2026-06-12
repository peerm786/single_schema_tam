import { useAppSelectorStore } from "@/lib/store/appSelector";
import React, { useMemo, useState } from "react";
import { IoSearch } from "react-icons/io5";
import { RxCross2 } from "react-icons/rx";

type AppItem = { name: string; code: string };
type AgItem = { code: string; name: string; APPS: AppItem[] };

const ApplicationSelector = ({
  setOpen,
  agData,
}: {
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  agData: AgItem[];
}) => {
  const {
    selectedCategory,
    setSelectedCategory,
    selectedApp,
    setSelectedApp,
  } = useAppSelectorStore();

  const [localAppGrp, setLocalAppGrp] = useState(selectedCategory ?? null);
  const [search, setSearch] = useState("");
  const [localApp, setLocalApp] = useState(selectedApp ?? null);
  const AG = agData;

  const appList = useMemo(() => {
    const foundAg = AG.find((ag) => ag.code === localAppGrp);
    return foundAg ? foundAg.APPS ?? [] : [];
  }, [localAppGrp, AG]);

  const handleAppSelection = () => {
    setSelectedCategory(localAppGrp!);
    setSelectedApp(localApp);
    setOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">

      <div className="w-[65vw] h-[81vh] flex flex-col rounded-xl overflow-hidden bg-torus-bg border border-torus-border-line shadow-2xl">

        {/* HEADER */}
        <div className="px-[1.25vw] py-[0.95vw] border-b border-torus-border-line flex justify-between items-center shrink-0 bg-torus-bg">
          <div className="flex flex-col gap-0.5">
            <span className="text-[0.9vw] font-semibold text-torus-text">
              App Selector
            </span>
          </div>

          <button
            onClick={() => setOpen(false)}
            className="flex items-center justify-center size-[1.8vw] rounded-full border border-torus-border-line text-[0.85vw] leading-none text-torus-text-opacity-50 hover:border hover:border-torus-border-line transition-all duration-150"
          > 
          <RxCross2 className="size-[0.9vw]" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">

          {/* LEFT PANEL */}
          <div className="w-[20%] shrink-0 border-r border-torus-border-line p-[0.65vw] flex flex-col gap-1 overflow-y-auto scrollbar-hide bg-torus-bg">

            {AG.map((item: AgItem) => {
              const isActive = localAppGrp === item.code;
              return (
                <div
                  key={item.code}
                  onClick={() => {
                    setLocalAppGrp(item.code);
                    setSearch("");
                    setLocalApp(null);
                  }}
                  className={`flex justify-between items-center cursor-pointer px-[0.65vw] py-[0.55vw] rounded-lg text-[0.75vw] transition-all duration-150 ${
                    isActive
                      ? "bg-torus-bg-card text-torus-text font-semibold border border-torus-border-line"
                      : "text-torus-text-opacity-50 hover:bg-torus-bg-card hover:text-torus-text"
                  }`}
                >
                  <span className="truncate">{item.name}</span>

                  <span
                    className={`text-[0.6vw] px-1.5 py-0.5 rounded-full shrink-0 ml-2 bg-torus-bg text-torus-text-opacity-50 border border-torus-border-line
                    `}
                  >
                    {item.APPS.length}
                  </span>
                </div>
              );
            })}
          </div>

          {/* RIGHT PANEL */}
          <div className="flex-1 p-[0.85vw] flex flex-col gap-3 overflow-hidden bg-torus-bg">

            {/* SEARCH */}
            <div className="flex items-center gap-2 px-[0.65vw] py-[0.55vw] rounded-lg bg-torus-bg-card border border-torus-border-line transition-all duration-200 focus-within:border-torus-accent-color focus-within:ring-1 focus-within:ring-torus-accent-color">
              <IoSearch
                size={14}
                className="text-torus-text-opacity-50 shrink-0"
              />

              <input
                type="text"
                placeholder="Search apps..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-transparent outline-none border-none text-[0.75vw] text-torus-text placeholder:text-torus-text-opacity-50"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="text-[0.7vw] text-torus-text-opacity-50 hover:text-torus-text transition-colors duration-150"
                >
                  ✕
                </button>
              )}
            </div>

            {/* APP LIST */}
            <div className="flex-1 overflow-auto scrollbar-hide">
              {!localAppGrp ? (
                <div className="flex flex-col items-center justify-center h-full gap-[0.6vw] text-center">
                  <p className="text-[0.75vw] text-torus-text-opacity-50">
                    Select an app group to get started
                  </p>
                </div>
              ) : appList.filter((app) =>
                  app.name.toLowerCase().includes(search.toLowerCase())
                ).length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-[0.6vw] text-center">
                  <p className="text-[0.75vw] text-torus-text-opacity-50">
                    No apps found for "<span className="font-semibold">{search}</span>"
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-[0.5vw]">
                  {appList
                    .filter((app) =>
                      app.name.toLowerCase().includes(search.toLowerCase())
                    )
                    .map((app) => {
                      const isSelected = localApp?.code === app.code;

                      return (
                        <div
                          key={app.code}
                          onClick={() => setLocalApp(app)}
                          className={`cursor-pointer rounded-[0.6vw] flex gap-[0.25vw] px-[0.7vw] py-[0.65vw] transition-all duration-200 ease-out border select-none ${
                            isSelected
                              ? "border-torus-accent-color bg-torus-bg-card text-torus-accent-color shadow-sm"
                              : "border-torus-border-line bg-torus-bg-card text-torus-text hover:border-torus-accent-color hover:bg-torus-bg hover:translate-x-[0.08vw]"
                          }`}
                        >
                          
                          <span className="text-torus-md font-semibold truncate ">
                            {app.name}
                          </span>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="px-[1.25vw] py-[0.95vw] border-t border-torus-border-line shrink-0 flex justify-between items-center bg-torus-bg">

          <div className="flex items-center gap-2">
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setOpen(false)}
              className="px-4 py-1.5 rounded-lg text-[0.75vw] font-medium bg-torus-bg border border-torus-border-line text-torus-text hover:bg-torus-bg-card transition-all duration-150 active:scale-95"
            >
              Cancel
            </button>

            <button
              disabled={!localApp}
              onClick={handleAppSelection}
              className={`px-4 py-1.5 rounded-lg text-[0.75vw] font-medium transition-all duration-150 active:scale-95 ${
                localApp
                  ? "bg-torus-accent-color text-torus-accent-text-color hover:opacity-90"
                  : "bg-torus-bg-card text-torus-text-opacity-50 border border-torus-border-line cursor-not-allowed"
              }`}
            >
              Select 
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationSelector;