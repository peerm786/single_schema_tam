// "use client";
// import React from "react";
// import {
//   Table,
//   TableHeader,
//   TableBody,
//   Column,
//   Row,
//   Cell,
//   Checkbox,
//   Collection,
// } from "react-aria-components";
// import type { SortDescriptor, Selection } from "react-aria-components";

// // ─── Types ────────────────────────────────────────────────────────────────────

// export interface TableColumn<T> {
//   id: string;
//   label: string;
//   width?: number | string;
//   minWidth?: number | string;
//   isRowHeader?: boolean;
//   allowsSorting?: boolean;
//   align?: "start" | "center" | "end";
//   renderCell?: (item: T, index: number) => React.ReactNode;
//   renderHeader?: () => React.ReactNode;
//   className?: string;
//   headerClassName?: string;
// }

// export interface TableRowAction<T> {
//   label: string;
//   icon?: React.ReactNode;
//   onClick: (item: T) => void;
//   isDestructive?: boolean;
//   isDisabled?: (item: T) => boolean;
//   isHidden?: (item: T) => boolean;
// }

// export interface TorusTableProps<T extends { id: string }> {
//   // Core
//   data: T[];
//   columns: TableColumn<T>[];

//   // Selection
//   selectionMode?: "none" | "single" | "multiple";
//   selectedKeys?: Selection;
//   defaultSelectedKeys?: Selection;
//   onSelectionChange?: (keys: Selection) => void;

//   // Sorting
//   sortDescriptor?: SortDescriptor;
//   onSortChange?: (descriptor: SortDescriptor) => void;

//   // Row behavior
//   onRowAction?: (key: string) => void;
//   isRowDisabled?: (item: T) => boolean;
//   rowClassName?: string | ((item: T, index: number) => string);

//   // Row actions column
//   rowActions?: TableRowAction<T>[];

//   // States
//   isLoading?: boolean;
//   loadingRenderer?: () => React.ReactNode;
//   emptyRenderer?: () => React.ReactNode;
//   emptyMessage?: string;

//   // Styling
//   className?: string;
//   tableClassName?: string;
//   headerClassName?: string;
//   cellClassName?: string;
//   stickyHeader?: boolean;
//   striped?: boolean;
//   dense?: boolean;

//   // Accessibility
//   ariaLabel?: string;
//   caption?: string;
// }

// // ─── Reusable Checkbox Box UI ─────────────────────────────────────────────────

// const CheckboxBox = ({
//   isSelected,
//   isIndeterminate,
// }: {
//   isSelected: boolean;
//   isIndeterminate?: boolean;
// }) => (
//   <div
//     className={`
//       size-3.5 rounded-[3px] border transition-colors flex items-center justify-center shrink-0
//       ${
//         isIndeterminate || isSelected
//           ? "bg-torus-accent-color border-torus-accent-color"
//           : "border-torus-border-line bg-torus-bg"
//       }
//     `}
//   >
//     {isIndeterminate ? (
//       <span className="text-white text-[10px] leading-none font-bold">−</span>
//     ) : isSelected ? (
//       <span className="text-white text-[10px] leading-none font-bold">✓</span>
//     ) : null}
//   </div>
// );

// // ─── Main Table Component ──────────────────────────────────────────────────────

// function TorusTable<T extends { id: string }>({
//   data,
//   columns,
//   selectionMode = "none",
//   selectedKeys,
//   defaultSelectedKeys,
//   onSelectionChange,
//   sortDescriptor,
//   onSortChange,
//   onRowAction,
//   isRowDisabled,
//   rowClassName,
//   rowActions,
//   isLoading = false,
//   loadingRenderer,
//   emptyRenderer,
//   emptyMessage = "No data available",
//   className = "",
//   tableClassName = "",
//   headerClassName = "",
//   cellClassName = "",
//   stickyHeader = false,
//   striped = false,
//   dense = false,
//   ariaLabel = "Table",
// }: TorusTableProps<T>) {
//   // ── Append actions column if provided ──
//   const allColumns: TableColumn<T>[] = rowActions?.length
//     ? [
//         ...columns,
//         {
//           id: "__actions__",
//           label: "Actions",
//           align: "center" as const,
//           renderCell: (item: T) => (
//             <div className="flex items-center justify-center gap-1">
//               {rowActions
//                 .filter((a) => !a.isHidden?.(item))
//                 .map((action, i) => (
//                   <button
//                     key={i}
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       if (!action.isDisabled?.(item)) action.onClick(item);
//                     }}
//                     disabled={action.isDisabled?.(item)}
//                     className={`
//                       flex items-center gap-1 px-2 py-1 rounded text-[0.75vw]
//                       transition-colors outline-none cursor-pointer
//                       disabled:opacity-40 disabled:cursor-not-allowed
//                       ${
//                         action.isDestructive
//                           ? "text-[#e05252] hover:bg-[#fde8e8]"
//                           : "text-torus-text-opacity-50 hover:bg-torus-bg-card hover:text-torus-text"
//                       }
//                     `}
//                   >
//                     {action.icon && (
//                       <span className="flex items-center justify-center w-3.5 h-3.5">
//                         {action.icon}
//                       </span>
//                     )}
//                     {action.label && <span>{action.label}</span>}
//                   </button>
//                 ))}
//             </div>
//           ),
//         },
//       ]
//     : columns;

