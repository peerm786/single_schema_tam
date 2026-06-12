import { create } from "zustand";

interface LogsState {
  users: Set<string>;
  setUsers: (val: Set<string>) => void;
  fabrics: Set<string>;
  setFabrics: (val: Set<string>) => void;
  range: { start: string | null; end: string | null };
  setRange: (val: { start: string | null; end: string | null }) => void;
  refetch: boolean;
  setRefetch: (val: boolean) => void;
  logsSortOrder: string;
  setLogsSortOrder: (val: string) => void;
  logsTabList: "exception" | "log" | "common" | string;
  setLogsTabList: (val: string) => void;
  isSTE: boolean;
  setIsSTE: (val: boolean) => void;
}

export const useLogsStore = create<LogsState>((set) => ({
  users: new Set([]),
  setUsers: (val) => set({ users: val }),
  fabrics: new Set([]),
  setFabrics: (val) => set({ fabrics: val }),
  range: { start: null, end: null },
  setRange: (val) => set({ range: val }),
  refetch: false,
  setRefetch: (val) => set({ refetch: val }),
  logsSortOrder: "Newest",
  setLogsSortOrder: (val) => set({ logsSortOrder: val }),
  logsTabList: "log",
  setLogsTabList: (val) => set({ logsTabList: val }),
  isSTE: false,
  setIsSTE: (val) => set({ isSTE: val }),
}));
