// UserManagement.tsx
"use client";
import React, { useEffect, useState } from "react";
import { RiPencilLine } from "react-icons/ri";
import {
  Button,
  Dialog,
  DialogTrigger,
  Modal,
  ModalOverlay,
} from "react-aria-components";
import { useSettings } from "../Settings";
import TorusTable from "@/components/TorusTable_v2";
import UserModal from "./UserModal";
import { useFetchUserList } from "@/lib/query/userList.query";
import { ImageOrFallback } from "@/components/FallBackBrokenImage";
import TorusAvatar from "@/components/avatar";

export default function UserManagement() {
  const { data: userList, isPending } = useFetchUserList();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [newUser, setNewUser] = useState({});
  const { userEditButtonRef, userAddButtonRef, selectedKeys, setSelectedKeys } =
    useSettings();

  return (
    <>
      <TorusTable
        ariaLabel="User Management"
        tableLayout="fixed"
        horizontalAlign="start"
        data={userList ?? []}
        selectionMode="multiple"
        selectedKeys={selectedKeys}
        onSelectionChange={(k: any) => setSelectedKeys(k)}
        columns={[
          {
            id: "name",
            label: "Users",
            isRowHeader: true,
            className: "w-[10%]",
            headerClassName: "w-[10%]",
            renderCell: (user) => (
              <div className="flex items-center gap-2">
                <div className="relative shrink-0">
                  <ImageOrFallback
                    htmlElement={<TorusAvatar radius="full" size="sm" />}
                    src={user.profile}
                    className="w-[2vw] h-[2vw] rounded-full object-cover"
                  />
                  <span className="absolute bottom-0 right-0 size-2 rounded-full bg-green-500 border border-white" />
                </div>

                <div className="flex flex-col">
                  <span className="truncate text-[0.85vw] font-medium text-torus-text">
                    {user.name}
                  </span>

                  <span className="truncate text-torus-md text-torus-text-opacity-50">
                    {user.email}
                  </span>
                </div>
              </div>
            ),
          },
          {
            id: "role",
            label: "Role",
            className: "w-[30%]",
            headerClassName: "w-[30%]",
            renderCell: (user) => (
              <div className="px-[0.5vw] py-[0.5vh] bg-torus-bg-card text-torus-text rounded">
                {user?.roleName ?? ""}
              </div>
            ),
          },
        ]}
        rowActions={[
          {
            label: "",
            icon: <RiPencilLine size={14} className="cursor-pointer!" />,
            onClick: (e, user) => {
              setNewUser({ ...user, role: user?.roleId ?? "" });
              setIsModalOpen(true);
              if (userEditButtonRef.current) {
                userEditButtonRef.current.click();
              }
            },
          },
        ]}
        isLoading={isPending}
        showSelection
      />
      <DialogTrigger>
        <Button
          ref={userEditButtonRef}
          onPress={() => {
            setIsModalOpen(true);
            setIsEdit(true);
          }}
          className={"hidden"}
        ></Button>
        <Button
          ref={userAddButtonRef}
          onPress={() => {
            setIsModalOpen(true);
            setNewUser({});
            setIsEdit(false);
          }}
          className={"hidden"}
        ></Button>
        {isModalOpen && (
          <ModalOverlay
            className={`fixed z-100 top-0 left-0 w-screen h-screen bg-black/30 flex items-center justify-center outline-none 
             `}
          >
            <Modal isDismissable className={`outline-none w-[44.73vw]`}>
              <Dialog
                className={`rounded-lg outline-none bg-torus-bg text-torus-text`}
              >
                {({ close }) => (
                  <UserModal
                    setIsModalOpen={(value: boolean) => {
                      setIsModalOpen(value);
                      close();
                    }}
                    newUser={newUser}
                    setNewUser={setNewUser}
                    data={userList}
                    isEdit={isEdit}
                  />
                )}
              </Dialog>
            </Modal>
          </ModalOverlay>
        )}
      </DialogTrigger>
    </>
  );
}