//   // ── Row class resolver ──
//   const resolveRowClassName = (item: T, index: number): string => {
//     const base = [
//       "border-b border-torus-border-line outline-none transition-colors duration-100",
//       "focus-visible:ring-1 focus-visible:ring-torus-accent-color",
//       "hover:bg-torus-bg-card",
//       "data-[selected]:bg-blue-50",
//       dense ? "h-9" : "h-[52px]",
//       striped && index % 2 !== 0 ? "bg-torus-bg-card" : "bg-torus-bg",
//       isRowDisabled?.(item)
//         ? "opacity-40 pointer-events-none"
//         : "cursor-default",
//     ].join(" ");

//     if (typeof rowClassName === "function")
//       return `${base} ${rowClassName(item, index)}`;
//     if (typeof rowClassName === "string") return `${base} ${rowClassName}`;
//     return base;
//   };

//   // ── Align helper ──
//   const alignClass = (align?: "start" | "center" | "end") => {
//     if (align === "center") return "justify-center text-center";
//     if (align === "end") return "justify-end text-right";
//     return "justify-start text-left";
//   };

//   return (
//     <div className={`w-full overflow-auto ${className}`}>
//       <Table
//         aria-label={ariaLabel}
//         selectionMode={selectionMode}
//         selectedKeys={selectedKeys}
//         defaultSelectedKeys={defaultSelectedKeys}
//         onSelectionChange={onSelectionChange}
//         sortDescriptor={sortDescriptor}
//         onSortChange={onSortChange}
//         onRowAction={onRowAction as any}
//         className={`w-full border-collapse text-[0.85vw] text-torus-text ${tableClassName}`}
//       >
//         {/* ── Header ───────────────────────────────────────────────────── */}
//         <TableHeader
//           className={`
//             bg-torus-bg-card border-b border-torus-border-line
//             ${stickyHeader ? "sticky top-0 z-10" : ""}
//             ${headerClassName}
//           `}
//         >
//           {/* Select-all checkbox column */}
//           {selectionMode === "multiple" && (
//             <Column width={44} minWidth={44} className="pl-4 pr-2 py-3">
//               {() => (
//                 <Checkbox slot="selection" className="flex items-center">
//                   {({ isSelected, isIndeterminate }) => (
//                     <CheckboxBox
//                       isSelected={isSelected}
//                       isIndeterminate={isIndeterminate}
//                     />
//                   )}
//                 </Checkbox>
//               )}
//             </Column>
//           )}

//           {/* Data columns */}
//           <Collection items={allColumns}>
//             {(col) => (
//               <Column
//                 id={col.id}
//                 isRowHeader={col.isRowHeader}
//                 allowsSorting={col.allowsSorting}
//                 // width={col.width}
//                 // minWidth={col.minWidth}
//                 className={`
//                   px-4 py-3 text-[0.78vw] font-medium
//                   text-torus-text-opacity-50
//                   ${col.allowsSorting ? "cursor-pointer select-none hover:text-torus-text" : ""}
//                   ${col.headerClassName ?? ""}
//                 `}
//               >
//                 {({ allowsSorting, sortDirection }) => (
//                   <div
//                     className={`flex items-center gap-1 ${alignClass(col.align)}`}
//                   >
//                     {col.renderHeader ? (
//                       col.renderHeader()
//                     ) : (
//                       <span>{col.label}</span>
//                     )}
//                     {allowsSorting && (
//                       <span className="text-[0.65vw] text-torus-text-opacity-50 ml-1">
//                         {sortDirection === "ascending"
//                           ? "↑"
//                           : sortDirection === "descending"
//                             ? "↓"
//                             : "↕"}
//                       </span>
//                     )}
//                   </div>
//                 )}
//               </Column>
//             )}
//           </Collection>
//         </TableHeader>

