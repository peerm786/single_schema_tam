import _ from "lodash";
import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Button, Input } from "react-aria-components";
import { BiPackage } from "react-icons/bi";
import { LuBuilding2 } from "react-icons/lu";
import { RiUserShared2Fill } from "react-icons/ri";
import RenderChild from "./RenderChild";
import RenderGroup from "./RenderGrp";
import RenderSubOrg from "./RenderSubOrg";
import { Multiply, SearchIcon } from "@/app/[tenant]/constants/SVGApplications";
import { hexWithOpacity } from "@/lib/utils/utility";
import { useAppearanceStore } from "@/lib/store/appearance";

const fontSize = 1;
const OprMatrixContext: React.Context<any> = React.createContext(null);

const ColumnHeader = ({
  title,
  searchKey,
  isSearchOpen,
  searchTerm,
  setSearchTerm,
  setIsSearchOpen,
  accentColor,
  fontSize,
  isAddDisabled = false,
}: {
  title: string;
  searchKey: string;
  isSearchOpen: string;
  searchTerm: string;
  setSearchTerm: (searchTerm: string) => void;
  setIsSearchOpen: (searchKey: string) => void;
  accentColor: string;
  fontSize: number;
  isAddDisabled?: boolean;
}) => {
  return (
    <div className="flex w-full items-center justify-between rounded border border-torus-border bg-torus-bg-card px-[.5vw] py-[1vh] text-torus-text">
      <h1 style={{ fontSize: `${fontSize * 0.8}vw` }} className="font-semibold">
        {title}
      </h1>
      <div>
        {isSearchOpen === searchKey ? (
          <div className="flex w-[8vw] gap-[.5vw]">
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search..."
              onFocus={(e) => (e.target.style.borderColor = accentColor)}
              onBlur={(e) =>
                (e.target.style.borderColor = "var(--torus-text-opacity-15")
              }
              className={`w-full rounded-xl border border-torus-border bg-torus-bg px-[.5vw]  text-[0.72vw] text-torus-text focus:outline-none`}
            />
            <Button
              className={"outline-none"}
              onPress={() => setIsSearchOpen("")}
            >
              <Multiply height=".72vw" width=".72vw" fill={"var(--torus-text)"} />
            </Button>
          </div>
        ) : (
          <div className="flex gap-[.5vw]">
            <Button
              onPress={() => setIsSearchOpen(searchKey)}
              className={
                "outline-none disabled:text-torus-text/60  disabled:opacity-50"
              }
              isDisabled={isAddDisabled && searchKey !== "org"}
            >
              <SearchIcon
              //  className={'size-[0.72vw] stroke-current'}
              />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

const SchedulerOPRSelector = ({
  orgData,
  selected,
  setSelected,
}: {
  orgData: any;
  selected: any;
  setSelected: any;
}) => {
  const { accentColor } = useAppearanceStore();
  const [isSearchOpen, setIsSearchOpen] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [collapsedItems, setCollapsedItems] = useState<Record<string, boolean>>({});
  const [selectedOrg, setSelectedOrg] = useState({ ...selected?.org });
  const [selectedPs, setSelectedPs] = useState({ ...selected?.ps });
  const [selectedRole, setSelectedRole] = useState({ ...selected?.role });

  useEffect(() => {
    setSelectedOrg({ ...selected?.org });
    setSelectedPs({ ...selected?.ps });
    setSelectedRole({ ...selected?.role });
  }, [orgData]);

  useEffect(() => {
    setSelected?.({
      org: selectedOrg,
      ps: selectedPs,
      role: selectedRole,
    });
  }, [selectedOrg, selectedPs, selectedRole]);

  // ============= UTILITY FUNCTIONS =============
  const assignOriginalIndex = (data:any) => {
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
      const result :any = {};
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

  const getResource = (requestedPath:string, desiredDataType: {} | []) => {
    const copyOfOrgData = structuredClone(organizationDataWithIndexing);
    const requestedResource = _.get(copyOfOrgData, requestedPath);
    return requestedResource ? requestedResource : desiredDataType;
  };

  // ============= SELECTION HANDLERS =============
  const handleOrgClick = (obj:any) => {
    handleResetSearchFilters();
    setSelectedOrg(obj);
    const requiredPsGroup = getResource(`${obj["path"]}.0`, {});
    if (requiredPsGroup && typeof requiredPsGroup?.["ps"]?.[0] == "object") {
      handlePsClick({
        psGrpName: requiredPsGroup.psGrpName,
        psGrpCode: requiredPsGroup.psGrpCode,
        psName: requiredPsGroup?.["ps"][0]["psName"],
        psCode: requiredPsGroup?.["ps"][0]["psCode"],
        path: `${obj["path"]}.0.ps.0.roleGrp`,
        id: requiredPsGroup?.["ps"][0]["psId"],
      });
    } else {
      setSelectedPs({});
      setSelectedRole({});
    }
  };

  const handlePsClick = (obj:any) => {
    handleResetSearchFilters();
    setSelectedPs(obj);
    const requiredRoleGrp = getResource(`${obj["path"]}.0`, {});
    if (requiredRoleGrp && typeof requiredRoleGrp?.["roles"]?.[0] == "object") {
      handleRoleClick({
        roleGrpName: requiredRoleGrp.roleGrpName,
        roleGrpCode: requiredRoleGrp.roleGrpCode,
        roleName: requiredRoleGrp?.["roles"][0]["roleName"],
        roleCode: requiredRoleGrp?.["roles"][0]["roleCode"],
        roleCount: requiredRoleGrp?.["roles"]?.length ?? 0,
        path: `${obj["path"]}.0.roles.0`,
        id: requiredRoleGrp?.["roles"][0]["roleId"],
      });
    } else {
      setSelectedRole({});
    }
  };

  const handleRoleClick = (obj:any) => {
    handleResetSearchFilters();
    setSelectedRole(obj);
  };

  const getSelectedPsGrps = useCallback(() => {
    if (selectedOrg && selectedOrg?.path) {
      return getResource(selectedOrg?.path, []);
    }
    return [];
  }, [selectedOrg]);

  const getSelectedRoleGrps = useCallback(() => {
    if (selectedPs && selectedPs?.path) {
      return getResource(selectedPs?.path, []);
    }
    return [];
  }, [selectedPs]);

  const allProducts = useMemo(() => {
    const result :any = [];
    organizationDataWithIndexing.forEach((orgGrp:any) => {
      orgGrp?.org?.forEach((org:any) => {
        org?.psGrp?.forEach((psGrp:any) => {
          const existingGroup = result.find(
            (g:any) =>
              g.orgGrpCode === orgGrp.orgGrpCode &&
              g.orgCode === org.orgCode &&
              g.psGrpCode === psGrp.psGrpCode
          );

          const products = psGrp?.ps?.map((ps:any) => ({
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
    return allProducts.map((group:any) => {
      const match = selectedPsGrps.find(
        (g:any) =>
          g?.psGrpCode?.split("-")?.pop() ===
          group?.psGrpCode?.split("-")?.pop()
      );

      const psWithFlags = group.ps.map((ps:any) => {
        const exists = match?.ps?.some(
          (p:any) => p.psCode.split("-").pop() === ps.psCode.split("-").pop()
        );
        return { ...ps, existsInCurrentOrg: !!exists };
      });

      return {
        ...group,
        ps: psWithFlags,
        existsInCurrentOrg: !!match,
      };
    });
  }, [allProducts, selectedOrg, organizationDataWithIndexing]);

  const allRoles = useMemo(() => {
    const result:any = [];
    organizationDataWithIndexing.forEach((orgGrp:any) => {
      orgGrp.org.forEach((org:any) => {
        org.psGrp.forEach((psGrp:any) => {
          psGrp.ps.forEach((ps:any) => {
            ps.roleGrp.forEach((roleGrp:any) => {
              const existingGroup = result.find(
                (g:any) =>
                  g.orgGrpCode === orgGrp.orgGrpCode &&
                  g.orgCode === org.orgCode &&
                  g.psGrpCode === psGrp.psGrpCode &&
                  g.psCode === ps.psCode &&
                  g.roleGrpCode === roleGrp.roleGrpCode
              );

              const roles =
                roleGrp.roles?.map((role:any) => ({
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
    return allRoles.map((group:any) => {
      const matchRoleGrp = selectedRoleGrps.find(
        (rg:any) =>
          rg.roleGrpCode.split("-").pop() === group.roleGrpCode.split("-").pop()
      );

      const rolesWithFlags = group.roles.map((role:any) => {
        const exists = matchRoleGrp?.roles?.some(
          (r:any) => r.roleCode.split("-").pop() === role.roleCode.split("-").pop()
        );
        return { ...role, existsInCurrentRoleGrp: !!exists };
      });

      return {
        ...group,
        roles: rolesWithFlags,
        existsInCurrentRoleGrp: !!matchRoleGrp,
      };
    });
  }, [allRoles, selectedPs, organizationDataWithIndexing]);

  const blocks = useMemo(() => {
    const data = [
      {
        icon: (
          <LuBuilding2
            className="h-[0.7vw] w-[0.7vw]"
            style={{
              color: "var(--torus-text)",
            }}
          />
        ),
        group: selectedOrg.orgGrpName,
        title: selectedOrg.orgName,
        subtitle: selectedOrg.orgCode,
      },
      {
        icon: (
          <BiPackage
            className="h-[0.7vw] w-[0.7vw]"
            style={{
              color: "var(--torus-text)",
            }}
          />
        ),
        group: selectedPs.psGrpName,
        title: selectedPs.psName,
        subtitle: selectedPs.psCode,
      },
      {
        icon: (
          <RiUserShared2Fill
            className="h-[0.7vw] w-[0.7vw]"
            style={{
              color: "var(--torus-text)",
            }}
          />
        ),
        group: selectedRole.roleGrpName,
        title: `${selectedRole.roleCount} Role(s)`,
        subtitle: "Assigned",
      },
    ];
    if (
      Object.keys(selectedOrg).length &&
      Object.keys(selectedPs).length &&
      Object.keys(selectedRole).length
    ) {
      return data;
    } else if (
      Object.keys(selectedOrg).length &&
      Object.keys(selectedPs).length
    ) {
      return data.slice(0, 2);
    } else if (Object.keys(selectedOrg).length) {
      return data.slice(0, 1);
    } else {
      return [];
    }
  }, [selectedOrg, selectedPs, selectedRole]);

  return (
    <OprMatrixContext.Provider
      value={{
        collapsedItems,
        toggleDropdown,
        isSearchOpen,
        searchTerm,
      }}
    >
      <div className="flex h-full min-h-0 w-full flex-col gap-[2vh]">
        {blocks.length > 0 && (
          <div className="flex min-h-[20vh] w-full items-center justify-center rounded-lg bg-torus-bg-card text-torus-text">
            {blocks.map((block, idx) => (
              <div key={idx} className="flex items-center gap-[2VW]">
                {/* Circle */}
                <div className="flex w-[8vw] flex-col items-center gap-[0.5vh]">
                  <div
                    style={{
                      backgroundColor: hexWithOpacity(accentColor, 0.8),
                    }}
                    className={`flex h-[2.5vw] w-[2.5vw] items-center justify-center rounded-full shadow-sm`}
                  >
                    {block.icon}
                  </div>

                  {/* Texts */}
                  <div className="flex w-full flex-col items-center">
                    <span
                      style={{ fontSize: `${fontSize * 0.6}vw` }}
                      className="w-full truncate text-nowrap text-center text-torus-accent"
                    >
                      {block?.group}
                    </span>
                    <h3
                      style={{ fontSize: `${fontSize * 0.8}vw` }}
                      className="w-full truncate text-nowrap text-center font-semibold text-torus-text"
                    >
                      {block?.title}
                    </h3>
                    <p
                      style={{ fontSize: `${fontSize * 0.6}vw` }}
                      className="w-full truncate text-nowrap text-center text-torus-text-opacity-30"
                    >
                      {block.subtitle}
                    </p>
                  </div>
                </div>

                {/* Arrow */}
                {idx < blocks.length - 1 && (
                  <div className="mx-4 text-lg text-torus-text-opacity-50">
                    →
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        <div className="flex min-h-0 w-full flex-1 gap-[2vw]">
          {/* ============= ORGANIZATION COLUMN ============= */}
          <div className="flex h-full min-h-0 w-1/3 flex-col rounded-lg border border-torus-border">
            <ColumnHeader
              title="Organization"
              searchKey="org"
              isSearchOpen={isSearchOpen}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              setIsSearchOpen={setIsSearchOpen}
              accentColor={accentColor}
              fontSize={fontSize}
            />

            <div className="min-h-0   w-full flex-1 overflow-hidden">
              <div className="flex h-full min-h-0 flex-col gap-[1vh] overflow-y-auto px-[.5vw] py-[1.5vh]">
                {organizationDataWithIndexing
                  .filter((group:any) => {
                    if (isSearchOpen !== "org") return group;
                    const term = searchTerm.toLowerCase();
                    const matchesGroup = group.orgGrpName
                      .toLowerCase()
                      .includes(term);
                    const matchesProduct = group.org.some((org:any) =>
                      org.orgName.toLowerCase().includes(term)
                    );
                    return matchesGroup || matchesProduct;
                  })
                  .map((orgGrp:any, orgGrpIndex:any) => (
                    <React.Fragment key={orgGrpIndex}>
                      <RenderGroup
                        // item={orgGrp}
                        displayCode={orgGrp.orgGrpCode}
                        displayName={orgGrp.orgGrpName}
                        codePrefix={""}
                        itemId={orgGrp.orgGrpId}
                        // resourceField="Organization"
                        // contextKey="org"
                        // path={`${orgGrp?.originalIndex}.org`}
                      >
                        {orgGrp.org.map((org:any, orgIndex:any) => (
                          <RenderChild
                            // item={org}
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
                            // resourceField="org"
                            key={org.orgId}
                          >
                            {org?.subOrgGrp?.map((sub:any, suborgIndex:any) => {
                              return (
                                <RenderSubOrg
                                  key={sub.subOrgGrpId}
                                  subOrgGrp={sub}
                                  subOrgGrpIndex={suborgIndex}
                                  parentPath={`${orgGrp?.originalIndex}.org.${org?.originalIndex}.subOrgGrp`}
                                  parentCode={org.orgCode}
                                  assignedOPRList={orgData}
                                  handleOrgClick={handleOrgClick}
                                  isSearchOpen={isSearchOpen}
                                  searchTerm={searchTerm}
                                  orgGrpCode={orgGrp.orgGrpCode}
                                  orgGrpName={orgGrp.orgGrpName}
                                  selectedOrg={selectedOrg}
                                  orgName={org.orgName}
                                  orgCode={org.orgCode}
                                />
                              );
                            })}
                          </RenderChild>
                        ))}
                      </RenderGroup>
                    </React.Fragment>
                  ))}
              </div>
            </div>
          </div>

          {/* ============= PRODUCTS/SERVICES COLUMN ============= */}
          <div className="flex-flex-col h-full w-1/3 rounded-lg border border-torus-border">
            <ColumnHeader
              title="Products/Services"
              searchKey="product"
              isSearchOpen={isSearchOpen}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              setIsSearchOpen={setIsSearchOpen}
              accentColor={accentColor}
              fontSize={fontSize}
              isAddDisabled={!Object.entries(selectedOrg).length}
            />

            <div className="flex h-full w-full flex-1 flex-col gap-[1vh] overflow-y-auto px-[.5vw] py-[1.5vh]">
              {(isSearchOpen === "product" && searchTerm
                ? classifiedProducts.filter((group:any) => {
                    const term = searchTerm.toLowerCase();
                    const matchesGroup = group.psGrpName
                      .toLowerCase()
                      .includes(term);
                    const matchesProduct = group.ps.some((p:any) =>
                      p.psName.toLowerCase().includes(term)
                    );
                    return matchesGroup || matchesProduct;
                  })
                : (getSelectedPsGrps() ?? [])
              ).map((psg:any, psgIndex:any) => (
                <React.Fragment key={psgIndex}>
                  <RenderGroup
                    // item={psg}
                    displayCode={psg.psGrpCode}
                    displayName={psg.psGrpName}
                    codePrefix={`${selectedOrg.orgCode}-`}
                    itemId={psg.psGrpId}
                    // resourceField="Product"
                    // contextKey="product"
                    // path={`${selectedOrg.path}.${psg?.originalIndex}.ps`}
                  >
                    {psg.ps
                      .filter((val:any) =>
                        isSearchOpen === "product" && searchTerm
                          ? val.psName
                              .toLowerCase()
                              .includes(searchTerm.toLowerCase())
                          : true
                      )
                      .map((ps:any, psIndex:any) => {
                        const isExist =
                          isSearchOpen === "product"
                            ? ps?.existsInCurrentOrg
                            : true;

                        return (
                          <RenderChild
                            // item={ps}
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
                            // resourceField="product"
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
          <div className="flex-flex-col h-full w-1/3 rounded-lg border border-torus-border">
            <ColumnHeader
              title="Roles"
              searchKey="role"
              isSearchOpen={isSearchOpen}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              setIsSearchOpen={setIsSearchOpen}
              accentColor={accentColor}
              fontSize={fontSize}
              isAddDisabled={!Object.entries(selectedPs).length}
            />

            <div className="flex h-full w-full flex-1 flex-col gap-[1vh] overflow-y-auto px-[.5vw] py-[1.5vh]">
              {(isSearchOpen === "role" && searchTerm
                ? classifiedRoles.filter((group:any) => {
                    const term = searchTerm.toLowerCase();
                    const matchesGroup = group.roleGrpName
                      .toLowerCase()
                      .includes(term);
                    const matchesRole = group.roles.some((r:any) =>
                      r.roleName.toLowerCase().includes(term)
                    );
                    return matchesGroup || matchesRole;
                  })
                : (getSelectedRoleGrps() ?? [])
              ).map((roleGrp:any, roleGrpIndex:any) => (
                <React.Fragment key={roleGrpIndex}>
                  <RenderGroup
                    // item={roleGrp}
                    displayCode={roleGrp.roleGrpCode}
                    displayName={roleGrp.roleGrpName}
                    codePrefix={`${selectedPs.psCode}-`}
                    itemId={roleGrp.roleGrpId}
                    // resourceField="Role"
                    // contextKey="role"
                    // path={`${selectedPs.path}.${roleGrp?.originalIndex}.roles`}
                  >
                    {roleGrp.roles.map((role:any, roleIndex:any) => {
                      const isExist =
                        isSearchOpen === "role"
                          ? role.existsInCurrentRoleGrp
                          : true;

                      return (
                        <RenderChild
                          // item={role}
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
                              id: role.roleId,
                              path: `${selectedPs.path}.${roleGrp?.originalIndex}.roles.${role?.originalIndex}`,
                            })
                          }
                          existsInContext={isExist}
                          // resourceField="role"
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

export default SchedulerOPRSelector;

export function useBuilderOPRMatrix() {
  const context = useContext(OprMatrixContext);
  if (!context) {
    throw new Error(
      "useOPRMatrix must be used within a OprMatrixContext Provider"
    );
  }
  return context;
}
