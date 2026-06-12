"use client";

import {
  forwardRef,
  useEffect,
  useRef,
  useState,
} from "react";
import { useSettings } from "..";
import _ from "lodash";
import { useFetchRolesList } from "@/lib/query/roles.query";
import { BiPencil } from "react-icons/bi";
import { defaultRolePermissions } from "@/lib/utils/utility";
import { Role } from "@/lib/types/settings.type";
import { Pagination } from "@/components/Pagination";

const UserRole = forwardRef((props, ref) => {
  const { roles, setRoles, selectedKeys, setSelectedKeys } = useSettings();
  const editableRef = useRef<HTMLSpanElement | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editingRoleId, setEditingRoleId] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState("");

  const limit = 8;

  const { data: rolesInfo } = useFetchRolesList(currentPage, limit);

  useEffect(() => {
    if (rolesInfo && Array.isArray(rolesInfo.data)) {
      setRoles(rolesInfo.data);
      setTotalPages(rolesInfo?.totalPages ?? 1);
      setCurrentPage(rolesInfo?.page ?? 1);
    }
  }, [rolesInfo]);

  /* ---------------- PERMISSION CONTROL ---------------- */

  const handlePermissionControl = (
    roleId: number,
    actionCode: string,
    type: "edit" | "view",
    value: boolean
  ) => {
    setRoles((prevRoles) => {
      const copiedRoles = structuredClone(prevRoles);

      const roleIndex = copiedRoles.findIndex((r) => r.id === roleId);
      if (roleIndex === -1) return prevRoles;

      if (!Array.isArray(copiedRoles[roleIndex].permissions)) {
        copiedRoles[roleIndex].permissions = [];
      }

      let permissionIndex = copiedRoles[roleIndex].permissions.findIndex(
        (p) => p.code === actionCode
      );

      const defaultPermission = defaultRolePermissions.find(
        (p) => p.code === actionCode
      );

      if (permissionIndex === -1 && defaultPermission) {
        copiedRoles[roleIndex].permissions.push({
          code: defaultPermission.code,
          title: defaultPermission.title,
          permissions: { edit: false, view: false },
        });

        permissionIndex =
          copiedRoles[roleIndex].permissions.length - 1;
      }

      const permissionObj =
        copiedRoles[roleIndex].permissions[permissionIndex].permissions;

      permissionObj[type] = value;

      if (type === "edit" && value === true) {
        permissionObj.view = true;
      }

      if (type === "view" && value === false) {
        permissionObj.edit = false;
      }

      copiedRoles[roleIndex].modifyFlag = true;

      return copiedRoles;
    });
  };

  const handleEditRole = (role: Role) => {
    setEditingRoleId(role.id);
    setEditingValue(role.role);
  };

  const handleSaveRole = (roleId: number) => {
    const copiedRoles = structuredClone(roles);

    const roleIndex = copiedRoles.findIndex((r) => r.id === roleId);
    if (roleIndex === -1) return;

    copiedRoles[roleIndex].role = editingValue;
    copiedRoles[roleIndex].modifyFlag = true;

    setRoles(copiedRoles);
    setEditingRoleId(null);
  };

  return (
    <div className="flex flex-col h-full p-[1vw] overflow-hidden gap-[0.6vw]">

      {/* TITLE */}
      <h1 className="text-torus-lg font-semibold text-torus-text">
        User Roles
      </h1>

      {/* HEADER */}
      <div className="flex w-full bg-torus-bg-card p-[0.8vw] rounded-[0.6vw] border border-torus-border-line text-torus-md text-torus-text">

        <div className="w-[14vw]">Actions</div>

        {roles.map((role: any, roleIndex) => (
          <div
            key={`${role.id}-${roleIndex}`}
            className="w-[11vw] flex justify-center items-center gap-[0.3vw] group"
          >
            <input
              type="checkbox"
              className="size-[0.8vw] opacity-0 group-hover:opacity-100 checked:opacity-100"
              checked={selectedKeys.has(role.id)}
               style={{
                      accentColor : "var(--torus-accent-color)"
                    }}
              onChange={() => {
                setSelectedKeys((prev) => {
                  const newSet = new Set(prev);
                  newSet.has(role.id)
                    ? newSet.delete(role.id)
                    : newSet.add(role.id);
                  return newSet;
                });
              }}
            />

            {editingRoleId === role.id ? (
              <input
                value={editingValue}
                onChange={(e) => setEditingValue(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && handleSaveRole(role.id)
                }
                className="px-[0.3vw] text-torus-sm w-[6vw] outline-none bg-transparent"
                autoFocus
              />
            ) : (
              <span className="text-torus-md">
                {role.role}
              </span>
            )}

            <BiPencil
              className="fill-torus-text-opacity-50 opacity-0 group-hover:opacity-100 cursor-pointer text-[1vw]"
              onClick={() => handleEditRole(role)}
            />
          </div>
        ))}
      </div>

      {/* BODY */}
      <div className="flex-1 overflow-y-auto pr-[0.5vw]">

        {defaultRolePermissions.map((action) => (
          <div
            key={action.code}
            className="border-b border-torus-border-line pb-[1vw]"
          >

            {/* ACTION TITLE */}
            <div className="flex mt-[0.8vw]">
              <div className="w-[14vw] text-torus-md text-torus-text">
                {action.title}
              </div>
            </div>

            {/* EDIT */}
            <div className="flex mt-[0.5vw]">
              <div className="w-[14vw] text-torus-sm text-torus-text-opacity-50">
                Edit
              </div>

              {roles.map((role: any, roleIndex: number) => {
                const permission = role.permissions?.find(
                  (p: any) => p.code === action.code
                );

                return (
                  <div
                    key={`${role.id}-${roleIndex}`}
                    className="w-[11vw] flex justify-center items-center"
                  >
                    <input
                      type="checkbox"
                      className="size-[0.9vw]"
                      checked={!!permission?.permissions?.edit}
                      style={{
                        accentColor: "var(--torus-accent-color)"
                      }}
                      onChange={(e) =>
                        handlePermissionControl(
                          role.id,
                          action.code,
                          "edit",
                          e.target.checked
                        )
                      }
                    />
                  </div>
                );
              })}
            </div>

            {/* VIEW */}
            <div className="flex mt-[0.4vw]">
              <div className="w-[14vw] text-torus-sm text-torus-text-opacity-50">
                View
              </div>

              {roles.map((role: any, roleIndex: number) => {
                const permission = role.permissions?.find(
                  (p: any) => p.code === action.code
                );

                return (
                  <div
                    key={`${role.id}-${roleIndex}`}
                    className="w-[11vw] flex justify-center items-center"
                  >
                    <input
                      type="checkbox"
                      className="size-[0.9vw]"
                      style={{
                        accentColor: "var(--torus-accent-color)"
                      }}
                      checked={!!permission?.permissions?.view}
                      onChange={(e) =>
                        handlePermissionControl(
                          role.id,
                          action.code,
                          "view",
                          e.target.checked
                        )
                      }
                    />
                  </div>
                );
              })}
            </div>

          </div>
        ))}
      </div>

      <Pagination
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalPages={totalPages}
      />
    </div>
  );
});

export default UserRole;