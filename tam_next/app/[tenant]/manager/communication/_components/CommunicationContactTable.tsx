"use client";
import TorusTable, { TableColumn } from "@/components/TorusTable_v2";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "react-aria-components";
import { BsThreeDots } from "react-icons/bs";
import { MdEdit, MdDelete } from "react-icons/md";
import { columnsForEmail, columnsForSMS } from "./CommunicationContactTableColumn";
import EdittModalBody from "./ModalBodyEdit";
import { PlusIcon } from "@/app/[tenant]/constants/SVGApplications";
import { getTextColorForBackground } from "@/lib/utils/utility";
import { useCommunication } from "./Communication";

export default function CommunicationContactTable() {
  const { form, messageTypeTab, tabEmails, setTabEmails } = useCommunication();
  const [editOpen, setEditOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [editValue, setEditValue] = useState("");
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [menuState, setMenuState] = useState<{ row: any | null; x: number; y: number }>({
    row: null, x: 0, y: 0,
  });

  const tableData = useMemo(() => {
    if (form.Type === "mail") {
      const emails = tabEmails[messageTypeTab as keyof typeof tabEmails] ?? [];
      return emails.map((email: string, idx: number) => ({
        id: `${messageTypeTab}-${idx}`,
        _index: idx,
        contact_email: email,
      }));
    } else if (form.Type === "sms") {
      return (tabEmails.to ?? []).map((phone: string, idx: number) => ({
        id: `sms-${idx}`,
        _index: idx,
        contact_number: phone,
      }));
    }
    return [];
  }, [tabEmails, messageTypeTab, form.Type]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuState({ row: null, x: 0, y: 0 });
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ── ADD ──
  const handleAddContact = (value: string) => {
    if (form.Type === "mail") {
      setTabEmails((prev: any) => ({
        ...prev,
        [messageTypeTab]: [...(prev[messageTypeTab as keyof typeof prev] ?? []), value],
      }));
    } else if (form.Type === "sms") {
      setTabEmails((prev: any) => ({
        ...prev,
        to: [...(prev.to ?? []), value],
      }));
    }
  };

  const handleEditConfirm = (newValue: string) => {
    if (editIndex === null) return;

    if (form.Type === "mail") {
      setTabEmails((prev: any) => {
        const current = [...(prev[messageTypeTab as keyof typeof prev] ?? [])];
        current[editIndex] = newValue;
        return { ...prev, [messageTypeTab]: current };
      });
    } else if (form.Type === "sms") {
      setTabEmails((prev: any) => {
        const current = [...(prev.to ?? [])];
        current[editIndex] = newValue;
        return { ...prev, to: current };
      });
    }

    setEditIndex(null);
    setEditValue("");
  };

  // ── DELETE ──
  const handleDelete = (row: any) => {
    const idx = row._index;

    if (form.Type === "mail") {
      setTabEmails((prev: any) => {
        const current = [...(prev[messageTypeTab as keyof typeof prev] ?? [])];
        current.splice(idx, 1); 
        return { ...prev, [messageTypeTab]: current };
      });
    } else if (form.Type === "sms") {
      setTabEmails((prev: any) => {
        const current = [...(prev.to ?? [])];
        current.splice(idx, 1);
        return { ...prev, to: current };
      });
    }

    setMenuState({ row: null, x: 0, y: 0 });
  };

  return (
    <div className="flex items-start table-wrapper w-full">
      <TorusTable
        data={tableData}
        columns={
          form.Type === "mail"
            ? (columnsForEmail as TableColumn<any>[])
            : (columnsForSMS as TableColumn<any>[])
        }
        selectionMode="multiple"
        actionIndex={0}
        striped={false}
        stickyHeader
        rowActions={[
          {
            label: "",
            icon: <BsThreeDots className="w-[1vw] h-[1vw] rotate-90 text-torus-text font-medium" />,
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

      {/* Plus Button */}
      <div className="bg-torus-bg-card px-[1vw] py-[1vh]">
        <Button
          className="bg-torus-accent-color p-[.1vw] rounded-md cursor-pointer"
          onPress={() => setAddOpen(true)}
        >
          <PlusIcon fill={getTextColorForBackground("var(--torus-accent-color)")} />
        </Button>
      </div>

      {/* ── Context Menu — Edit + Delete ── */}
      {menuState.row && (
        <div
          ref={menuRef}
          className="absolute z-999"
          style={{ left: menuState.x, top: menuState.y + 10 }}
        >
          <div className="flex flex-col w-32 bg-torus-bg-card border border-torus-border-line rounded shadow-lg">
            {/* Edit */}
            <Button
              onPress={() => {
                const currentVal =
                  menuState.row?.contact_email ?? menuState.row?.contact_number ?? "";
                setEditValue(currentVal);
                setEditIndex(menuState.row?._index ?? null);
                setMenuState({ row: null, x: 0, y: 0 });
                setEditOpen(true);
              }}
              className="w-full flex items-center gap-2 p-2 text-torus-md hover:bg-torus-bg"
            >
              <MdEdit className="w-4 h-4 text-torus-text" />
              <span className="text-torus-text">Edit</span>
            </Button>

            {/* Delete */}
            <Button
              onPress={() => handleDelete(menuState.row)}
              className="w-full flex items-center gap-2 p-2 text-torus-md hover:bg-torus-bg"
            >
              <MdDelete className="w-4 h-4 text-red-500" />
              <span className="text-red-500">Delete</span>
            </Button>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      <EdittModalBody
        isOpen={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        initialValue={editValue}
        onEdit={handleEditConfirm}
        type={form.Type}
      />

      {/* Add Modal */}
      <EdittModalBody
        isOpen={addOpen}
        onOpenChange={setAddOpen}
        mode="add"
        activeTab={messageTypeTab}
        onAdd={handleAddContact}
        type={form.Type}
      />
    </div>
  );
}