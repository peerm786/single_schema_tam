"use client";

import { createContext, useContext } from "react";

export type TopTab = "Message Schema Registry" | "Message Schema" | "Message Schema Data Type" | "Product Data Schema";

interface MessageMasterContextType {
  search: string;
  rawSearch: string;
  setRawSearch: (v: string) => void;
  topTab: TopTab;
  setTopTab: (t: TopTab) => void;
}

export const MessageMasterContext = createContext<MessageMasterContextType>({
  search: "",
  rawSearch: "",
  setRawSearch: () => {},
  topTab: "Message Schema",
  setTopTab: () => {},
});

export const useMessageSetup = () => useContext(MessageMasterContext);
