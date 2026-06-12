"use client";

import TorusTable, { TableColumn } from "@/components/TorusTable_v2";
import { useChangeApprovalTableData } from "@/lib/query/manager.query";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import { useEffect, useRef, useState } from "react";
import { Button } from "react-aria-components";
import { BsThreeDots } from "react-icons/bs";
import { MdReviews } from "react-icons/md";
import { useManager } from "../../managerContext";
import JsonCompareModal from "./Modalbody";
import { columns } from "./Changeapprovaldatatablecolumn";


export default function ChangeApprovalDatatable() {
  const { setEditApproval, selectedApproval } = useManager();

  const token = getCookie("token");
  const user = token ? decodeToken(token) : null;
  const role = user?.role ?? "";

  const { data: tableData = [], isLoading } = useChangeApprovalTableData(
    selectedApproval,
    role
  );

  const [isOpen, setIsOpen] = useState(false);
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

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuState({ row: null, x: 0, y: 0 });
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="table-wrapper w-full">
      <TorusTable
        data={tableData}
        columns={columns as TableColumn<any>[]}
        selectionMode="multiple"
        striped={false}
        stickyHeader
        rowActions={[
          {
            label: "",
            icon: (
              <BsThreeDots className="w-[1vw] h-[1vw] rotate-90 text-torus-text font-medium" />
            ),
            onClick: (event: React.MouseEvent, row: any) => {
              event.stopPropagation();

              const x = event.clientX;
              const y = event.clientY;

              setMenuState({
                row,
                x,
                y,
              });
            }
          },
        ]}
        className="w-full relative max-h-[75vh] overflow-y-auto"
        horizontalAlign="start"
        tableLayout="fixed"
        isLoading={isLoading}
        showSkeleton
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
          <div className="w-32 bg-torus-bg-card border border-torus-border-line rounded shadow-lg">
            <Button
              onPress={() => {
                const row = menuState.row;

                setEditApproval({
                  approval_id: row.approval_id,
                  modified_data: row.modified_data,
                  original_data: row.original_data,
                  operation_type: row.operation_type,
                  recordId: row.parent_record_id
                });

                setMenuState({ row: null, x: 0, y: 0 });
                setIsOpen(true);
              }}
              className="w-full flex items-center gap-2 p-2 text-torus-md hover:bg-torus-bg"
            >
              <MdReviews className="w-4 h-4 text-torus-text" />
              Review
            </Button>
            
          </div>
        </div>
      )}

      <JsonCompareModal isOpen={isOpen} onOpenChange={setIsOpen} />
    </div>
  );
}