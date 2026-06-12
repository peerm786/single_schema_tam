import { useState } from "react";
import { Button, Input, Tab, TabList, TabPanel, Tabs } from "react-aria-components";
import { FaClipboardCheck } from "react-icons/fa";
import JsonView from "react18-json-view";
import "react18-json-view/src/style.css";

import { ArrowBackward, Clipboard, DownArrow, SearchIcon, TorusModelClose } from "@/app/[tenant]/constants/SVGApplications";
import Loader from "@/components/torusLoader/LoaderComponent";
import { useAppearanceStore } from "@/lib/store/appearance";
import { AxiosService } from "@/lib/utils/axiosService";
import { getCookie } from "@/lib/utils/cookiemgmt";
import { cn, getTextColorForBackground } from "@/lib/utils/utility";
import { useTenant } from "@/app/[tenant]/TenantProvider";

interface ViewPageProps {
  nodeData: any;
  onClose: () => void;
}

const RenderNodesInfo = ({
  nodes,
  selectedNode,
  handleNodeClick,
  handleCopyToClipboard,
  copied,
  searchTerm,
}: {
  nodes: any[];
  selectedNode: any;
  handleNodeClick: (node: any) => void;
  handleCopyToClipboard: (uid: string) => Promise<void>;
  copied: string | null;
  searchTerm: string;
}) => {
  const [subFlowNodes, setSubFlowNodes] = useState<any[]>([]);
  const [isExpanded, setIsExpanded] = useState<string | null>(null);
  const [isLoading, setLoading] = useState(false);
  const { fontSize, accentColor, theme } = useAppearanceStore();
  const tenant = useTenant();

  const handleSubFlowNodes = async (node: any) => {
    if (isExpanded === node.subFlowInfo?.subFlowUpId) {
      setIsExpanded(null);
      setSubFlowNodes([]);
      return;
    }
    if (node.subFlowInfo) {
      setLoading(true);
      const { subFlowKey, subFlowUpId } = node.subFlowInfo;
      setIsExpanded(subFlowUpId);
      const response = await AxiosService.post(
        `/${tenant}/subFlowLog`,
        { key: subFlowKey, upId: subFlowUpId },
        { headers: { Authorization: `Bearer ${getCookie("tp_tk")}` } }
      );
      if (response.status == 201 && Array.isArray(response.data)) {
        setIsExpanded(subFlowUpId);
        setSubFlowNodes(
          response.data.map((item: any) => ({
            name: item?.processInfo?.nodeName,
            request: item?.processInfo?.request,
            response: item?.processInfo?.response,
            exception: item?.errorDetails,
            status: item?.processInfo?.status,
            time: item?.DateAndTime,
            subFlowInfo: item?.processInfo?.subFlowInfo,
          }))
        );
      }
    } else {
      setSubFlowNodes([]);
      setIsExpanded(null);
    }
    setLoading(false);
    handleNodeClick(node);
  };

  return (
    <div className="scrollbar-hide flex h-full flex-col overflow-auto">
      {nodes
        ?.filter((item: any) =>
          item.name?.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .map((item: Record<string, any>, index: number) => {
          const isSelected = JSON.stringify(selectedNode) === JSON.stringify(item);
          const isNodeExpanded = isExpanded === item?.subFlowInfo?.subFlowUpId;

          return (
            <div
              key={index}
              className="animate-[fadeIn_0.2s_ease-in-out]"
              style={{ animationDelay: `${index * 30}ms` }}
            >
              <div
                className={cn(
                  "flex cursor-pointer items-center justify-between rounded-md p-[0.58vw]",
                  "transition-all duration-200 ease-in-out",
                  "hover:bg-torus-bg-card",
                  isSelected && "bg-torus-bg-card "
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSubFlowNodes(item);
                }}
              >
                <div className="flex flex-col items-start gap-[0.3vw] rounded-md">
                  <div className="flex w-[12vw] justify-between items-center">
                    <span
                      style={{
                        fontSize: `${fontSize * 0.8}vw`,
                        color: isSelected ? accentColor : "var(--torus-text)",
                      }}
                      className="leading-[0.85vw] text-torus-md font-medium transition-colors duration-200"
                    >
                      {item.name}
                    </span>

                    {item.subFlowInfo && (
                      <div
                        className={cn(
                          "transform-gpu transition-transform duration-300 ease-in-out",
                          isNodeExpanded ? "rotate-180" : "rotate-0"
                        )}
                      >
                        <DownArrow fill={theme["text"]} />
                      </div>
                    )}
                  </div>

                  {item.subFlowInfo && (
                    <div
                      className={cn(
                        "flex w-fit items-center gap-1 rounded-full px-2 py-1 font-medium",
                        "bg-torus-bg-card text-torus-text-opacity-50",
                        "border border-torus-border-line",
                        "transition-all duration-200"
                      )}
                      style={{ fontSize: `${fontSize * 0.625}vw` }}
                    >
                      UID: {item?.subFlowInfo?.subFlowUpId}
                      <Button
                        className="border-none outline-none transition-transform duration-150 active:scale-90"
                        onPress={() => handleCopyToClipboard(item?.subFlowInfo?.subFlowUpId)}
                      >
                        {copied === item?.subFlowInfo?.subFlowUpId ? (
                          <FaClipboardCheck className="text-green-500 transition-all duration-200" />
                        ) : (
                          <Clipboard width="0.83vw" height="0.83vw" fill={theme["text"]} />
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              <div
                className={cn(
                  "overflow-hidden transition-all duration-300 ease-in-out",
                  isNodeExpanded ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
                )}
              >
                {isLoading ? (
                  <Loader className="flex w-full justify-center py-2" accentColor={accentColor} />
                ) : subFlowNodes.length === 0 ? (
                  <div
                    style={{ fontSize: `${fontSize * 0.8}vw` }}
                    className="flex w-full justify-center py-2 border-b text-torus-text border-torus-border-line"
                  >
                    No data found
                  </div>
                ) : (
                  <div className="border-b pl-[0.2vw] border-torus-border-line">
                    <RenderNodesInfo
                      nodes={subFlowNodes}
                      selectedNode={selectedNode}
                      handleNodeClick={handleNodeClick}
                      handleCopyToClipboard={handleCopyToClipboard}
                      copied={copied}
                      searchTerm={searchTerm}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
    </div>
  );
};


const ViewPage: React.FC<ViewPageProps> = ({ nodeData, onClose }) => {
  const [copied, setCopied] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("request");
  const [selectedNode, setSelectedNode] = useState<any>(nodeData?.node?.[0]);
  const { AFK: artifact, AFVK: version, UPID: processId, status, time } = nodeData ?? {};
  const { accentColor, fontSize, theme } = useAppearanceStore();
  const [searchTerm, setSearchTerm] = useState<string>("");

  const handleNodeClick = (node: any) => {
    if (JSON.stringify(node) !== JSON.stringify(selectedNode)) {
      setSelectedNode(node);
    }
  };

  const determineStatusStyle = (status: string) => {
    switch (status?.toLowerCase()) {
      case "success":
        return {
          color: "#22c55e",
          backgroundColor: "#d1fae5",
          border: "2px solid #bbf7d0",
        };
      case "failed":
        return {
          color: "#ef4444",
          backgroundColor: "#fee2e2",
          border: "2px solid #fecaca",
        };
      default:
        return { color: "var(--torus-text-opacity-50)" };
    }
  };

  const handleCopyToClipboard = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id ?? "");
      setCopied(id);
      setTimeout(() => setCopied(null), 1000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const formatDate = (inputDateStr: string) => {
    const d = new Date(inputDateStr);
    return `${d.toLocaleString("default", { month: "long" })} ${d.getDate()}, ${d.getFullYear()} ${d.getHours()}:${d.getMinutes()}:${d.getSeconds()}:${d.getMilliseconds()}`;
  };

  const handleGetFinishingTime = (nodeTime: string) => {
    if (Array.isArray(time) && time.every((item) => typeof item === "string")) {
      const currentIndex = time.findIndex((item) => item === nodeTime);
      if (currentIndex !== -1 && time[currentIndex + 1]) {
        const diff =
          new Date(time[currentIndex + 1]).getMilliseconds() -
          new Date(nodeTime).getMilliseconds();
        return {
          endTime: formatDate(time[currentIndex + 1]),
          processingTime: `${Math.abs(diff)}ms`,
        };
      }
      return status?.toLowerCase() === "success"
        ? {
          endTime: formatDate(time[time.length - 1]),
          processingTime: "Process completed successfully",
        }
        : {
          endTime: "Process not finished",
          processingTime: "Process not finished",
        };
    }
    throw new Error("Invalid data: 'time' must be an array of strings.");
  };

  const tabs = ["request", "response", "exception"];

  return (
    <div
      className={cn(
        "w-full h-full  py-[1vh] overflow-x-hidden",
        "animate-[slideUp_0.25s_ease-out]"
      )}
    >
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateX(-6px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes tabSlide {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="flex w-full gap-[0.5vw] h-full overflow-hidden">

        <div
          className={cn(
            "flex flex-col h-full w-[15%]",
            "bg-torus-bg  text-torus-text",
            "border border-torus-border-line rounded-md",
            "shadow-sm transition-all duration-300"
          )}
        >
          {/* Sidebar Header */}
          <div className="flex flex-col border-b border-torus-border-line">
            <div className="flex justify-between items-center px-[0.65vw] py-[0.45vw] gap-[0.3vw]">
              <button
                onClick={onClose}
                className={cn(
                  "flex size-6 items-center justify-center rounded-full",
                  "text-torus-text-opacity-50",
                  "hover:bg-torus-bg-card hover:ring-1 hover:ring-torus-border-line",
                  "transition-all duration-200 active:scale-90"
                )}
              >
                <ArrowBackward width="0.85vw" height="0.85vw" fill="var(--torus-text-opacity-50)" />
              </button>

              <h1

                className="text-torus-md leading-[1.25vw] font-semibold truncate flex-1 text-torus-text"
                title={artifact?.toUpperCase()}
              >
                {artifact?.toUpperCase()}
              </h1>

              <p
                style={{
                  backgroundColor: accentColor,
                  fontSize: `${fontSize * 0.52}vw`,
                  color: getTextColorForBackground(accentColor),
                }}
                className="leading-[1.25vw] rounded-full px-[0.87vw] py-[0.1vw] shrink-0"
              >
                {version}
              </p>
            </div>


            <div className="px-[0.45vw] mb-[0.6vw]">
              <div
                className={cn(
                  "flex items-center justify-between",
                  "w-full",
                  "px-[0.8vw] py-[0.35vw]",
                  "rounded-full",
                  "border border-torus-border-line",
                  "bg-torus-bg-card",
                  "transition-all duration-200"
                )}
              >
                <button
                  onClick={() => handleCopyToClipboard(processId as string)}
                  className={cn(
                    "flex items-center gap-[0.5vw]",
                    "text-torus-text",
                    "hover:text-torus-accent",
                    "transition-colors duration-200",
                    "outline-none"
                  )}
                  style={{ fontSize: `${fontSize * 0.62}vw` }}
                >
                  <span className="opacity-60">UID:</span>

                  <span className="font-mono tracking-wide">
                    {processId}
                  </span>

                  <span className="flex items-center justify-center w-[1vw] h-[1vw]">
                    {copied === processId ? (
                      <FaClipboardCheck className="text-green-500 w-full h-full" />
                    ) : (
                      <Clipboard
                        width="0.95vw"
                        height="0.95vw"
                        fill="currentColor"
                      />
                    )}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col h-full overflow-scroll scrollbar-hide px-[0.5vw] rounded-md bg-torus-bg">
            <div className="flex flex-col gap-[0.5vh] w-full justify-center pt-[1vh]">
              <div
                className={cn(
                  "flex items-center gap-[0.2vw] w-full",
                  "border border-torus-border-line rounded-md px-[0.5vw]",
                  "bg-torus-bg transition-all duration-200",
                  "focus-within:border-torus-accent-color focus-within:ring-1 focus-within:ring-torus-border-torus-accent-color"
                )}
              >
                <SearchIcon width="1vw" height="1vw" fill={theme["text"]} />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search"
                  className={cn(
                    "w-full leading-[2.22vh] px-[0.29vw] py-[1vh]",
                    "focus:outline-none border-none",
                    "text-torus-text bg-torus-bg",
                    "placeholder:text-torus-text-opacity-50"
                  )}
                  style={{ fontSize: `${fontSize * 0.72}vw` }}
                />
              </div>

              <RenderNodesInfo
                copied={copied}
                handleCopyToClipboard={handleCopyToClipboard}
                handleNodeClick={handleNodeClick}
                nodes={nodeData?.node as any[]}
                selectedNode={selectedNode}
                searchTerm={searchTerm}
              />
            </div>
          </div>
        </div>

        <div
          className={cn(
            "w-[85%] h-full border border-torus-border-line rounded-md",
            "bg-torus-bg text-torus-text",
            "shadow-sm overflow-hidden"
          )}
        >

          <div className="h-[3vw] border-b border-torus-border-line bg-torus-bg-card" />

          <div className="flex w-full h-[90%] rounded-md text-torus-text bg-torus-bg">


            <div className="flex flex-col p-[0.58vw] gap-[0.87vw] w-[55%] h-full">


              <div
                className={cn(
                  "flex w-full bg-torus-bg-card justify-between",
                  "px-[1.5vw] py-[1vh] rounded-md",
                  "border border-torus-border-line"
                )}
                style={{ fontSize: `${fontSize * 0.7}vw` }}
              >
                <p className="text-torus-text-opacity-50  font-medium">Queue Name</p>
                <p className="pl-[4vw] text-torus-text-opacity-50 font-medium">Processing Time</p>
                <p className="pr-[1vw] text-torus-text-opacity-50 font-medium">Status</p>
              </div>


              <div
                className={cn(
                  "flex w-full bg-torus-bg-card  justify-between",
                  "px-[1.5vw] py-[1.5vh] rounded-md",
                  "text-torus-text  gap-[0.5vw]",
                  "border  border-torus-border-line",
                  "transition-all duration-300 animate-[fadeIn_0.3s_ease-out]"
                )}
              >

                <div className="flex gap-[0.87vw] text-torus-text-opacity-50">
                  <p
                    className="text-torus-text font-semibold w-[6vw] truncate"
                    style={{ fontSize: `${fontSize * 0.8}vw` }}
                    title={selectedNode?.queue ?? undefined}
                  >
                    {selectedNode?.queue ?? "—"}
                  </p>

                  <div className="flex flex-col gap-[1.46vw] mt-[3vh]">
                    <div className="flex flex-col gap-[0.58vw]">
                      <p
                        style={{ fontSize: `${fontSize * 0.62}vw` }}
                        className="text-end font-medium leading-[0.26vw] text-torus-text-opacity-50"
                      >
                        Process started at
                      </p>
                      <p
                        style={{ fontSize: `${fontSize * 0.62}vw` }}
                        className="text-nowrap font-medium leading-[0.26vw] text-torus-text-opacity-50"
                      >
                        {formatDate(selectedNode?.time)}
                      </p>
                    </div>
                    <div className="flex flex-col gap-[0.58vw] py-[1.25vw]">
                      <p
                        style={{ fontSize: `${fontSize * 0.62}vw` }}
                        className="text-end font-medium leading-[0.26vw] text-torus-text-opacity-50"
                      >
                        Finished at
                      </p>
                      <p
                        style={{ fontSize: `${fontSize * 0.62}vw` }}
                        className="text-nowrap font-medium leading-[0.26vw] text-torus-text-opacity-50"
                      >
                        {handleGetFinishingTime(selectedNode?.time).endTime}
                      </p>
                    </div>
                  </div>


                  <div className="flex flex-col items-center relative">
                    <div className="absolute h-full w-px bg-torus-border-line" />
                    <div className="flex flex-col">
                      {[0, 1].map((i) => (
                        <div key={i} className="flex items-center">
                          <div
                            className={cn(
                              "h-[0.58vw] w-[0.58vw] rounded-full z-10",
                              "bg-[var(--torus-accent-color)]",
                              "transition-all duration-300"
                            )}
                          />
                          <div className="h-[4.09vw]" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>


                <div className="w-1/4 flex items-start pt-[3vh]">
                  <p
                    style={{ fontSize: `${fontSize * 0.83}vw` }}
                    className="font-medium whitespace-normal text-torus-sm text-nowrap leading-[1.04vw] text-torus-text-opacity-50"
                  >
                    {handleGetFinishingTime(selectedNode?.time).processingTime}
                  </p>
                </div>


                <div className="flex items-start pt-[3vh]">
                  <p
                    style={{
                      ...determineStatusStyle(selectedNode?.status),
                      fontSize: `${fontSize * 0.72}vw`,
                    }}
                    className="flex font-semibold items-center leading-[1.04vw] px-3 py-1 rounded-full transition-all duration-300"
                  >
                    {selectedNode ? selectedNode.status : status}
                  </p>
                </div>
              </div>
            </div>


            <div className="w-px h-full bg-torus-border-line" />


            <div className="flex text-center px-[1vw] py-[1vh] w-[45%] h-full rounded-md bg-torus-bg">
              <Tabs
                className="w-full rounded-md bg-torus-bg-card"
                selectedKey={activeTab}
                onSelectionChange={(e) => setActiveTab(e as string)}
              >
                <TabList
                  className={cn(
                    "flex w-[96%] ml-[0.5vw] mt-[1vh] gap-[0.58vw] items-center",
                    "border border-torus-border-line rounded-md",
                    "bg-torus-bg-card text-torus-text",
                    "p-[0.2vw]"
                  )}
                >
                  {tabs.map((tabId) => (
                    <Tab
                      key={tabId}
                      id={tabId}
                      style={{ fontSize: `${fontSize * 0.67}vw` }}
                      className={cn(
                        "py-[0.58vw] w-1/3 text-center outline-none leading-[1.04vw] font-medium rounded-md",
                        "transition-all duration-200 cursor-pointer",
                        "hover:bg-torus-bg hover:text-torus-text",
                        activeTab === tabId
                          ? "bg-torus-bg text-torus-text shadow-sm"
                          : "text-torus-text-opacity-50"
                      )}
                    >
                      {tabId.charAt(0).toUpperCase() + tabId.slice(1)}
                    </Tab>
                  ))}
                </TabList>


                <div className="h-[93.5%] overflow-scroll scrollbar-hide pt-[3vh] pl-[0.58vw]">
                  {tabs.map((tabId) => (
                    <TabPanel
                      key={tabId}
                      id={tabId}
                      style={{ fontSize: `${fontSize * 1}vw` }}
                      className="animate-[tabSlide_0.2s_ease-out]"
                    >
                      <JsonView
                        src={
                          selectedNode?.[tabId] ?? {
                            data: `No ${tabId} data available`,
                          }
                        }
                        theme="atom"
                        enableClipboard
                        style={{
                          fontSize: "0.65vw",
                          wordBreak: "break-all",
                          fill: "#1A2024"
                        }}
                       
                      />
                    </TabPanel>
                  ))}
                </div>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewPage;