"use client";
import TorusTable, { TableColumn } from "@/components/TorusTable_v2";
import {
  useCodeGenerationMutation,
  useReleaseManagementTableData,
  useSyncToRedis,
} from "@/lib/query/manager.query";
import { useEffect, useRef, useState } from "react";
import { Button } from "react-aria-components";
import { BsThreeDots } from "react-icons/bs";
import { MdEdit } from "react-icons/md";
import { useManager } from "../../managerContext";
import { columns } from "./Releasemanagementdatatablecolumns";
import { useImportClient } from "@/lib/query/importClient.query";
import { getCookie } from "@/lib/utils/cookiemgmt";
import { pendingToast, Toast, updateToast } from "@/components/Toast";
import { AiOutlineApi } from "react-icons/ai";
import { Pagination } from "@/components/Pagination";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";
import { IoSync } from "react-icons/io5";
import { useTenant } from "@/app/[tenant]/TenantProvider";

export default function DeployDatatable({
  setSelectedDeployIds,
  setIsEditOpen,
  searchValue,
}: {
  setSelectedDeployIds: React.Dispatch<React.SetStateAction<string[]>>;
  setIsEditOpen: React.Dispatch<React.SetStateAction<boolean>>;
  searchValue: string;
}) {
  const { setEditDeploy } = useManager();
  const importClient = useImportClient();
  const pgInputRef = useRef<HTMLInputElement | null>(null);
  const amdInputRef = useRef<HTMLInputElement | null>(null);
  const pgFileRef = useRef<File | null>(null);
  const selectedRowRef = useRef<any>(null);
  const { selectedAppCode, selectedApp } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const app = selectedAppCode ?? undefined;
  const product = selectedProductCode ?? undefined;
  const isAppSelected = !!app && app !== "0000";
  const tenant = useTenant();

  const token = getCookie("token");
  const [currentPage, setCurrentPage] = useState(1);
  const { data, isLoading } = useReleaseManagementTableData(
    "tam_app_deploy_dtl",
    currentPage,
    10,
    searchValue,
    true,
    app,
    product,
  );
  const codeGenerationMutation = useCodeGenerationMutation();
  const syncToRedisMutation = useSyncToRedis();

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
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="w-full h-full flex flex-col">
      <div className=" min-h-0 overflow-hidden">
        <TorusTable
          data={
            !isAppSelected
              ? []
              : data && Array.isArray(data?.data)
                ? data?.data
                : []
          }
          columns={columns as TableColumn<any>[]}
          selectionMode="multiple"
          showSelection={true}
          onSelectionChange={(keys) => {
            if (keys === "all") {
              setSelectedDeployIds(
                (data && Array.isArray(data?.data) ? data?.data : []).map(
                  (item: any) => String(item.deploy_id),
                ),
              );
            } else {
              setSelectedDeployIds(
                Array.from(keys as Set<React.Key>).map(String),
              );
            }
          }}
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
          className="w-full h-full overflow-y-auto"
          horizontalAlign="start"
          tableLayout="fixed"
          isLoading={isLoading}
          showSkeleton
          striped={false}
          stickyHeader
        />
      </div>

      <div className="mt-auto py-2">
        <Pagination
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalPages={data?.totalPages ?? 1}
        />
      </div>

      {menuState.row && (
        <div
          ref={menuRef}
          className="absolute z-999"
          style={{
            left: menuState.x,
            top: menuState.y + 10,
          }}
        >
          <div className="w-40 bg-torus-bg-card border border-torus-border-line rounded shadow-lg">
            <Button
              onPress={() => {
                setEditDeploy(menuState.row);
                setMenuState({ row: null, x: 0, y: 0 });
                setIsEditOpen(true);
              }}
              className="w-full flex items-center gap-2 p-2 text-torus-md hover:bg-torus-bg cursor-pointer"
            >
              <MdEdit className="w-4 h-4 text-torus-text" />
              Edit
            </Button>

            <Button
              onPress={() => {
                const row = menuState.row;
                if (!row) return;
                syncToRedisMutation.mutate(row.deploy_id);
                setMenuState({ row: null, x: 0, y: 0 });
              }}
              className="w-full flex items-center gap-2 p-2 text-torus-md hover:bg-torus-bg cursor-pointer"
            >
              <IoSync className="w-4 h-4 text-torus-text" />
              Sync to Redis
            </Button>

            <Button
              onPress={() => {
                const row = menuState.row;
                if (!row) return;
                codeGenerationMutation.mutate({
                  primaryKey: row.deploy_id,
                  tenant: tenant,
                });

                setMenuState({ row: null, x: 0, y: 0 });
              }}
              className="w-full flex items-center gap-2 p-2 text-torus-md hover:bg-torus-bg cursor-pointer whitespace-nowrap"
            >
              <AiOutlineApi color="var(--torus-text)" />
              Code generation
            </Button>
          </div>
        </div>
      )}

      <input
        ref={pgInputRef}
        type="file"
        accept=".sql"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;

          pgFileRef.current = file;
          e.target.value = "";

          setTimeout(() => {
            amdInputRef.current?.click();
          }, 100);
        }}
      />

      <input
        ref={amdInputRef}
        type="file"
        accept=".json"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";

          if (!file) {
            Toast("warning", "No AMD file selected");
            return;
          }

          if (!pgFileRef.current) {
            Toast("warning", "PG file missing — please retry");
            return;
          }

          if (!selectedRowRef.current) {
            Toast("warning", "No row selected");
            return;
          }

          importClient.mutate({
            token,
            pgscript: pgFileRef.current,
            tenant
          });

          pgFileRef.current = null;
          selectedRowRef.current = null;
        }}
      />

      {/* <JsonCompareModal isOpen={isOpen} onOpenChange={setIsEditOpen} /> */}
    </div>
  );
}
