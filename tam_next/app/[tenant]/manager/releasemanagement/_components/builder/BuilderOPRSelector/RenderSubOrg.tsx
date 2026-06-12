import { FaRegFolderOpen } from "react-icons/fa";
import RenderChild from "./RenderChild";
import { useBuilderOPRMatrix } from "./OPRSelection";
import { hexWithOpacity } from "@/lib/utils/utility";
import { useAppearanceStore } from "@/lib/store/appearance";
import { DownArrow } from "@/app/[tenant]/constants/SVGApplications";

const fontSize = 1;
const RenderSubOrg = ({
  subOrgGrp,
  subOrgGrpIndex,
  parentPath,
  parentCode,
  assignedOPRList,
  handleOrgClick,
  isSearchOpen,
  searchTerm,
  orgGrpCode,
  orgGrpName,
  selectedOrg,
  orgName,
  orgCode,
}: {
  subOrgGrp: any;
  subOrgGrpIndex: number;
  parentPath: string;
  parentCode: string;
  assignedOPRList: any;
  handleOrgClick: (obj: Record<string, string>) => void;
  isSearchOpen: string;
  searchTerm: string;
  orgGrpCode: string;
  orgGrpName: string;
  selectedOrg: Record<string, string>;
  orgName: string;
  orgCode: string;
}) => {
  const { accentColor } = useAppearanceStore();
  const { toggleDropdown, collapsedItems } = useBuilderOPRMatrix();
  const isOpen = !collapsedItems[subOrgGrp.subOrgGrpId];

  return (
    <div
      style={{
        backgroundColor: hexWithOpacity(accentColor, 0.05),
      }}
      className="flex w-full flex-col gap-[1vh] rounded-lg px-[1vw] py-[1.5vh]"
    >
      {/* Sub Org Group Header */}
      <div
        onClick={(e) => {
          toggleDropdown(subOrgGrp.subOrgGrpId);
          e.stopPropagation();
        }}
        className="flex cursor-pointer items-center justify-between"
      >
        <div
          className="flex items-center gap-[.5vw]"
          style={{ fontSize: `${fontSize * 0.65}vw` }}
        >
          <span
            className={`transition-transform duration-300 ease-in-out ${
              isOpen ? "rotate-[360deg]" : "rotate-[270deg]"
            }`}
          >
            <DownArrow fill={"var(--torus-text-opacity-35"} />
          </span>
          <FaRegFolderOpen color={"var(--torus-text)"} />
          <span className="text-torus-text">
            {subOrgGrp.subOrgGrpName} -{" "}
            <span
              style={{ fontSize: `${fontSize * 0.55}vw` }}
              className="text-torus-text-opacity-50"
            >
              {subOrgGrp.subOrgGrpCode.replace(`${parentCode}-`, "")}
            </span>
          </span>
        </div>
      </div>

      {/* Sub Organizations */}
      {isOpen && (
        <div className="ml-[1vw] flex flex-col gap-[1vh]">
          {subOrgGrp.subOrg?.map((subOrg:any, subOrgIndex:any) => (
            <RenderChild
              key={subOrg.subOrgId}
              // item={subOrg}
              displayName={subOrg.subOrgName}
              displayCode={subOrg.subOrgCode}
              codePrefix={`${subOrgGrp.subOrgGrpCode}-`}
              isSelected={selectedOrg.id === subOrg.subOrgId}
              onClick={() =>
                handleOrgClick({
                  orgGrpCode: subOrgGrp.subOrgGrpCode,
                  orgGrpName: subOrgGrp.subOrgGrpName,
                  orgName: subOrg.subOrgName,
                  orgCode: subOrg.subOrgCode,
                  path: `${parentPath}.${subOrgGrpIndex}.subOrg.${subOrg.originalIndex}.psGrp`,
                  id: subOrg.subOrgId,
                  mainOrgGrpName: orgGrpName,
                  mainOrgGrpCode: orgGrpCode,
                  mainOrgCode: orgCode,
                  mainOrgName: orgName,
                })
              }
              existsInContext={true}
              // resourceField="subOrg"
            >
              {/* Recursively render nested subOrgGrp */}
              {subOrg.subOrgGrp?.map((nestedSubOrgGrp:any, nestedIndex:any) => (
                <RenderSubOrg
                  key={nestedSubOrgGrp.subOrgGrpId}
                  subOrgGrp={nestedSubOrgGrp}
                  subOrgGrpIndex={nestedIndex}
                  parentPath={`${parentPath}.${subOrgGrpIndex}.subOrg.${subOrg.originalIndex}.subOrgGrp`}
                  parentCode={subOrg.subOrgCode}
                  assignedOPRList={assignedOPRList}
                  handleOrgClick={handleOrgClick}
                  isSearchOpen={isSearchOpen}
                  searchTerm={searchTerm}
                  orgGrpCode={orgGrpCode}
                  orgGrpName={orgGrpName}
                  selectedOrg={selectedOrg}
                  orgCode={subOrg.subOrgCode}
                  orgName={subOrg.subOrgName}
                />
              ))}
            </RenderChild>
          ))}
        </div>
      )}
    </div>
  );
};

export default RenderSubOrg;