//         {/* ── Body ─────────────────────────────────────────────────────── */}
//         <TableBody
//           items={data}
//           renderEmptyState={() =>
//             isLoading
//               ? (loadingRenderer?.() ?? (
//                   <div className="flex items-center justify-center py-16 text-[0.85vw] text-torus-text-opacity-50">
//                     <span>Loading...</span>
//                   </div>
//                 ))
//               : (emptyRenderer?.() ?? (
//                   <div className="flex items-center justify-center py-16 text-[0.85vw] text-torus-text-opacity-50">
//                     {emptyMessage}
//                   </div>
//                 ))
//           }
//         >
//           {(item) => {
//             const index = data.indexOf(item);
//             return (
//               <Row id={item.id} className={resolveRowClassName(item, index)}>
//                 {/* Row checkbox */}
//                 {selectionMode === "multiple" && (
//                   <Cell className="pl-4 pr-2 py-2">
//                     <Checkbox slot="selection" className="flex items-center">
//                       {({ isSelected }) => (
//                         <CheckboxBox isSelected={isSelected} />
//                       )}
//                     </Checkbox>
//                   </Cell>
//                 )}

//                 {/* Data cells */}
//                 {allColumns.map((col) => (
//                   <Cell
//                     key={col.id}
//                     className={`
//                       px-4 py-2 text-[0.85vw] text-torus-text
//                       ${alignClass(col.align)}
//                       ${cellClassName}
//                       ${col.className ?? ""}
//                     `}
//                   >
//                     <div
//                       className={`flex items-center ${alignClass(col.align)}`}
//                     >
//                       {col.renderCell
//                         ? col.renderCell(item, index)
//                         : String(
//                             (item as Record<string, unknown>)[col.id] ?? "—",
//                           )}
//                     </div>
//                   </Cell>
//                 ))}
//               </Row>
//             );
//           }}
//         </TableBody>
//       </Table>
//     </div>
//   );
// }

// export default TorusTable;

"use client";
import { Edit_icon } from "@/app/[tenant]/constants/SVGApplications";
import React, { useEffect, useRef, useState } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  Column,
  Row,
  Cell,
  Checkbox,
  Collection,
  Button,
} from "react-aria-components";
import type { SortDescriptor, Selection } from "react-aria-components";
import { BsThreeDots } from "react-icons/bs";
import { IoIosArrowDown, IoIosArrowForward } from "react-icons/io";

export interface TableColumn<T> {
  id: string;
  label: string;
  width?: number | string;
  minWidth?: number | string;
  isRowHeader?: boolean;
  allowsSorting?: boolean;
  align?: "start" | "center" | "end";
  renderCell?: (item: T, index: number) => React.ReactNode;
  renderHeader?: () => React.ReactNode;
  className?: string;
  headerClassName?: string;
}

export interface RowAction<T> {
  label: string;
  icon?: React.ReactNode;
  onClick?: (event: React.MouseEvent, item: T) => void | Promise<void>;
  isDestructive?: boolean;
  isHidden?: (item: T) => boolean;
  isDisabled?: (item: T) => boolean;
}

export interface TorusTableProps<T extends { id: string }> {
  data: T[];
  columns: TableColumn<T>[];

  showSelection?: boolean;
  rowActions?: RowAction<T>[];
  actionIndex?: number;

  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;

  selectionMode?: "none" | "single" | "multiple";
  selectedKeys?: Selection;
  defaultSelectedKeys?: Selection;
  onSelectionChange?: (keys: Selection) => void;

  sortDescriptor?: SortDescriptor;
  onSortChange?: (descriptor: SortDescriptor) => void;

  rowClassName?: string | ((item: T, index: number) => string);
  isRowDisabled?: (item: T) => boolean;

