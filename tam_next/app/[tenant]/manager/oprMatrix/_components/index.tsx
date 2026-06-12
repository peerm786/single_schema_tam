"use client";
import _ from "lodash";
import React, { useCallback, useContext, useMemo, useState } from "react";
import AddGroupLevelModal from "./AddGroupLevelModal";
import { Toast } from "@/components/Toast";
import { useAppearanceStore } from "@/lib/store/appearance";
import { BiPackage } from "react-icons/bi";
import { LuBuilding2 } from "react-icons/lu";
import { RiUserShared2Fill } from "react-icons/ri";
import { v4 as uuidv4 } from "uuid";
import { AppSetupScreenContext } from "../../_components/ApplicationSetup";
import {
  hasMatchingOrgOrSubOrg,
  hasMatchingPsGrpOrPs,
  hasMatchingRoleGrpOrRole,
} from "../../_components/SearchHelpers";
import ColumnHeader from "./ColumnHeader";
import RenderChild from "./RenderChild";
import RenderGroup from "./RenderGrp";
import RenderSubOrg from "./SubOrg";
import { cn } from "@/lib/utils/utility";

interface OprMatrixContextType {
  isSearchOpen: string;
  searchTerm: string;
  collapsedItems: Record<string, boolean>;
  toggleDropdown: (code: string) => void;
  handleDroppingOfResource: (
    path: string,
    data: any,
    sourceCodePrefix: string,
    targetCodePrefix: string,
  ) => void;
}

const OprMatrixContext = React.createContext<OprMatrixContextType | null>(null);

