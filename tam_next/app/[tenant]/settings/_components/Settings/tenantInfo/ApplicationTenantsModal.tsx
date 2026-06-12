"use client";
import React, { useState, useEffect } from "react";
import { Button } from "react-aria-components";
import { getTextColorForBackground } from "../../../../../../lib/utils/utility";
import clsx from "clsx";
import {
  CheckBoxIcon,
  Multiply,
  PlusIcon,
} from "@/app/[tenant]/constants/SVGApplications";
import { useAppearanceStore } from "@/lib/store/appearance";
import {
  useDeleteApplicationTenantsInfo,
  useFetchApplicationTenantsInfo,
  usePostApplicationTenantsInfo,
} from "@/lib/query/builder.query";
import { Toast } from "@/components/Toast";
import { useTenant } from "@/app/[tenant]/TenantProvider";

// --- API Response Type ---
interface ApplicationTenantsAPI {
  at_id: number;
  tenant_id: string;
  tenant_name: string;
  created_at: string;
}

// --- Internal State Type ---
interface ApplicationTenant {
  at_id: number | null;
  tenantName: string;
  tenantId: string;
  checked: boolean;
  created_at: string;
  _key: string;
}

function mapApiToState(data: ApplicationTenantsAPI[]): ApplicationTenant[] {
  return data?.map((item) => ({
    at_id: item.at_id,
    tenantName: item.tenant_name,
    tenantId: item.tenant_id,
    checked: false,
    created_at: item.created_at,
    _key: `saved-${item.at_id}`,
  }));
}