  isLoading?: boolean;
  loadingRenderer?: () => React.ReactNode;
  emptyRenderer?: () => React.ReactNode;
  emptyMessage?: string;

  className?: string;
  tableClassName?: string;
  headerClassName?: string;
  cellClassName?: string;

  stickyHeader?: boolean;
  striped?: boolean;
  dense?: boolean;

  tableLayout?: "auto" | "fixed";
  horizontalAlign?: "start" | "center" | "end";

  ariaLabel?: string;

  showSkeleton?: boolean;
  skeletonRows?: number;

  showDefaultActions?: boolean;

  renderExpanded?: (item: T) => React.ReactNode;

  onRowClick?: (item: T) => void;
}

const CheckboxBox = ({
  isSelected,
  isIndeterminate,
}: {
  isSelected: boolean;
  isIndeterminate?: boolean;
}) => (
  <div
    className={`w-[.89vw] h-[.89vw] border-torus-text-opacity-50 shrink-0 rounded-[0.15vw] border flex items-center justify-center
      ${
        isIndeterminate || isSelected
          ? "bg-torus-accent-color border-torus-accent-color"
          : "border-torus-border-line bg-torus-bg"
      }`}
  >
    {isIndeterminate ? (
      <span className="text-torus-accent-text-color text-[10px]">−</span>
    ) : isSelected ? (
      <span className="text-torus-accent-text-color text-[10px]">✓</span>
    ) : null}
  </div>
);

