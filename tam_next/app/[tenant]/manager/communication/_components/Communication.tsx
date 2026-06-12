"use client";
import React, { useContext, useEffect, useState } from "react";
import { PlusIcon } from "@/app/[tenant]/constants/SVGApplications";
import TorusButton from "@/components/button";
import TorusDropDown from "@/components/dropdown";
import { Input, SearchField } from "react-aria-components";
import { IoIosArrowDown } from "react-icons/io";
import { IoSearchOutline } from "react-icons/io5";
import { useManager } from "../../managerContext";
import CommunicationDataTable from "./CommDataTable";
import CreateCommunication from "./CreateCommunication";
import { useFetchCommunicationInfo } from "@/lib/query/communication.query";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";
import { getCookie } from "@/lib/utils/cookiemgmt";

export interface CommunicationScreenContextType {
  tabEmails: { to: string[]; cc: string[]; bcc: string[]; sender: string[] };
  setTabEmails: React.Dispatch<React.SetStateAction<any>>;
  messageContent: any;
  setMessageContent: any;
  form: any;
  setForm: any;
  maintab: string | number;
  setMainTab: React.Dispatch<React.SetStateAction<string | number>>;
  messageTypeTab: string | number;
  setMessageTypeTab: React.Dispatch<React.SetStateAction<string | number>>;
  menuState: { row: any | null; x: number; y: number };
  setMenuState: React.Dispatch<React.SetStateAction<any>>;
  isModalOpen: boolean;
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  editData: any | null;
  setEditData: React.Dispatch<React.SetStateAction<any | null>>;
  queueConfig: { KAFKA_SERVER: string; QUEUE_NAME: string };
  setQueueConfig: React.Dispatch<
    React.SetStateAction<{ KAFKA_SERVER: string; QUEUE_NAME: string }>
  >;
  currentPage: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  totalPages: number;
  setTotalPages: React.Dispatch<React.SetStateAction<number>>;
}

export const CommunicationScreenContext =
  React.createContext<CommunicationScreenContextType | null>(null);