// --- Main Modal ---
const ApplicationTenantsModal = ({ close }: { close: () => void }) => {
  const { fontSize, accentColor } = useAppearanceStore();
  const tenant = useTenant();
  const { data: applicationTenantsInfo } = useFetchApplicationTenantsInfo(
    tenant as string,
  );
  const [tenants, setTenants] = useState<ApplicationTenant[]>([]);
  const applicationTenantsInfoMutation = usePostApplicationTenantsInfo();
  const deleteApplicationTenantsInfoMutation =
    useDeleteApplicationTenantsInfo();
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (applicationTenantsInfo) {
      setTenants(mapApiToState(applicationTenantsInfo?.data));
    }
  }, [applicationTenantsInfo]);

  const allChecked = tenants.length > 0 && tenants.every((t) => t.checked);
  const someChecked = tenants.some((t) => t.checked);

  const handleHeaderCheckbox = () => {
    setTenants((prev) => prev.map((t) => ({ ...t, checked: !allChecked })));
  };

  const handleChange = (
    _key: string,
    field: keyof ApplicationTenant,
    value: string | boolean,
  ) => {
    setTenants((prev) =>
      prev.map((t) => (t._key === _key ? { ...t, [field]: value } : t)),
    );
    setErrors((prev) => {
      const next = { ...prev };
      delete next[`${_key}-${field}`];
      return next;
    });
  };

  const handleAddApplicationTenants = () => {
    const key = `new-${Date.now()}`;
    setTenants((prev) => [
      ...prev,
      {
        at_id: null,
        tenantName: "",
        tenantId: "",
        checked: false,
        created_at: "",
        _key: key,
      },
    ]);
  };

  const handleDelete = async () => {
    try {
      const selectedIds = tenants
        .filter((t) => t.checked && t.at_id !== null)
        .map((t) => t.at_id);

      if (selectedIds.length > 0) {
        await deleteApplicationTenantsInfoMutation.mutateAsync({
          tenant: tenant as string,
          id: selectedIds,
        });
        Toast(
          "success",
          "Application tenants information deleted successfully",
        );
      } else {
        setTenants((prev) => prev.filter((t) => !t.checked));
      }
    } catch (error) {
      Toast(
        "error",
        "An error occurred while deleting application tenants information",
      );
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    tenants.forEach((t) => {
      if (!t.tenantName.trim()) newErrors[`tenantName`] = "tenantName Required";
      if (!t.tenantId.trim()) newErrors[`tenantId`] = "tenantId Required";
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    try {
      if (!validate()) {
        Toast(
          "warning",
          errors.tenantName ||
          errors.tenantId ||
          "Please fix validation errors",
        );
        return;
      }

      const payload = {
        tenant: tenant,
        appTenantList: tenants.map((t) => ({
          ...(t.at_id !== null && { at_id: t.at_id }),
          tenant_id: t.tenantId,
          tenant_name: t.tenantName,
        })),
      };

      const res = await applicationTenantsInfoMutation.mutateAsync(tenant, payload as any);

      if (res) {
        Toast("success", "Application Tenants information saved successfully");
        close();
      }
    } catch (error) {
      Toast(
        "error",
        "An error occurred while saving Application Tenants information",
      );
    }
  };

  const anyChecked = tenants.some((t) => t.checked);
  const checkedCount = tenants.filter((t) => t.checked).length;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-[1000]"
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div
        className="flex flex-col rounded-xl border border-torus-text-opacity-15 overflow-hidden bg-torus-bg"
        style={{
          width: "min(55vw, 820px)",
          maxHeight: "85vh",
          boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
        }}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-[1.4vw] py-[1vh] border-b border-torus-text-opacity-15 flex-shrink-0">
          <h1
            className="font-semibold text-torustext m-0"
            style={{ fontSize: `${fontSize * 1.15}vw` }}
          >
            Add Application Tenants
          </h1>
          <Button
            onPress={close}
            className="flex items-center justify-center p-[0.3vw] rounded-md hover:bg-torusbg transition-colors duration-150 cursor-pointer border-none bg-transparent"
          >
            <Multiply fill="var(--torus-text)" />
          </Button>
        </div>

        {/* Table */}
        <div className="px-[1.4vw] py-[1.5vh]">
          {/* Table Header */}
          <div className="flex items-center gap-[0.8vw] px-[0.6vw] py-[0.8vh] rounded-md mb-[0.5vh] bg-torus-bg-card">
            {/* Header Checkbox */}
            <button
              onClick={handleHeaderCheckbox}
              className="flex items-center justify-center flex-shrink-0 rounded-[3px] cursor-pointer transition-all duration-150"
              style={{
                width: "1vw",
                height: "1vw",
                minWidth: "14px",
                minHeight: "14px",
                border: allChecked
                  ? "none"
                  : someChecked
                    ? "1.5px solid var(--torus-accent-color)"
                    : "1.5px solid #c0c0c0",
                background: allChecked ? "var(--torus-accent-color)" : "#fff",
              }}
            >
              {allChecked && (
                <CheckBoxIcon fill="var(--torus-accent-text-color)" />
              )}
            </button>

            {/* Tenant Name Column Header */}
            <span
              className="font-semibold w-[12vw] text-torus-text flex"
              style={{ fontSize: `${fontSize * 0.82}vw` }}
            >
              Tenant Name
            </span>

            {/* Tenant ID Column Header */}
            <span
              className="font-semibold text-torus-text flex w-[22vw]"
              style={{ fontSize: `${fontSize * 0.82}vw` }}
            >
              Tenant ID
            </span>

            {/* + Button */}
            <Button
              onPress={handleAddApplicationTenants}
              className="flex items-center justify-center rounded-md border-none cursor-pointer transition-opacity duration-150 hover:opacity-85 flex-shrink-0 ml-auto"
              style={{
                background: "var(--torus-accent-color)",
                color: getTextColorForBackground(accentColor),
                width: "1.6vw",
                height: "1.6vw",
                minWidth: "24px",
                minHeight: "24px",
              }}
            >
              <PlusIcon fill={getTextColorForBackground(accentColor)} />
            </Button>
          </div>

          {/* Table Rows */}
          {tenants.length === 0 ? (
            <div
              className="text-center text-torus-text-opacity-50 py-[3vh]"
              style={{ fontSize: `${fontSize * 0.85}vw` }}
            >
              No Application Tenants. Click &quot;+&quot; to add one.
            </div>
          ) : (
            <div className="flex flex-col overflow-y-auto h-[40vh] gap-[0.4vh]">
              {tenants.map((t) => (
                <div
                  key={t._key}
                  className="flex items-center gap-[0.8vw] px-[0.6vw] py-[1.5vh] rounded-md"
                >
                  {/* Row Checkbox */}
                  <button
                    onClick={() => handleChange(t._key, "checked", !t.checked)}
                    className="flex items-center justify-center flex-shrink-0 rounded-[3px] cursor-pointer transition-all duration-150"
                    style={{
                      width: "1vw",
                      height: "1vw",
                      minWidth: "14px",
                      minHeight: "14px",
                      border: t.checked ? "none" : "1.5px solid #c0c0c0",
                      background: t.checked
                        ? "var(--torus-accent-color)"
                        : "#fff",
                    }}
                  >
                    {t.checked && (
                      <CheckBoxIcon fill="var(--torus-accent-text-color)" />
                    )}
                  </button>

                  {/* Tenant Name Input */}
                  <input
                    type="text"
                    value={t.tenantName}
                    onChange={(e) =>
                      handleChange(t._key, "tenantName", e.target.value)
                    }
                    placeholder="Enter Tenant Name"
                    className="flex rounded-md bg-torus-bg-card border border-torus-text-opacity-15 text-torus-text outline-none transition-colors duration-150 focus:border-torus-accent-color"
                    style={{
                      padding: "1vh 0.6vw",
                      fontSize: `${fontSize * 0.78}vw`,
                      boxSizing: "border-box",
                    }}
                  />

                  {/* Tenant ID Input */}
                  <input
                    type="text"
                    value={t.tenantId}
                    onChange={(e) =>
                      handleChange(t._key, "tenantId", e.target.value)
                    }
                    placeholder="Enter Tenant ID"
                    className="flex rounded-md bg-torus-bg-card border border-torus-text-opacity-15 text-torus-text outline-none transition-colors duration-150 focus:border-torus-accent-color"
                    style={{
                      padding: "1vh 0.6vw",
                      fontSize: `${fontSize * 0.78}vw`,
                      boxSizing: "border-box",
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end items-center gap-[0.6vw] px-[1.4vw] py-[1.2vh] border-t border-torus-text-opacity-15 flex-shrink-0">
          <Button
            onPress={close}
            className="rounded-md border border-torus-text-opacity-15 bg-torus-bg text-torustext font-semibold cursor-pointer transition-colors duration-150 hover:bg-torusbg"
            style={{
              padding: "0.55vh 1.1vw",
              fontSize: `${fontSize * 0.82}vw`,
            }}
          >
            Cancel
          </Button>

          <Button
            onPress={handleDelete}
            isDisabled={!anyChecked}
            className="rounded-md border-none text-torus-text font-semibold transition-opacity duration-150"
            style={{
              padding: "0.55vh 1.1vw",
              fontSize: `${fontSize * 0.82}vw`,
              // background: anyChecked ? "#ef4444" : "#fca5a5",
              background: anyChecked ? "#b91c1c" : "#fca5a5",
              cursor: anyChecked ? "pointer" : "not-allowed",
              opacity: anyChecked ? 1 : 0.6,
              color: "white",
            }}
          >
            Delete{anyChecked ? ` (${checkedCount})` : ""}
          </Button>

          <Button
            onPress={handleSave}
            className={clsx(
              "rounded-md border-none font-semibold transition-opacity duration-150 hover:opacity-85",
              { "cursor-default": tenants.length === 0 },
            )}
            style={{
              padding: "0.55vh 1.1vw",
              fontSize: `${fontSize * 0.82}vw`,
              background: "var(--torus-accent-color)",
              color: getTextColorForBackground(accentColor),
            }}
            isDisabled={tenants.length === 0}
          >
            Save
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ApplicationTenantsModal;