// ============= MAIN COMPONENT =============
const OPR = ({ assignedOPRList }: { assignedOPRList: Array<string> }) => {
  const { fontSize } = useAppearanceStore();
  const [isSearchOpen, setIsSearchOpen] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [collapsedItems, setCollapsedItems] = useState<Record<string, boolean>>(
    {},
  );
  const [selectedOrg, setSelectedOrg] = useState<Record<string, string>>({});
  const [selectedPs, setSelectedPs] = useState<Record<string, string>>({});
  const [selectedRole, setSelectedRole] = useState<Record<string, string>>({});
  const [refetchGroups, setRefetchGroups] = useState(false);
  const context = React.useContext(AppSetupScreenContext);

  if (!context) return <>Context not found</>;

  const {
    orgGrpData: orgData,
    setOrgGrpData: setOrgData,
    deletedMatrixIds,
    setDeletedMatrixIds,
  } = context;

  // ============= UTILITY FUNCTIONS =============
  const assignOriginalIndex = (data: any): any => {
    if (Array.isArray(data)) {
      return data.map((item, index) => {
        const updatedItem = { ...item, originalIndex: index };
        for (const key in updatedItem) {
          if (
            Array.isArray(updatedItem[key]) ||
            typeof updatedItem[key] === "object"
          ) {
            updatedItem[key] = assignOriginalIndex(updatedItem[key]);
          }
        }
        return updatedItem;
      });
    } else if (typeof data === "object" && data !== null) {
      const result: any = {};
      for (const key in data) {
        const value = data[key];
        if (Array.isArray(value) || typeof value === "object") {
          result[key] = assignOriginalIndex(value);
        } else {
          result[key] = value;
        }
      }
      return result;
    }
    return data;
  };

  const organizationDataWithIndexing = useMemo(() => {
    return assignOriginalIndex(orgData);
  }, [orgData]);

  const toggleDropdown = (code: string) => {
    setCollapsedItems((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  const handleResetSearchFilters = () => {
    setIsSearchOpen("");
    setSearchTerm("");
  };

  const getResource = (requestedPath: string, desiredDataType: [] | {}) => {
    const copyOfOrgData = structuredClone(organizationDataWithIndexing);
    const requestedResource = _.get(copyOfOrgData, requestedPath);
    return requestedResource ? requestedResource : desiredDataType;
  };

  const setResource = (path: string, value: any) => {
    const copyOfOrgData = structuredClone(orgData);
    _.set(copyOfOrgData, path, value);
    setOrgData(copyOfOrgData);
  };

  const checkCodeExist = (data: Record<string, any>[], code: string) => {
    return data.find((val) =>
      Object.entries(val).find(([key, value]) => {
        if (
          key.toLowerCase().includes("code") &&
          value.split("-").pop() == code.split("-").pop()
        ) {
          return true;
        }
        return false;
      }),
    );
  };

  // ============= SELECTION HANDLERS WITH AUTO-CASCADE =============
  const handleOrgClick = (obj: Record<string, string>) => {
    handleResetSearchFilters();
    setSelectedOrg(obj);

    // Auto-select first PS group and PS
    const requiredPsGroup = getResource(`${obj["path"]}.0`, {});
    if (requiredPsGroup && typeof requiredPsGroup?.["ps"]?.[0] == "object") {
      const firstPs = requiredPsGroup?.["ps"][0];
      handlePsClick({
        psGrpName: requiredPsGroup.psGrpName,
        psGrpCode: requiredPsGroup.psGrpCode,
        psName: firstPs.psName,
        psCode: firstPs.psCode,
        path: `${obj["path"]}.0.ps.0.roleGrp`,
        id: firstPs.psId,
      });
    } else {
      setSelectedPs({});
      setSelectedRole({});
    }
  };

  const handlePsClick = (obj: Record<string, string>) => {
    handleResetSearchFilters();
    setSelectedPs(obj);

    // Auto-select first role group and role
    const requiredRoleGrp = getResource(`${obj["path"]}.0`, {});
    if (requiredRoleGrp && typeof requiredRoleGrp?.["roles"]?.[0] == "object") {
      const firstRole = requiredRoleGrp?.["roles"][0];
      handleRoleClick({
        roleGrpName: requiredRoleGrp.roleGrpName,
        roleGrpCode: requiredRoleGrp.roleGrpCode,
        roleName: firstRole.roleName,
        roleCode: firstRole.roleCode,
        roleCount: requiredRoleGrp?.["roles"]?.length ?? 0,
        path: `${obj["path"]}.0.roles.0`,
        id: firstRole.roleId,
      });
    } else {
      setSelectedRole({});
    }
  };

  const handleRoleClick = (obj: Record<string, string>) => {
    handleResetSearchFilters();
    setSelectedRole(obj);
  };

  // ============= GET SELECTED GROUPS =============
  const getSelectedPsGrps = useCallback(() => {
    if (selectedOrg && selectedOrg?.path) {
      return getResource(selectedOrg?.path, []);
    }
    return [];
  }, [selectedOrg, refetchGroups]);

  const getSelectedRoleGrps = useCallback(() => {
    if (selectedPs && selectedPs?.path) {
      return getResource(selectedPs?.path, []);
    }
    return [];
  }, [selectedPs, refetchGroups]);

  // ============= ADD CONTENT =============
  const addContent = (
    path: string,
    value: { code: string; name: string; logo?: string },
  ) => {
    const depthOfPath = path.split(".").length;
    if (!value.code || !value.name) {
      Toast("warning", "Please fill all the Data");
      return;
    }

    const valueToBeAdded: Record<string, any> = {};
    const copyOfOrgData = structuredClone(orgData);

    switch (depthOfPath) {
      case 1:
        valueToBeAdded["orgGrpCode"] = `${value.code}`;
        valueToBeAdded["orgGrpName"] = value.name;
        valueToBeAdded["orgGrpId"] = uuidv4();
        valueToBeAdded["org"] = [];
        const isExist = checkCodeExist(copyOfOrgData, `${value.code}`);
        if (isExist) {
          Toast("warning", "code already exists");
          return;
        } else {
          setOrgData((prev: any) => [...prev, valueToBeAdded]);
          return;
        }
      case 2:
        valueToBeAdded["orgCode"] = `${value.code}`;
        valueToBeAdded["orgName"] = value.name;
        valueToBeAdded["orgId"] = uuidv4();
        valueToBeAdded["subOrgGrp"] = [];
        valueToBeAdded["psGrp"] = [];
        break;
      case 3:
        valueToBeAdded["subOrgGrpCode"] = `${value.code}`;
        valueToBeAdded["subOrgGrpName"] = value.name;
        valueToBeAdded["subOrgGrpId"] = uuidv4();
        valueToBeAdded["subOrg"] = [];
        break;
      case 4:
        // Check if path contains "subOrgGrp" - then it's subOrg, otherwise psGrp
        if (path.includes("subOrgGrp")) {
          valueToBeAdded["subOrgCode"] = `${value.code}`;
          valueToBeAdded["subOrgName"] = value.name;
          valueToBeAdded["subOrgId"] = uuidv4();
          valueToBeAdded["subOrgGrp"] = [];
          valueToBeAdded["psGrp"] = [];
        } else {
          valueToBeAdded["psGrpCode"] = `${value.code}`;
          valueToBeAdded["psGrpName"] = value.name;
          valueToBeAdded["psGrpId"] = uuidv4();
          valueToBeAdded["ps"] = [];
        }
        break;
      case 5:
        valueToBeAdded["subOrgGrpCode"] = `${value.code}`;
        valueToBeAdded["subOrgGrpName"] = value.name;
        valueToBeAdded["subOrgGrpId"] = uuidv4();
        valueToBeAdded["subOrg"] = [];
        break;
      case 6:
        if (path.includes("subOrgGrp") && path.includes("subOrg")) {
          valueToBeAdded["subOrgCode"] = `${value.code}`;
          valueToBeAdded["subOrgName"] = value.name;
          valueToBeAdded["subOrgId"] = uuidv4();
          valueToBeAdded["subOrgGrp"] = [];
          valueToBeAdded["psGrp"] = [];
        } else if (path.includes("subOrg") && !path.includes("subOrgGrp.")) {
          valueToBeAdded["psGrpCode"] = `${value.code}`;
          valueToBeAdded["psGrpName"] = value.name;
          valueToBeAdded["psGrpId"] = uuidv4();
          valueToBeAdded["ps"] = [];
        } else {
          valueToBeAdded["psCode"] = `${value.code}`;
          valueToBeAdded["psName"] = value.name;
          valueToBeAdded["psLogo"] = value.logo;
          valueToBeAdded["psId"] = uuidv4();
          valueToBeAdded["roleGrp"] = [];
        }
        break;
      case 7:
        valueToBeAdded["subOrgGrpCode"] = `${value.code}`;
        valueToBeAdded["subOrgGrpName"] = value.name;
        valueToBeAdded["subOrgGrpId"] = uuidv4();
        valueToBeAdded["subOrg"] = [];
        break;
      case 8:
        if (path.includes("subOrg") && path.includes("psGrp")) {
          valueToBeAdded["psGrpCode"] = `${value.code}`;
          valueToBeAdded["psGrpName"] = value.name;
          valueToBeAdded["psGrpId"] = uuidv4();
          valueToBeAdded["ps"] = [];
        } else if (path.includes("roleGrp")) {
          valueToBeAdded["roleGrpCode"] = `${value.code}`;
          valueToBeAdded["roleGrpName"] = value.name;
          valueToBeAdded["roleGrpId"] = uuidv4();
          valueToBeAdded["roles"] = [];
        } else {
          valueToBeAdded["subOrgCode"] = `${value.code}`;
          valueToBeAdded["subOrgName"] = value.name;
          valueToBeAdded["subOrgId"] = uuidv4();
          valueToBeAdded["subOrgGrp"] = [];
          valueToBeAdded["psGrp"] = [];
        }
        break;
      case 9:
        valueToBeAdded["subOrgGrpCode"] = `${value.code}`;
        valueToBeAdded["subOrgGrpName"] = value.name;
        valueToBeAdded["subOrgGrpId"] = uuidv4();
        valueToBeAdded["subOrg"] = [];
        break;
      case 10:
        if (
          path.includes("subOrg") &&
          path.includes("psGrp") &&
          path.includes("ps.")
        ) {
          valueToBeAdded["roleGrpCode"] = `${value.code}`;
          valueToBeAdded["roleGrpName"] = value.name;
          valueToBeAdded["roleGrpId"] = uuidv4();
          valueToBeAdded["roles"] = [];
        } else if (path.includes("ps.") && !path.includes("subOrg")) {
          valueToBeAdded["roleCode"] = `${value.code}`;
          valueToBeAdded["roleName"] = value.name;
          valueToBeAdded["roleId"] = uuidv4();
        } else if (path.includes("psGrp") && path.includes("ps")) {
          valueToBeAdded["psCode"] = `${value.code}`;
          valueToBeAdded["psName"] = value.name;
          valueToBeAdded["psLogo"] = value.logo;
          valueToBeAdded["psId"] = uuidv4();
          valueToBeAdded["roleGrp"] = [];
        } else {
          valueToBeAdded["subOrgCode"] = `${value.code}`;
          valueToBeAdded["subOrgName"] = value.name;
          valueToBeAdded["subOrgId"] = uuidv4();
          valueToBeAdded["subOrgGrp"] = [];
          valueToBeAdded["psGrp"] = [];
        }
        break;
      default:
        // For deeper nesting, determine by path content
        if (path.endsWith("subOrg")) {
          valueToBeAdded["subOrgCode"] = `${value.code}`;
          valueToBeAdded["subOrgName"] = value.name;
          valueToBeAdded["subOrgId"] = uuidv4();
          valueToBeAdded["subOrgGrp"] = [];
          valueToBeAdded["psGrp"] = [];
        } else if (path.endsWith("subOrgGrp")) {
          valueToBeAdded["subOrgGrpCode"] = `${value.code}`;
          valueToBeAdded["subOrgGrpName"] = value.name;
          valueToBeAdded["subOrgGrpId"] = uuidv4();
          valueToBeAdded["subOrg"] = [];
        } else if (path.endsWith("psGrp")) {
          valueToBeAdded["psGrpCode"] = `${value.code}`;
          valueToBeAdded["psGrpName"] = value.name;
          valueToBeAdded["psGrpId"] = uuidv4();
          valueToBeAdded["ps"] = [];
        } else if (path.endsWith("ps")) {
          valueToBeAdded["psCode"] = `${value.code}`;
          valueToBeAdded["psName"] = value.name;
          valueToBeAdded["psLogo"] = value.logo;
          valueToBeAdded["psId"] = uuidv4();
          valueToBeAdded["roleGrp"] = [];
        } else if (path.endsWith("roleGrp")) {
          valueToBeAdded["roleGrpCode"] = `${value.code}`;
          valueToBeAdded["roleGrpName"] = value.name;
          valueToBeAdded["roleGrpId"] = uuidv4();
          valueToBeAdded["roles"] = [];
        } else if (path.endsWith("roles")) {
          valueToBeAdded["roleCode"] = `${value.code}`;
          valueToBeAdded["roleName"] = value.name;
          valueToBeAdded["roleId"] = uuidv4();
        }
        break;
    }

    const resource = getResource(path, []);
    const isExist = checkCodeExist(resource, value.code);
    if (isExist) {
      Toast("warning", "code already exists");
    } else {
      setResource(path, [...resource, valueToBeAdded]);
      setRefetchGroups((prev) => !prev);
    }
  };

  const editContent = (
    path: string,
    value: { code: string; name: string; logo?: string },
    parentCode: string,
  ) => {
    const resource = getResource(path, {});

    if (resource && typeof resource === "object") {
      Object.keys(resource).forEach((key) => {
        if (key.toLowerCase().endsWith("name")) {
          resource[key] = value.name;
        }
      });

      setResource(path, { ...resource, psLogo: value.logo });
    }
    setRefetchGroups((prev) => !prev);
  };

  const handleDeletionOfSelectedResource = (resource: any) => {
    // subfunction to get all child codes
    const collectDeletedCodes = (
      data: any,
      deletedCodes: string[] = [],
    ): string[] => {
      if (Array.isArray(data)) {
        // If it's an array, process each element
        data.forEach((item) => collectDeletedCodes(item, deletedCodes));
      } else if (typeof data === "object" && data !== null) {
        // If it's an object, check all keys
        Object.entries(data).forEach(([key, value]) => {
          if (key.toLowerCase().endsWith("code") && typeof value === "string") {
            deletedCodes.push(value);
          } else if (typeof value === "object") {
            collectDeletedCodes(value, deletedCodes);
          }
        });
      }
      return deletedCodes;
    };

    // 1️⃣ Collect all deleted codes
    const deletedCodes: string[] = collectDeletedCodes(resource);

    // 2️⃣ Check all selected states
    const selectedKeys = [
      { state: selectedOrg, setter: setSelectedOrg },
      { state: selectedPs, setter: setSelectedPs },
      { state: selectedRole, setter: setSelectedRole },
    ];

    // 3️⃣ Reset if deleted
    for (const { state, setter } of selectedKeys) {
      const shouldReset = Object.entries(state).some(
        ([key, value]) =>
          key.toLowerCase().endsWith("code") &&
          deletedCodes.includes(value as string),
      );

      if (shouldReset) setter({});
    }
  };

  const deleteResource = (path: string, deletionIndex: number) => {
    const copyOfOrgData = structuredClone(orgData);
    let resource: any[] = _.get(copyOfOrgData, path);
    if (resource[deletionIndex]) {
      handleDeletionOfSelectedResource(resource[deletionIndex]);
    }
    resource = resource.toSpliced(deletionIndex, 1);
    _.set(copyOfOrgData, path, resource);
    setOrgData(copyOfOrgData);
    setRefetchGroups((prev) => !prev);
  };

  // ============= AGGREGATE ALL PRODUCTS/ROLES =============
  const allProducts = useMemo(() => {
    const result: any[] = [];
    organizationDataWithIndexing.forEach((orgGrp: any) => {
      orgGrp?.org?.forEach((org: any) => {
        org?.psGrp?.forEach((psGrp: any) => {
          const existingGroup = result.find(
            (g) =>
              g.orgGrpCode === orgGrp.orgGrpCode &&
              g.orgCode === org.orgCode &&
              g.psGrpCode === psGrp.psGrpCode,
          );

          const products = psGrp?.ps?.map((ps: any) => ({
            orgGrpCode: orgGrp.orgGrpCode,
            orgCode: org.orgCode,
            psGrpCode: psGrp.psGrpCode,
            psGrpName: psGrp.psGrpName,
            ...ps,
          }));

          if (existingGroup) {
            existingGroup.ps.push(...products);
          } else {
            result.push({
              orgGrpCode: orgGrp.orgGrpCode,
              orgCode: org.orgCode,
              psGrpCode: psGrp.psGrpCode,
              psGrpName: psGrp.psGrpName,
              psGrpId: psGrp.psGrpId,
              originalIndex: psGrp.originalIndex,
              ps: products,
            });
          }
        });
      });
    });
    return result;
  }, [organizationDataWithIndexing]);

  const classifiedProducts = useMemo(() => {
    const selectedPsGrps = getSelectedPsGrps();
    return allProducts.map((group) => {
      const match = selectedPsGrps.find(
        (g: any) =>
          g?.psGrpCode?.split("-")?.pop() ===
          group?.psGrpCode?.split("-")?.pop(),
      );

      const psWithFlags = group.ps.map((ps: any) => {
        const exists = match?.ps?.some(
          (p: any) => p.psCode.split("-").pop() === ps.psCode.split("-").pop(),
        );
        return { ...ps, existsInCurrentOrg: !!exists };
      });

      return {
        ...group,
        ps: psWithFlags,
        existsInCurrentOrg: !!match,
      };
    });
  }, [allProducts, selectedOrg, refetchGroups, organizationDataWithIndexing]);

  const allRoles = useMemo(() => {
    const result: any[] = [];
    organizationDataWithIndexing.forEach((orgGrp: any) => {
      orgGrp.org.forEach((org: any) => {
        org.psGrp.forEach((psGrp: any) => {
          psGrp.ps.forEach((ps: any) => {
            ps.roleGrp.forEach((roleGrp: any) => {
              const existingGroup = result.find(
                (g) =>
                  g.orgGrpCode === orgGrp.orgGrpCode &&
                  g.orgCode === org.orgCode &&
                  g.psGrpCode === psGrp.psGrpCode &&
                  g.psCode === ps.psCode &&
                  g.roleGrpCode === roleGrp.roleGrpCode,
              );

              const roles =
                roleGrp.roles?.map((role: any) => ({
                  orgGrpCode: orgGrp.orgGrpCode,
                  orgCode: org.orgCode,
                  psGrpCode: psGrp.psGrpCode,
                  psGrpName: psGrp.psGrpName,
                  psCode: ps.psCode,
                  psName: ps.psName,
                  roleGrpCode: roleGrp.roleGrpCode,
                  roleGrpName: roleGrp.roleGrpName,
                  ...role,
                })) || [];

              if (existingGroup) {
                existingGroup.roles.push(...roles);
              } else {
                result.push({
                  orgGrpCode: orgGrp.orgGrpCode,
                  orgCode: org.orgCode,
                  psGrpCode: psGrp.psGrpCode,
                  psGrpName: psGrp.psGrpName,
                  psCode: ps.psCode,
                  psName: ps.psName,
                  roleGrpCode: roleGrp.roleGrpCode,
                  roleGrpName: roleGrp.roleGrpName,
                  roleGrpId: roleGrp.roleGrpId,
                  originalIndex: roleGrp.originalIndex,
                  roles,
                });
              }
            });
          });
        });
      });
    });
    return result;
  }, [organizationDataWithIndexing]);

  const classifiedRoles = useMemo(() => {
    const selectedRoleGrps = getSelectedRoleGrps();
    return allRoles.map((group) => {
      const matchRoleGrp = selectedRoleGrps.find(
        (rg: any) =>
          rg.roleGrpCode.split("-").pop() ===
          group.roleGrpCode.split("-").pop(),
      );

      const rolesWithFlags = group.roles.map((role: any) => {
        const exists = matchRoleGrp?.roles?.some(
          (r: any) =>
            r.roleCode.split("-").pop() === role.roleCode.split("-").pop(),
        );
        return { ...role, existsInCurrentRoleGrp: !!exists };
      });

      return {
        ...group,
        roles: rolesWithFlags,
        existsInCurrentRoleGrp: !!matchRoleGrp,
      };
    });
  }, [allRoles, selectedPs, refetchGroups, organizationDataWithIndexing]);

  // ============= UPDATE RECURSIVELY =============
  const updateRecursively = (
    data: any,
    {
      replaceCode = false,
      sourceCode = "",
      targetCode = "",
      replaceIds = false,
    } = {},
  ): any => {
    if (Array.isArray(data)) {
      return data.map((item) =>
        updateRecursively(item, {
          replaceCode,
          sourceCode,
          targetCode,
          replaceIds,
        }),
      );
    }

    if (typeof data === "object" && data !== null) {
      const updated: Record<string, any> = {};

      for (const [key, value] of Object.entries(data)) {
        if (replaceIds && key.toLowerCase().endsWith("id")) {
          updated[key] = uuidv4();
        } else if (
          replaceCode &&
          key.toLowerCase().endsWith("code") &&
          typeof value === "string"
        ) {
          updated[key] = value.replace(sourceCode, targetCode);
        } else if (typeof value === "object") {
          updated[key] = updateRecursively(value, {
            replaceCode,
            sourceCode,
            targetCode,
            replaceIds,
          });
        } else {
          updated[key] = value;
        }
      }

      return updated;
    }

    return data;
  };

  // ============= ADD TO CONTEXT HANDLERS =============
  const handleAddProductToSelectedOrg = (
    productservice: any,
    productservicegroup: any,
  ) => {
    const resource = getResource(selectedOrg?.path, []);
    const isPsGrpExist = checkCodeExist(
      resource,
      productservicegroup?.psGrpCode,
    );

    if (isPsGrpExist) {
      const existingPsGrp = resource.find(
        (psg: any) =>
          psg.psGrpCode.split("-").pop() ==
          productservicegroup?.psGrpCode?.split("-").pop(),
      );
      const existingPsGrpIndex = resource.findIndex(
        (psg: any) =>
          psg.psGrpCode.split("-").pop() ==
          productservicegroup?.psGrpCode?.split("-").pop(),
      );
      const psList = getResource(
        `${selectedOrg?.path}.${existingPsGrpIndex}.ps`,
        [],
      );
      const productserviceNeedToAdd = updateRecursively(
        {
          psCode: productservice.psCode,
          psName: productservice.psName,
          psId: productservice.psId,
          roleGrp: productservice.roleGrp,
        },
        {
          replaceIds: true,
          replaceCode: true,
          sourceCode: productservicegroup?.psGrpCode,
          targetCode: existingPsGrp?.psGrpCode,
        },
      );
      setResource(`${selectedOrg?.path}.${existingPsGrpIndex}.ps`, [
        ...psList,
        productserviceNeedToAdd,
      ]);
    } else {
      const psGrpNeedToAdd = updateRecursively(
        {
          psGrpCode: productservicegroup.psGrpCode,
          psGrpName: productservicegroup.psGrpName,
          psGrpId: productservicegroup.psGrpId,
          ps: [
            {
              psCode: productservice.psCode,
              psName: productservice.psName,
              psId: productservice.psId,
              roleGrp: productservice.roleGrp,
            },
          ],
        },
        {
          replaceCode: true,
          sourceCode: productservicegroup?.orgCode,
          targetCode: selectedOrg?.orgCode,
          replaceIds: true,
        },
      );
      setResource(selectedOrg?.path, [...resource, psGrpNeedToAdd]);
    }
    setRefetchGroups((prev) => !prev);
    handleResetSearchFilters();
  };

  const handleAddRoleToSelectedProduct = (role: any, roleGrp: any) => {
    const resource = getResource(selectedPs?.path, []);
    const isroleGrpExist = checkCodeExist(resource, roleGrp?.roleGrpCode);
    if (isroleGrpExist) {
      const existingRoleGrp = resource.find(
        (psg: any) =>
          psg.roleGrpCode.split("-").pop() ==
          roleGrp?.roleGrpCode?.split("-").pop(),
      );
      const existingRoleGrpIndex = resource.findIndex(
        (psg: any) =>
          psg.roleGrpCode.split("-").pop() ==
          roleGrp?.roleGrpCode?.split("-").pop(),
      );
      const rolesList = getResource(
        `${selectedPs?.path}.${existingRoleGrpIndex}.roles`,
        [],
      );

      const roleNeedToAdd = updateRecursively(
        {
          roleCode: role.roleCode,
          roleName: role.roleName,
          roleId: role.roleId,
        },
        {
          replaceIds: true,
          replaceCode: true,
          sourceCode: roleGrp?.roleGrpCode,
          targetCode: existingRoleGrp?.roleGrpCode,
        },
      );
      setResource(`${selectedPs?.path}.${existingRoleGrpIndex}.roles`, [
        ...rolesList,
        roleNeedToAdd,
      ]);
    } else {
      const roleGrpNeedToAdd = updateRecursively(
        {
          roleGrpCode: roleGrp.roleGrpCode,
          roleGrpName: roleGrp.roleGrpName,
          roleGrpId: roleGrp.roleGrpId,
          roles: [
            {
              roleCode: role.roleCode,
              roleName: role.roleName,
              roleId: role.roleId,
            },
          ],
        },
        {
          replaceCode: true,
          sourceCode: roleGrp?.psCode,
          targetCode: selectedPs?.psCode,
          replaceIds: true,
        },
      );
      setResource(selectedPs?.path, [...resource, roleGrpNeedToAdd]);
    }
    setRefetchGroups((prev) => !prev);
    handleResetSearchFilters();
  };

  const handleDroppingOfResource = (
    path: string,
    data: any,
    sourceCodePrefix: string,
    targetCodePrefix: string,
  ) => {
    const resource = getResource(path, []);
    const codeValueToCheck = Object.entries(data).find(
      ([key, value]) =>
        key.toLowerCase().endsWith("code") && typeof value == "string",
    )?.[1];
    if (!codeValueToCheck) {
      Toast("warning", "code not found");
      return;
    }
    const isCodeExist = checkCodeExist(resource, codeValueToCheck as string);
    if (isCodeExist) {
      Toast("warning", "Can't drop here as same code exist in target");
      return;
    }
    const resourceToBeAddded = updateRecursively(data, {
      replaceCode: true,
      replaceIds: true,
      sourceCode: sourceCodePrefix,
      targetCode: targetCodePrefix,
    });
    setResource(path, [...resource, resourceToBeAddded]);
    setRefetchGroups((prev) => !prev);
  };

  const blocks = useMemo(() => {
    const data = [
      {
        icon: (
          <LuBuilding2 className="w-[0.7vw] h-[0.7vw] text-torus-accent-color " />
        ),
        group: selectedOrg.orgGrpName,
        title: selectedOrg.orgName,
        subtitle: selectedOrg.orgCode,
      },
      {
        icon: (
          <BiPackage className="w-[0.7vw] h-[0.7vw] text-torus-accent-color" />
        ),
        group: selectedPs.psGrpName,
        title: selectedPs.psName,
        subtitle: selectedPs.psCode,
      },
      {
        icon: (
          <RiUserShared2Fill className="w-[0.7vw] h-[0.7vw] text-torus-accent-color " />
        ),
        group: selectedRole.roleGrpName,
        title: selectedRole.roleCount
          ? `${selectedRole.roleCount} Role(s)`
          : "",
      },
    ];
    return data;
  }, [selectedOrg, selectedPs, selectedRole]);

  return (
    <OprMatrixContext.Provider
      value={{
        collapsedItems,
        toggleDropdown,
        isSearchOpen,
        searchTerm,
        handleDroppingOfResource,
      }}
    >
      <div className="flex flex-col w-full h-full gap-3  min-w-0 overflow-hidden">
        <div className="flex items-center justify-center bg-torus-bg-card h-[20vh] w-full rounded-lg min-w-0 overflow-hidden">
          {blocks.map((block, idx) => (
            <div key={idx} className="flex items-center gap-[2VW]">
              {/* Circle */}
              <div className="group flex flex-col items-center gap-[0.5vh] w-[8vw] bg-torus-bg-card  p-[1vh] transition-all duration-300 cursor-pointer hover:scale-[1.03]">
                {/* Icon */}
                <div
                  className={cn(
                    "w-[2.5vw] h-[2.5vw] rounded-full flex items-center justify-center shadow-sm bg-torus-bg transition-all duration-300 group-hover:scale-110",
                    !block?.group || !block?.title ? "w-[3.5vw] h-[3.5vw]" : "",
                  )}
                >
                  {block.icon}
                </div>

                {/* Text */}
                <div className="flex flex-col items-center w-full gap-[0.2vh] overflow-hidden">
                  <span
                    style={{ fontSize: `${fontSize * 0.6}vw` }}
                    className="text-torus-accent-color text-center text-nowrap truncate w-full 
      transition-all duration-300 transform group-hover:-translate-y-[1px]"
                  >
                    {block?.group}
                  </span>

                  <h3
                    style={{ fontSize: `${fontSize * 0.8}vw` }}
                    className="text-torus-text font-semibold text-center text-nowrap truncate w-full 
      transition-all duration-300 transform group-hover:-translate-y-[1px] group-hover:scale-105"
                  >
                    {block?.title}
                  </h3>

                  <p
                    style={{ fontSize: `${fontSize * 0.6}vw` }}
                    className="text-torus-text-opacity-35 text-center text-nowrap truncate w-full 
      transition-all duration-300 opacity-80 group-hover:opacity-100 group-hover:translate-y-[1px]"
                  >
                    {block.subtitle}
                  </p>
                </div>
              </div>

              {/* Arrow */}
              {idx < blocks.length - 1 && (
                <div className="mx-4 text-gray-400 text-lg">→</div>
              )}
            </div>
          ))}
        </div>
        <div className="flex w-full gap-3 items-start flex-1 overflow-hidden">
          {/* ============= ORGANIZATION COLUMN ============= */}
          <div className="flex flex-col flex-1 min-w-0 h-full border rounded-lg border-torus-border">
            <ColumnHeader
              title="Organization"
              searchKey="org"
              isSearchOpen={isSearchOpen}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              setIsSearchOpen={setIsSearchOpen}
              addModalContent={(close) => (
                <AddGroupLevelModal
                  close={close}
                  path={`${orgData.length}`}
                  addFunction={addContent}
                  parentCode=""
                  modalTitle="Add Organization Group"
                  modalSubText="Create a new organization group to organize your organizations."
                  resourceField="organization group"
                />
              )}
            />

            <div className="flex flex-col gap-[1vh] px-[.5vw] py-[1.5vh] w-full h-[60vh] overflow-y-auto">
              {organizationDataWithIndexing
                .filter((group: any) => {
                  if (isSearchOpen !== "org") return true;
                  const term = searchTerm.toLowerCase();

                  // Check if group name matches
                  if (group.orgGrpName.toLowerCase().includes(term)) {
                    return true;
                  }

                  // Check if any org or subOrg in this group matches
                  return group.org.some((org: any) =>
                    hasMatchingOrgOrSubOrg(org, searchTerm),
                  );
                })
                .map((orgGrp: any, orgGrpIndex: number) => (
                  <React.Fragment key={orgGrpIndex}>
                    <RenderGroup
                      item={orgGrp}
                      displayCode={orgGrp.orgGrpCode}
                      displayName={orgGrp.orgGrpName}
                      codePrefix={""}
                      itemId={orgGrp.orgGrpId}
                      resourceField="Organization"
                      contextKey="org"
                      addModalContent={(close) => (
                        <AddGroupLevelModal
                          close={close}
                          path={`${orgGrp?.originalIndex}.org`}
                          addFunction={addContent}
                          parentCode={`${orgGrp.orgGrpCode}-`}
                          modalTitle="Add Organization"
                          modalSubText="Create a new organization in this group."
                          resourceField="organization"
                        />
                      )}
                      onDelete={() => {
                        if (assignedOPRList.includes(orgGrp?.orgGrpId)) {
                          Toast(
                            "warning",
                            "Can't delete this organization group as it assigned to a template",
                          );
                          return;
                        }
                        if (orgGrp?.opr_mx_id) {
                          setDeletedMatrixIds((prev) => [
                            ...prev,
                            orgGrp.opr_mx_id,
                          ]);
                        }
                        setOrgData((prev: any) =>
                          prev.toSpliced(orgGrp?.originalIndex, 1),
                        );
                        handleDeletionOfSelectedResource(
                          orgData[orgGrp?.originalIndex],
                        );
                        setRefetchGroups((prev) => !prev);
                      }}
                      onEdit={(close) => (
                        <AddGroupLevelModal
                          close={close}
                          path={`${orgGrp?.originalIndex}`}
                          addFunction={editContent}
                          parentCode={``}
                          modalTitle="Edit Organization group"
                          modalSubText="Update a organization group."
                          resourceField="organization group"
                          resource={{
                            code: orgGrp.orgGrpCode,
                            name: orgGrp.orgGrpName,
                          }}
                        />
                      )}
                      path={`${orgGrp?.originalIndex}.org`}
                    >
                      {orgGrp.org.map((org: any, orgIndex: number) => (
                        <RenderChild
                          item={org}
                          displayName={org.orgName}
                          displayCode={org.orgCode}
                          codePrefix={`${orgGrp.orgGrpCode}-`}
                          isSelected={selectedOrg.id === org.orgId}
                          existsInContext={true}
                          onClick={() =>
                            handleOrgClick({
                              orgGrpCode: orgGrp.orgGrpCode,
                              orgGrpName: orgGrp.orgGrpName,
                              orgName: org.orgName,
                              orgCode: org.orgCode,
                              path: `${orgGrp?.originalIndex}.org.${org?.originalIndex}.psGrp`,
                              id: org.orgId,
                            })
                          }
                          onDelete={
                            isSearchOpen === "org"
                              ? null
                              : () => {
                                  if (assignedOPRList.includes(org.orgId)) {
                                    Toast(
                                      "warning",
                                      "Can't delete this organization as it assigned to a template",
                                    );
                                    return;
                                  }
                                  deleteResource(
                                    `${orgGrp?.originalIndex}.org`,
                                    org?.originalIndex,
                                  );
                                }
                          }
                          onEdit={(close) => (
                            <AddGroupLevelModal
                              close={close}
                              path={`${orgGrp?.originalIndex}.org.${org?.originalIndex}`}
                              addFunction={editContent}
                              parentCode={`${orgGrp.orgGrpCode}-`}
                              modalTitle="Edit Organization"
                              modalSubText="Update a organization."
                              resourceField="organization"
                              resource={{
                                code: org.orgCode,
                                name: org.orgName,
                              }}
                            />
                          )}
                          resourceField="org"
                          key={org.orgId}
                        >
                          {/* Add nested subOrgGrp rendering */}
                          {org?.subOrgGrp?.map(
                            (sub: any, suborgIndex: number) => {
                              return (
                                <RenderSubOrg
                                  key={sub.subOrgGrpId}
                                  subOrgGrp={sub}
                                  subOrgGrpIndex={suborgIndex}
                                  parentPath={`${orgGrp?.originalIndex}.org.${org?.originalIndex}.subOrgGrp`}
                                  parentCode={org.orgCode}
                                  assignedOPRList={assignedOPRList}
                                  deleteResource={deleteResource}
                                  handleOrgClick={handleOrgClick}
                                  editContent={editContent}
                                  addContent={addContent}
                                  isSearchOpen={isSearchOpen}
                                  searchTerm={searchTerm}
                                  orgGrpCode={orgGrp.orgGrpCode}
                                  orgGrpName={orgGrp.orgGrpName}
                                  selectedOrg={selectedOrg}
                                />
                              );
                            },
                          )}
                        </RenderChild>
                      ))}
                    </RenderGroup>
                  </React.Fragment>
                ))}
            </div>
          </div>

          {/* ============= PRODUCTS/SERVICES COLUMN ============= */}
          <div className="flex flex-col flex-1 min-w-0 h-full border rounded-lg border-torus-border">
            <ColumnHeader
              title="Products/Services"
              searchKey="product"
              isSearchOpen={isSearchOpen}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              setIsSearchOpen={setIsSearchOpen}
              isAddDisabled={!Object.entries(selectedOrg).length}
              addModalContent={(close) => (
                <AddGroupLevelModal
                  close={close}
                  path={`${selectedOrg?.path}`}
                  addFunction={addContent}
                  parentCode={`${selectedOrg?.orgCode}-`}
                  modalTitle="Add Product Group"
                  modalSubText="Create a new product group to organize your products."
                  resourceField="product group"
                />
              )}
            />

            <div className="flex flex-col gap-[1vh] px-[.5vw] py-[1.5vh] w-full h-[60vh] overflow-y-auto">
              {(isSearchOpen === "product" && searchTerm
                ? classifiedProducts.filter((group) =>
                    hasMatchingPsGrpOrPs(group, searchTerm),
                  )
                : (getSelectedPsGrps() ?? [])
              ).map((psg: any, psgIndex: number) => (
                
                <React.Fragment key={psgIndex}>
                  <RenderGroup
                    item={psg}
                    displayCode={psg.psGrpCode}
                    displayName={psg.psGrpName}
                    codePrefix={`${selectedOrg.orgCode}-`}
                    itemId={psg.psGrpId}
                    resourceField="Product"
                    contextKey="product"
                    onDelete={
                      isSearchOpen === "product"
                        ? null
                        : () => {
                            if (assignedOPRList.includes(psg?.psGrpId)) {
                              Toast(
                                "warning",
                                "Can't delete this product/service group as it assigned to a template",
                              );
                              return;
                            }
                            deleteResource(
                              selectedOrg.path,
                              psg?.originalIndex,
                            );
                          }
                    }
                    addModalContent={(close) => (                      
                      <AddGroupLevelModal
                        close={close}
                        path={`${selectedOrg.path}.${psg?.originalIndex}.ps`}
                        addFunction={addContent}
                        parentCode={`${psg.psGrpCode}-`}
                        modalTitle="Add Product"
                        modalSubText="Create a new product in this group."
                        resourceField="product"
                      />
                    )}
                    onEdit={(close) => (
                      <AddGroupLevelModal
                        close={close}
                        path={`${selectedOrg.path}.${psg?.originalIndex}`}
                        addFunction={editContent}
                        parentCode={`${selectedOrg.orgCode}-`}
                        modalTitle="Edit Product group"
                        modalSubText="Update a product group."
                        resourceField="product group"
                        resource={{
                          code: psg.psGrpCode,
                          name: psg.psGrpName,
                        }}
                      />
                    )}
                    path={`${selectedOrg.path}.${psg?.originalIndex}.ps`}
                  >
                    {psg.ps
                      .filter((val: any) =>
                        isSearchOpen === "product" && searchTerm
                          ? val.psName
                              .toLowerCase()
                              .includes(searchTerm.toLowerCase())
                          : true,
                      )
                      .map((ps: any, psIndex: number) => {
                        const isExist =
                          isSearchOpen === "product"
                            ? ps?.existsInCurrentOrg
                            : true;

                        return (
                          <RenderChild
                            item={ps}
                            displayName={ps.psName}
                            displayCode={ps.psCode}
                            codePrefix={`${psg.psGrpCode}-`}
                            isSelected={selectedPs.id === ps.psId}
                            onClick={() =>
                              handlePsClick({
                                psGrpCode: psg.psGrpCode,
                                psGrpName: psg.psGrpName,
                                psCode: ps.psCode,
                                psName: ps.psName,
                                path: `${selectedOrg.path}.${psg?.originalIndex}.ps.${ps?.originalIndex}.roleGrp`,
                                id: ps.psId,
                              })
                            }
                            existsInContext={isExist}
                            onAddToContext={
                              !isExist
                                ? () => handleAddProductToSelectedOrg(ps, psg)
                                : undefined
                            }
                            onDelete={
                              isSearchOpen === "product"
                                ? null
                                : () => {
                                    if (assignedOPRList.includes(ps.psId)) {
                                      Toast(
                                        "warning",
                                        "Can't delete this product as it assigned to a template",
                                      );
                                      return;
                                    }
                                    deleteResource(
                                      `${selectedOrg.path}.${psg?.originalIndex}.ps`,
                                      ps?.originalIndex,
                                    );
                                  }
                            }
                            onEdit={(close) => (
                              <AddGroupLevelModal
                                close={close}
                                path={`${selectedOrg.path}.${psg?.originalIndex}.ps.${ps?.originalIndex}`}
                                addFunction={editContent}
                                parentCode={`${psg.psGrpCode}-`}
                                modalTitle="Edit Product"
                                modalSubText="Update a product."
                                resourceField="product"
                                resource={{
                                  code: ps.psCode,
                                  name: ps.psName,
                                  logo: ps.psLogo,
                                }}
                              />
                            )}
                            resourceField="product"
                            key={ps.psId}
                          />
                        );
                      })}
                  </RenderGroup>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* ============= ROLES COLUMN ============= */}
          <div className="flex flex-col flex-1 min-w-0 h-full border rounded-lg border-torus-border">
            <ColumnHeader
              title="Roles"
              searchKey="role"
              isSearchOpen={isSearchOpen}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              setIsSearchOpen={setIsSearchOpen}
              isAddDisabled={!Object.entries(selectedPs).length}
              addModalContent={(close) => (
                <AddGroupLevelModal
                  close={close}
                  path={`${selectedPs.path}`}
                  addFunction={addContent}
                  parentCode={`${selectedPs.psCode}-`}
                  modalTitle="Add Role Group"
                  modalSubText="Create a new role group to organize your roles."
                  resourceField="role group"
                />
              )}
            />

            <div className="flex flex-col gap-[1vh] px-[.5vw] py-[1.5vh] w-full h-[60vh] overflow-y-auto">
              {(isSearchOpen === "role" && searchTerm
                ? classifiedRoles.filter((group) =>
                    hasMatchingRoleGrpOrRole(group, searchTerm),
                  )
                : (getSelectedRoleGrps() ?? [])
              ).map((roleGrp: any, roleGrpIndex: number) => (
                <React.Fragment key={roleGrpIndex}>
                  <RenderGroup
                    item={roleGrp}
                    displayCode={roleGrp.roleGrpCode}
                    displayName={roleGrp.roleGrpName}
                    codePrefix={`${selectedPs.psCode}-`}
                    itemId={roleGrp.roleGrpId}
                    resourceField="Role"
                    contextKey="role"
                    addModalContent={(close) => (
                      <AddGroupLevelModal
                        close={close}
                        path={`${selectedPs.path}.${roleGrp?.originalIndex}.roles`}
                        addFunction={addContent}
                        parentCode={`${roleGrp?.roleGrpCode}-`}
                        modalTitle="Add Role"
                        modalSubText="Create a new role in this group."
                        resourceField="role"
                      />
                    )}
                    onDelete={
                      isSearchOpen === "role"
                        ? null
                        : () => {
                            if (assignedOPRList.includes(roleGrp?.roleGrpId)) {
                              Toast(
                                "warning",
                                "Can't delete this role group as it assigned to a template",
                              );
                              return;
                            }
                            deleteResource(
                              selectedPs.path,
                              roleGrp?.originalIndex,
                            );
                          }
                    }
                    onEdit={(close) => (
                      <AddGroupLevelModal
                        close={close}
                        path={`${selectedPs.path}.${roleGrp?.originalIndex}`}
                        addFunction={editContent}
                        parentCode={`${selectedPs.psCode}-`}
                        modalTitle="Edit Role group"
                        modalSubText="Update a role group."
                        resourceField="role group"
                        resource={{
                          code: roleGrp.roleGrpCode,
                          name: roleGrp.roleGrpName,
                        }}
                      />
                    )}
                    path={`${selectedPs.path}.${roleGrp?.originalIndex}.roles`}
                  >
                    {roleGrp.roles
                      .filter((role: any) =>
                        isSearchOpen === "role" && searchTerm
                          ? role.roleName
                              .toLowerCase()
                              .includes(searchTerm.toLowerCase())
                          : true,
                      )
                      .map((role: any, roleIndex: number) => {
                        const isExist =
                          isSearchOpen === "role"
                            ? role.existsInCurrentRoleGrp
                            : true;

                        return (
                          <RenderChild
                            item={role}
                            displayName={role.roleName}
                            displayCode={role.roleCode}
                            codePrefix={`${roleGrp.roleGrpCode}-`}
                            isSelected={selectedRole.id === role.roleId}
                            onClick={() =>
                              handleRoleClick({
                                roleGrpCode: roleGrp.roleGrpCode,
                                roleGrpName: roleGrp.roleGrpName,
                                roleCode: role.roleCode,
                                roleName: role.roleName,
                                roleCount: roleGrp.roles?.length ?? 0,
                                path: `${selectedPs.path}.${roleGrp?.originalIndex}.roles.${role?.originalIndex}`,
                                id: role.roleId,
                              })
                            }
                            existsInContext={isExist}
                            onAddToContext={
                              !isExist
                                ? () =>
                                    handleAddRoleToSelectedProduct(
                                      role,
                                      roleGrp,
                                    )
                                : undefined
                            }
                            onDelete={
                              isSearchOpen === "role"
                                ? null
                                : () => {
                                    if (assignedOPRList.includes(role.roleId)) {
                                      Toast(
                                        "warning",
                                        "Can't delete this role as it assigned to a template",
                                      );
                                      return;
                                    }
                                    deleteResource(
                                      `${selectedPs.path}.${roleGrp?.originalIndex}.roles`,
                                      role?.originalIndex,
                                    );
                                  }
                            }
                            onEdit={(close) => (
                              <AddGroupLevelModal
                                close={close}
                                path={`${selectedPs.path}.${roleGrp?.originalIndex}.roles.${role?.originalIndex}`}
                                addFunction={editContent}
                                parentCode={`${roleGrp.roleGrpCode}-`}
                                modalTitle="Edit Role"
                                modalSubText="Update a role."
                                resourceField="role"
                                resource={{
                                  code: role.roleCode,
                                  name: role.roleName,
                                }}
                              />
                            )}
                            resourceField="role"
                            key={role.roleId}
                          />
                        );
                      })}
                  </RenderGroup>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>
    </OprMatrixContext.Provider>
  );
};

export default OPR;

export function useOPRMatrix() {
  const context = useContext(OprMatrixContext);
  if (!context) {
    throw new Error(
      "useOPRMatrix must be used within a OprMatrixContext Provider",
    );
  }
  return context;
}
