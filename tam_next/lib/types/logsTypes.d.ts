export interface LogPayload {
  tenant: string;
  user?: string[];
  FromDate?: string;
  ToDate?: string;
  fabric?: string[];
  appgroup?: { code: string; name?: string };
  app?: { code: string; name?: string };
  searchParam?: string;
  page?: number;
  limit?: number;
  sortOrder?: "newest" | "oldest";
  isSTE?:boolean
}

export interface LogItem {
  id: string;
  CK: string;
  FNGK: string;
  FNK: string;
  CATK: string;
  AFGK: string;
  AFK: string;
  AFVK: string;
  DATE: string;
  DateAndTime: string;
  USER: string;
  AFSK: Record<string, any>;
}

export interface LogResponse {
  data: LogItem[];
  page: number;
  limit: number;
  totalPages: number;
  totalDocuments: number;
}
