"use client";

import TorusTable, { TableColumn } from "@/components/TorusTable_v2";
import { useEffect, useRef, useState } from "react";
import { Button } from "react-aria-components";
import { BsThreeDots } from "react-icons/bs";
import { MdDelete, MdEdit, MdVisibility } from "react-icons/md";
import { RuleSetupColumns } from "./RuleSetupTableColumns";

interface RuleSetupDatatableProps {
  data?: any[];
  isLoading?: boolean;
  onEdit?: (row: any) => void;
  onView?: (row: any) => void;
  onDelete?: (row: any) => void;
}

export default function RuleSetupDatatable({
  data: tableData = [],
  isLoading = false,
  onEdit,
  onView,
  onDelete,
}: RuleSetupDatatableProps) {
  const menuRef = useRef<HTMLDivElement | null>(null);

  const [menuState, setMenuState] = useState<{
    row: any | null;
    x: number;
    y: number;
  }>({
    row: null,
    x: 0,
    y: 0,
  });

  /* ---------------- CLICK OUTSIDE ---------------- */
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuState({ row: null, x: 0, y: 0 });
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="table-wrapper w-full">
      <TorusTable
        data={tableData}
        columns={RuleSetupColumns as TableColumn<any>[]}
        selectionMode="multiple"
        striped={false}
        stickyHeader
        isLoading={isLoading}
        showSkeleton
        tableLayout="fixed"
        horizontalAlign="start"
        className="w-full max-h-[75vh] overflow-y-auto px-3"
        emptyMessage="No rule setup data found"
        rowActions={[
          {
            label: "",
            icon: (
              <BsThreeDots className="w-[1vw] h-[1vw] rotate-90 text-torus-text font-medium" />
            ),
            onClick: (event: React.MouseEvent, row: any) => {
              event.stopPropagation();

              setMenuState({
                row,
                x: event.clientX,
                y: event.clientY,
              });
            },
          },
        ]}
      />

      {menuState.row && (
        <div
          ref={menuRef}
          className="absolute z-[999]"
          style={{
            left: menuState.x,
            top: menuState.y + 10,
          }}
        >
          <div className="w-36 bg-torus-bg-card border border-torus-border-line rounded shadow-lg overflow-hidden">
            {menuState.row?.rule_type !== "System Rule" ? (
              <Button
                onPress={() => {
                  onEdit?.(menuState.row);
                  setMenuState({ row: null, x: 0, y: 0 });
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-torus-md hover:bg-torus-bg"
              >
                <MdEdit className="w-4 h-4 text-torus-text-opacity-50" />
                <span className="text-torus-text">Edit</span>
              </Button>
            ) : <Button
              onPress={() => {
                onView?.(menuState.row);
                setMenuState({ row: null, x: 0, y: 0 });
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-torus-md hover:bg-torus-bg"
            >
              <MdVisibility className="w-4 h-4 text-torus-text-opacity-50" />
              <span className="text-torus-text">View</span>
            </Button>}

            <Button
              onPress={() => {
                onDelete?.(menuState.row);
                setMenuState({ row: null, x: 0, y: 0 });
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-torus-md hover:bg-torus-bg"
            >
              <MdDelete className="w-4 h-4 text-red-500" />
              <span className="text-red-500">Delete</span>
            </Button>

          </div>
        </div>
      )}
    </div>
  );
}