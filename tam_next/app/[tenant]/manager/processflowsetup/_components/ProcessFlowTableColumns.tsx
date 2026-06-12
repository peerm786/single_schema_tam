import { TableColumn } from "@/components/TorusTable_v2";



type Process = {
  p_id: number;
  category: string;
  code: string;
  description: string;
  type: string;
  mode: string;
  handler_code: string;
  routing_rule: string;
  decision_rule: string;
  override_rule: string;
  failure_process_code: string;
  suspicious_process_code: string;
  error_process_code: string;
  param: any;
  version: string;
};

type Flow = {
  f_id: number;
  type: string;
  code: string;
  description: string;
  version: string;
};

type Step = {
  s_id: number;
  flow_code: string;
  code: string;
  sequence: number;
  description: string;
  source_process_code: string;
  result: string;
  destination_process_code: string;
  is_final_step: boolean;
  version: string;
};

type Handler = {
  h_id: number;
  type: string;
  code: string;
  queue_name: string;
  param: any;
};

type Interface = {
  i_id: number;
  type: string;
  code: string;
  param: any;
};





export const ProcessColumns: TableColumn<Process>[] = [
  // { id: "p_id", label: "ID", isRowHeader: true, width: "10%" },
  { id: "p_id", label: "ID", isRowHeader: true, className: "pl-20", headerClassName: "pl-20" },
  { id: "category", label: "Category", width: "15%" },
  {
    id: "code", label: "Code", width: "12%",
    renderCell: (item) => (
      <span className="text-[0.7vw] text-torus-text truncate max-w-[3.5vw] block" title={item.code}>
        {item.code}
      </span>
    )
  },
  {
    id: "description", label: "Description", width: "25%",
    renderCell: (item) => (
      <span className="text-[0.7vw] text-torus-text truncate max-w-[3.5vw] block" title={item.description}>
        {item.description}
      </span>
    )
  },
  {
    id: "handler_code", label: "Handler Code", width: "15%",
    renderCell: (item) => (
      <span className="text-[0.7vw] text-torus-text truncate max-w-[3.5vw] block" title={item.handler_code}>
        {item.handler_code}
      </span>
    )
  },
  {
    id: "param",
    label: "Parameters",
    width: "20%",
    renderCell: (item) =>
      item.param ? (
        <span className="text-[0.8rem] text-torus-text-opacity-50 truncate block">
          {JSON.stringify(item.param)}
        </span>
      ) : "—",
  },
];



export const FlowColumns: TableColumn<Flow>[] = [
  // { id: "f_id", label: "ID", isRowHeader: true, width: "10%" },
  { id: "f_id", label: "ID", isRowHeader: true, className: "pl-20", headerClassName: "pl-20" },
  { id: "type", label: "Type", width: "15%" },
  { id: "code", label: "Code", width: "20%" },
  { id: "description", label: "Description", width: "40%" },
  { id: "version", label: "Version", width: "15%" },
];



export const StepColumns: TableColumn<Step>[] = [
  { id: "s_id", label: "ID", isRowHeader: true, className: "pl-20", headerClassName: "pl-20" },
  {
    id: "flow_code", label: "Flow Code", width: "15%", renderCell: (row: Step) => {
      const maxLength = 20; // max characters to show
      const truncated = row.flow_code.length > maxLength
        ? row.flow_code.slice(0, maxLength) + "…"
        : row.flow_code;
      return <span title={row.flow_code}>{truncated}</span>;
    },
  },
  {
    id: "code", label: "Code", width: "12%",
    renderCell: (item) => (
      <span className="text-[0.7vw] text-torus-text truncate max-w-[3.5vw] block" title={item.code}>
        {JSON.stringify(item.code)}
      </span>
    )


  },
  {
    id: "description", label: "Description", width: "25%",

    renderCell: (item) => (
      <span className="text-[0.7vw] text-torus-text truncate max-w-[3.5vw] block" title={item.description}>
        {JSON.stringify(item.description)}
      </span>
    )

  },
  {
    id: "destination_process_code",
    label: "Destination",
    width: "20%",
    renderCell: (item) => (
      <span className="text-[0.8rem] text-torus-text-opacity-60 truncate block" title={item.destination_process_code}>
        {item.destination_process_code || "—"}
      </span>
    ),
  },
  {
    id: "is_final_step",
    label: "Final Step",
    width: "10%",
    align: "center",
    renderCell: (item) => (
      <span
        className={`px-2 py-0.5 rounded-full text-[0.75rem] font-medium ${item.is_final_step ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
          }`}
      >
        {item.is_final_step ? "Y" : "N"}
      </span>
    ),
  },
];



export const HandlerColumns: TableColumn<Handler>[] = [
  // { id: "hlr_id", label: "ID", isRowHeader: true, width: "10%" },
  { id: "h_id", label: "ID", isRowHeader: true, className: "pl-20", headerClassName: "pl-20" },
  { id: "type", label: "Type", width: "15%" },
  { id: "code", label: "Code", width: "20%" },
  { id: "queue_name", label: "Queue Name", width: "30%" },
  {
    id: "param",
    label: "Param",
    width: "25%",
    renderCell: (item) =>
      item.param ? (
        <span className="text-[0.7vw] text-torus-text-opacity-50 truncate max-w-[3.5vw] block">
          {JSON.stringify(item.param)}
        </span>
      ) : "—",
  },
];



export const InterfaceColumns: TableColumn<Interface>[] = [
  // { id: "i_id", label: "ID", isRowHeader: true, width: "20%"},
  { id: "i_id", label: "ID", isRowHeader: true, className: "pl-20", headerClassName: "pl-20" },
  { id: "type", label: "Type", width: "20%" },
  { id: "code", label: "Code", width: "30%" },
  {
    id: "param",
    label: "Param",
    width: "40%",
    renderCell: (item) =>
      item.param ? (
        <span className="text-[0.7vw] text-torus-text-opacity-50 truncate max-w-[200px] block">
          {JSON.stringify(item.param)}
        </span>
      ) : "—",
  },
];


export type TabKey = "Interface" | "Handler" | "Process" | "Flow" | "Step" | "PFS Check";

export const ColumnsForTab: Record<TabKey, TableColumn<any>[]> = {
  Interface: InterfaceColumns,
  Handler: HandlerColumns,
  Process: ProcessColumns,
  Flow: FlowColumns,
  Step: StepColumns,
  "PFS Check": [],
};