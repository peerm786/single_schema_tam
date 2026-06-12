"use client";
import TorusTable, { TableColumn } from "@/components/TorusTable_v2";
import { useEffect, useMemo, useRef } from "react";
import { Button } from "react-aria-components";
import { BsThreeDots } from "react-icons/bs";
import { MdEdit, MdDelete } from "react-icons/md";
import { columns } from "./CommDataTablecolumn";
import { useCommunication } from "./Communication";
import { useManager } from "../../managerContext";
import { useDeleteCommunicationInfo } from "@/lib/query/communication.query";
import { Toast } from "@/components/Toast";
import { Pagination } from "@/components/Pagination";

export default function CommunicationDataTable({ commTableData }: any) {
  const {
    menuState,
    setMenuState,
    setEditData,
    setForm,
    setTabEmails,
    setMessageContent,
    setMainTab,
    setMessageTypeTab,
    setQueueConfig,
    currentPage,
    setCurrentPage,
    totalPages,
  } = useCommunication();
  const { setNewTemplate } = useManager();
  const menuRef = useRef<HTMLDivElement | null>(null);
  const deleteQueryMutation = useDeleteCommunicationInfo();

  const tableData = useMemo(() => {
    return commTableData?.map((item: any) => ({
      id: item.ct_id,
      template_name: item.code,
      type: item.type,
      description: item.description,
      contact_info: item.contact_info,
      content_info: item.content_info,
    }));
  }, [commTableData]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuState({ row: null, x: 0, y: 0 });
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleEdit = (row: any) => {
    setForm({
      Code: row.template_name || "",
      Type: row.type || "",
      Description: row.description || "",
      subject: row.type === "mail" ? row.contact_info?.subject || "" : "",
    });

    if (row.type === "mail") {
      const toRaw = row.contact_info?.to;
      const ccRaw = row.contact_info?.cc;
      const bccRaw = row.contact_info?.bcc;
      const senderRaw = row.contact_info?.sender;
      setTabEmails({
        to: toRaw ? (Array.isArray(toRaw) ? toRaw : [toRaw]) : [],
        cc: ccRaw ? (Array.isArray(ccRaw) ? ccRaw : [ccRaw]) : [],
        bcc: bccRaw ? (Array.isArray(bccRaw) ? bccRaw : [bccRaw]) : [],
        sender: senderRaw ? (Array.isArray(senderRaw) ? senderRaw : [senderRaw]) : [],
      });
    } else if (row.type === "sms") {
      setTabEmails(row.contact_info);
    } else if (row.type === "queue") {
      setQueueConfig({
        KAFKA_SERVER: row.contact_info?.KAFKA_SERVER || "",
        QUEUE_NAME: row.contact_info?.QUEUE_NAME || "",
      });
      setTabEmails({ to: [], cc: [], bcc: [], sender: [] });
    } else {
      setTabEmails({ to: [], cc: [], bcc: [], sender: [] });
    }

    setMessageContent(row.content_info || "");
    setMainTab("message");
    setMessageTypeTab("to");
    setEditData(row);
    setMenuState({ row: null, x: 0, y: 0 });
    setNewTemplate(true);
  };

  const handleDelete = async (row: any) => {
    const res = await deleteQueryMutation.mutateAsync(row.id);
    if (res?.status === 200) {
      Toast("success", "Template deleted successfully");
      setMenuState({ row: null, x: 0, y: 0 });
    } else {
      Toast("error", "Failed to delete template");
    }
  };

  return (
    <div className="table-wrapper w-full">
      <div className="h-[78vh] overflow-y-auto">
        <TorusTable
          data={tableData || []}
          columns={columns as TableColumn<any>[]}
          selectionMode="multiple"
          actionIndex={0}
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
                setMenuState({ row, x: event.clientX, y: event.clientY });
              },
            },
          ]}
          className="w-full relative max-h-[75vh] overflow-y-auto"
          horizontalAlign="start"
          tableLayout="fixed"
          showSkeleton
        />

        {/* Edit / Delete context menu */}
        {menuState.row && (
          <div
            ref={menuRef}
            className="absolute z-999"
            style={{ top: menuState.y, left: menuState.x }}
          >
            <div className="flex flex-col w-32 bg-torus-bg border border-torus-border-line rounded shadow-lg">
              <Button
                onPress={() => handleEdit(menuState.row)}
                className="w-full flex items-center gap-2 p-2 text-torus-md hover:bg-torus-bg-card"
              >
                <MdEdit className="w-4 h-4 text-torus-text" />
                <span className="text-torus-text">Edit</span>
              </Button>
              <Button
                onPress={() => handleDelete(menuState.row)}
                className="w-full flex items-center gap-2 p-2 text-torus-md hover:bg-torus-bg-card"
              >
                <MdDelete className="w-4 h-4 text-red-500" />
                <span className="text-red-500">Delete</span>
              </Button>
            </div>
          </div>
        )}
      </div>

      <Pagination
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalPages={totalPages}
      />
    </div>
  );
}