export const useDebounce = (value: string, delay: number = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
};
const  token  = getCookie('token');
export default function Communication() {
  const { setSelectedType, selectedType, newTemplate, setNewTemplate } =
    useManager();
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore()
  const app = selectedAppCode ?? "";
  const isAppSelected = !!app;
  const [searchTerm, setSearchTerm] = useState("");
  const searchQuery = useDebounce(searchTerm, 500);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { data: commTableData } = useFetchCommunicationInfo({
  token: token!,
  tableName: "tam_communication_template",
  searchQuery,
  type: selectedType?.[0] as string, // ✅ fix type issue
  page: currentPage,
  limit: 12,
  appCode: selectedAppCode || undefined,
  product: selectedProductCode || undefined,
});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editData, setEditData] = useState<any | null>(null);
  const [tabEmails, setTabEmails] = useState<{
    to: string[];
    cc: string[];
    bcc: string[];
    sender: string[];
  }>({
    to: [],
    cc: [],
    bcc: [],
    sender: [],
  });
  const [form, setForm] = useState<Record<string, string>>({
    Code: "",
    Type: "",
    Description: "",
    subject: "",
  });
  const [menuState, setMenuState] = useState<{
    row: any | null;
    x: number;
    y: number;
  }>({
    row: null,
    x: 0,
    y: 0,
  });
  const [messageContent, setMessageContent] = useState("");
  const [maintab, setMainTab] = useState<string | number>("message");
  const [messageTypeTab, setMessageTypeTab] = useState<string | number>("to");
  const [queueConfig, setQueueConfig] = useState<{
    KAFKA_SERVER: string;
    QUEUE_NAME: string;
  }>({
    KAFKA_SERVER: "",
    QUEUE_NAME: "",
  });

  useEffect(() => {
    if (commTableData) {
      setTotalPages(commTableData?.totalPages ?? 1);
      setCurrentPage(commTableData?.page ?? 1);
    }
  }, [commTableData]);

  const typesList = [
    { key: "sms", label: "SMS" },
    { key: "mail", label: "Email" },
    { key: "queue", label: "Queue" },
  ];

  return (
    <CommunicationScreenContext.Provider
      value={{
        form,
        setForm,
        maintab,
        setMainTab,
        messageTypeTab,
        setMessageTypeTab,
        messageContent,
        setMessageContent,
        tabEmails,
        setTabEmails,
        menuState,
        setMenuState,
        isModalOpen,
        setIsModalOpen,
        editData,
        setEditData,
        queueConfig,
        setQueueConfig,
        currentPage,
        setCurrentPage,
        totalPages,
        setTotalPages,
      }}
    >
      {!newTemplate ? (
        <div className="h-full flex flex-col">
          <div className="flex justify-between items-center px-3 py-2.5 border-b border-torus-border-line">
            <div className="flex flex-col gap-1 flex-1 min-w-0">
              <h1 className="text-[1vw] text-torus-text font-bold truncate">
                Communication
              </h1>
            </div>
            <div className="flex items-stretch gap-[0.5vw] w-[40vw]">
              <div className="flex-1">
                <SearchField className="flex items-center gap-2 w-full h-full bg-torus-bg-card border border-torus-border-line rounded-md px-3 py-[0.25vw]">
                  <IoSearchOutline className="text-torus-text-opacity-50 shrink-0 size-[0.9vw]" />
                  <Input
                    placeholder="Search"
                    className="bg-transparent outline-none w-full text-torus-text text-torus-md placeholder:text-torus-text-opacity-50"
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </SearchField>
              </div>
              <div className="w-[8vw]">
                <TorusDropDown
                  items={typesList}
                  selected={selectedType}
                  setSelected={(keys) => setSelectedType(keys)}
                  selectionMode="single"
                  fontStyle="w-full text-torus-md flex justify-between px-1.5 py-1.5 gap-1 items-center whitespace-nowrap font-medium text-torus-text"
                  title={
                    <span className="w-full flex justify-between items-center gap-[0.5vw]">
                      {typesList.find((item) => item.key === selectedType?.[0])
                        ?.label || "Type"}
                      <IoIosArrowDown
                        size={18}
                        className="text-torus-text-opacity-50"
                      />
                    </span>
                  }
                  classNames={{
                    buttonClassName: `w-full h-full flex items-center bg-torus-bg-card border border-torus-border-line rounded-md px-1.5`,
                    popoverClassName: "mt-1 w-[10.5vw]",
                  }}
                />
              </div>
              <TorusButton
                isDisabled={!isAppSelected}
                startContent={
                  <PlusIcon fill="var(--torus-accent-text-color)" />
                }
                fontStyle="text-torus-accent-text-color text-torus-md"
                // buttonClassName="max-w-[10vw] w-[8vw] h-full px-3 bg-torus-accent-color border border-torus-border-line"
                buttonClassName={`max-w-[10vw] w-[9vw] h-full px-3 bg-torus-accent-color border border-torus-border-line
                ${!isAppSelected ? "opacity-50 cursor-not-allowed" : ""}
              `}
                Children={
                  <span className="flex items-center text-torus-accent-text-color">
                    New
                  </span>
                }
                onPress={() => {
                  setEditData(null);
                  setForm({ Code: "", Type: "", Description: "", subject: "" });
                  setTabEmails({ to: [], cc: [], bcc: [], sender: [] });
                  setMessageContent("");
                  setMainTab("message");
                  setMessageTypeTab("to");
                  setQueueConfig({ KAFKA_SERVER: "", QUEUE_NAME: "" });
                  setNewTemplate(true);
                }}
              />
            </div>
          </div>
          <div className="flex-1 flex flex-col gap-2 px-3 py-2.5 overflow-hidden">
            <CommunicationDataTable commTableData={commTableData?.data} />
          </div>
        </div>
      ) : (
        <CreateCommunication />
      )}
    </CommunicationScreenContext.Provider>
  );
}

export function useCommunication() {
  const context = useContext(CommunicationScreenContext);
  if (!context) {
    throw new Error(
      "useCommunication must be used within a CommunicationScreenContextProvider",
    );
  }
  return context;
}