export function ActionMenu<T>({
  item,
  onEdit,
  onDelete,
}: {
  item: T;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const toggleMenu = () => setIsOpen((prev) => !prev);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  return (
    <div className="relative" ref={menuRef}>
      <Button
        onPress={toggleMenu}
        className="px-2 text-torus-text-opacity-50 hover:text-torus-text"
      >
        <BsThreeDots className="rotate-90" />
      </Button>

      {isOpen && (
        <div className="absolute top-6 left-0 right-0 w-28 bg-torus-bg-card border border-torus-border-line rounded shadow-lg z-[999]">
          {onEdit && (
            <Button
              onPress={() => {
                onEdit(item);
                setIsOpen(false);
              }}
              className="w-full flex justify-start items-center  gap-1.5 text-left p-2 hover:bg-torus-bg text-[0.75vw] rounded-md shadow "
            >
              <Edit_icon
                className="w-[0.95vw] h-[0.95vw]"
                stroke="var(--torus-text)"
              />{" "}
              Edit
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── TorusTable Component ─────────────────────────── */

function TorusTable<T extends { id: string }>({
  data,
  columns,
  showSelection = false,
  rowActions,
  actionIndex = 0,
  onEdit,
  onDelete,
  selectionMode = "none",
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  sortDescriptor,
  onSortChange,
  rowClassName,
  isRowDisabled,
  isLoading = false,
  loadingRenderer,
  emptyRenderer,
  emptyMessage = "No data available",
  className = "",
  tableClassName = "",
  headerClassName = "",
  cellClassName = "",
  stickyHeader = false,
  striped = false,
  dense = false,
  tableLayout = "auto",
  horizontalAlign = "start",
  ariaLabel = "Table",
  showSkeleton = true,
  skeletonRows = 6,
  showDefaultActions = false,
  renderExpanded,
  onRowClick,
}: TorusTableProps<T>) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const index = actionIndex ?? columns.length;
  const expandColumn: TableColumn<T> | null = renderExpanded
    ? {
        id: "__expand__",
        label: "",
        headerClassName: "w-[3%]",
        className: "w-[3%]",
        renderCell: (item: T) => {
          const content = renderExpanded(item);
          if (!content) return null;

          return (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(item.id);
              }}
              className="flex items-center justify-center w-6 h-6 rounded transition-colors duration-150"
            >
              {expandedIds.has(item.id) ? (
                <IoIosArrowDown
                  size={14}
                  className="text-torus-text transition-transform duration-200"
                />
              ) : (
                <IoIosArrowForward
                  size={14}
                  className="text-torus-text-opacity-50 transition-transform duration-200"
                />
              )}
            </button>
          );
        },
      }
    : null;

  const actionColumn: TableColumn<T> | null =
    rowActions && rowActions.length > 0
      ? {
          id: "__actions__",
          label: "Actions",
          align: "center",
          renderCell: (item: T) => (
            <div className="flex items-center justify-center gap-1">
              {rowActions
                .filter((a) => !a.isHidden?.(item))
                .map((action, i) => (
                  <button
                    key={`${action.label}-${i}`}
                    type="button"
                    disabled={action?.isDisabled?.(item)}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (action?.isDisabled?.(item)) return;
                      action.onClick?.(e, item);
                    }}
                    className="px-2 py-1 text-[0.75vw] outline-none cursor-pointer disabled:opacity-40"
                  >
                    {action?.icon}
                    {action?.label}
                  </button>
                ))}
            </div>
          ),
          className: "w-[5%]",
          headerClassName: "w-[8%]",
          // className: "min-w-[120px]",
          // headerClassName: "min-w-[120px]",
        }
      : showDefaultActions
        ? {
            id: "__actions__",
            label: "Actions",
            align: "end",
            renderCell: (item: T) => (
              <ActionMenu item={item} onEdit={onEdit} onDelete={onDelete} />
            ),
            className: "w-[5%]",
            headerClassName: "w-[8%]",
          }
        : null;

  const allColumns: TableColumn<T>[] = [
    ...(expandColumn ? [expandColumn] : []),
    ...(index !== undefined && actionColumn
      ? [...columns.slice(0, index), actionColumn, ...columns.slice(index)]
      : columns),
  ];

  const resolveRowClassName = (item: T, index: number): string => {
    const isSelectedRow = selectedRowId === item.id;

    const base = [
      "border-b border-torus-border-line outline-none transition-colors duration-100",
      isSelectedRow ? "bg-torus-bg-card" : "hover:bg-torus-bg-card",
      dense ? "h-9" : "h-[52px]",
      striped && index % 2 !== 0 ? "bg-torus-bg-card" : "bg-torus-bg",
      isRowDisabled?.(item)
        ? "opacity-40 pointer-events-none"
        : "cursor-default",
    ].join(" ");

    if (typeof rowClassName === "function")
      return `${base} ${rowClassName(item, index)}`;

    if (typeof rowClassName === "string") return `${base} ${rowClassName}`;

    return base;
  };

  const alignClass = (align?: "start" | "center" | "end") => {
    if (align === "center") return "justify-center text-center";
    if (align === "end") return "justify-end text-right";
    return "justify-start text-left";
  };

  const wrapperAlignClass =
    horizontalAlign === "center"
      ? "flex justify-center"
      : horizontalAlign === "end"
        ? "flex justify-end"
        : "flex justify-start";

  const tableWidthClass = horizontalAlign ? "w-full" : "w-full";

  const skeletonCount = showSkeleton ? data?.length || 6 : 0;

  const skeleton = Array.from({ length: skeletonCount }, (_, i) => ({
    id: `skeleton-${i}`,
  }));

  const totalColSpan =
    allColumns.length + (showSelection && selectionMode === "multiple" ? 1 : 0);

  return (
    <div className={`overflow-auto ${wrapperAlignClass} ${className}`}>
      <Table
        aria-label={ariaLabel}
        selectionMode={selectionMode}
        selectedKeys={selectedKeys}
        defaultSelectedKeys={defaultSelectedKeys}
        onSelectionChange={(keys) => {
          if (keys === "all") {
            onSelectionChange?.(new Set(data.map((item) => item.id)));
          } else {
            onSelectionChange?.(keys);
          }
        }}
        sortDescriptor={sortDescriptor}
        onSortChange={onSortChange}
        className={`
          border-collapse
          ${tableLayout === "fixed" ? "table-fixed" : "table-auto"}
          ${tableWidthClass}
          text-[0.85vw] text-torus-text
          ${tableClassName}
        `}
      >
        {/* ── HEADER ── */}
        <TableHeader
          className={`
            bg-torus-bg-card border-b border-torus-border-line
            ${stickyHeader ? "sticky top-0 z-10" : ""}
            ${headerClassName}
          `}
        >
          {showSelection && selectionMode === "multiple" && (
            <Column className="w-[3%] pl-4 pr-2 py-3">
              {() => (
                <Checkbox
                  slot="selection"
                  className="flex items-center justify-center"
                >
                  {({ isSelected, isIndeterminate }) => (
                    <CheckboxBox
                      isSelected={isSelected}
                      isIndeterminate={isIndeterminate}
                    />
                  )}
                </Checkbox>
              )}
            </Column>
          )}

          <Collection items={allColumns}>
            {(col) => (
              <Column
                id={col.id}
                isRowHeader={col.isRowHeader}
                allowsSorting={col.allowsSorting}
                width={col.width as any}
                minWidth={col.minWidth as any}
                className={`
                  px-4 py-3 text-[0.85vw] font-medium
                  text-torus-text-opacity-50
                  ${col.allowsSorting ? "cursor-pointer hover:text-torus-text" : ""}
                  ${col.headerClassName ?? ""}
                `}
              >
                {({ allowsSorting, sortDirection }) => (
                  <div
                    className={`flex items-center gap-1 ${alignClass(col.align)}`}
                  >
                    {col.renderHeader ? col.renderHeader() : col.label}
                    {allowsSorting && (
                      <span className="text-[0.65vw] ml-1">
                        {sortDirection === "ascending"
                          ? "↑"
                          : sortDirection === "descending"
                            ? "↓"
                            : "↕"}
                      </span>
                    )}
                  </div>
                )}
              </Column>
            )}
          </Collection>
        </TableHeader>

        {/* ── BODY ── */}
        <TableBody
          renderEmptyState={() =>
            !isLoading ? (
              <>
                {emptyRenderer?.() ?? (
                  <div className="flex justify-center py-16 text-torus-text-opacity-50">
                    {emptyMessage}
                  </div>
                )}
              </>
            ) : null
          }
        >
          {(isLoading ? skeleton : data).map((item: any, index) => {
            const rowIndex = isLoading ? 0 : data.indexOf(item);
            const isExpanded = expandedIds.has(item.id);

            return (
              <React.Fragment key={item.id ?? index + "fragment"}>
                {/* ── MAIN ROW ── */}
                <Row
                  id={item.id ?? index + "row"}
                  className={
                    isLoading
                      ? "border-b border-torus-border-line h-[52px]"
                      : resolveRowClassName(item, rowIndex)
                  }
                  onPress={() => {
                    if (!isLoading) {
                      setSelectedRowId(item.id);
                      onRowClick?.(item);
                    }
                  }}
                >
                  {showSelection && selectionMode === "multiple" && (
                    <Cell className="w-10 min-w-[40px] max-w-[40px] pl-4 pr-2 py-2">
                      {isLoading ? (
                        <div className="h-3.5 w-3.5 shrink-0 animate-pulse rounded-[3px] bg-torus-text-opacity-15" />
                      ) : (
                        <Checkbox
                          slot="selection"
                          className="flex items-center justify-center"
                        >
                          {({ isSelected }) => (
                            <CheckboxBox isSelected={isSelected} />
                          )}
                        </Checkbox>
                      )}
                    </Cell>
                  )}

                  {allColumns.map((col, columnIndex) => (
                    <Cell
                      key={col.id ?? columnIndex + "cell"}
                      className={`
                        px-4 py-2 text-torus-text
                        ${alignClass(col.align)}
                        ${cellClassName}
                        ${col.className ?? ""}
                      `}
                    >
                      <div
                        className={`flex items-center text-[0.75vw] ${alignClass(col.align)}`}
                      >
                        {isLoading ? (
                          <div className="h-[0.7vw] w-3/4 animate-pulse rounded bg-torus-text-opacity-15" />
                        ) : col.renderCell ? (
                          col.renderCell(item, rowIndex)
                        ) : (
                          String(
                            (item as Record<string, unknown>)[col.id] ?? "—",
                          )
                        )}
                      </div>
                    </Cell>
                  ))}
                </Row>

                {/* ── EXPANDED ROW ── */}
                {renderExpanded &&
                  isExpanded &&
                  !isLoading &&
                  (() => {
                    const content = renderExpanded(item);
                    if (!content) return null; // ← don't render the expanded row if content is null
                    return (
                      <Row
                        id={`${item.id}-expanded`}
                        className="bg-torus-bg border-b border-torus-border-line"
                      >
                        <Cell colSpan={totalColSpan} className="p-0">
                          <div className="mx-4 my-3 rounded-lg border border-torus-border-line bg-torus-bg-card p-4">
                            {content}
                          </div>
                        </Cell>
                      </Row>
                    );
                  })()}
              </React.Fragment>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

export default TorusTable;
