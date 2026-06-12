import { FaRegFolderOpen } from "react-icons/fa";
import { useBuilderOPRMatrix } from "./OPRSelection";
import { DownArrow } from "@/app/[tenant]/constants/SVGApplications";

const fontSize = 1;
// ============= RENDER GROUP (REUSABLE) =============
const RenderGroup = ({
  itemId,
  displayName,
  displayCode,
  codePrefix,
  children,
}: {
  itemId: string;
  displayName: string;
  displayCode: string;
  codePrefix: string;
  children: React.ReactNode;
}) => {
  const { toggleDropdown, collapsedItems } = useBuilderOPRMatrix();
  const isOpen = !collapsedItems[itemId];

  return (
    <div className="flex w-full cursor-pointer flex-col gap-[1vh] rounded-lg bg-torus-accent-color/10 px-[1vw] py-[1.5vh] text-torus-text">
      <div
        onClick={(e) => {
          toggleDropdown(itemId);
          e.stopPropagation();
        }}
        className="flex items-center justify-between"
      >
        <div
          className="flex items-center gap-[.5vw]"
          style={{ fontSize: `${fontSize * 0.7}vw` }}
        >
          <span
            className={`transition-transform duration-300 ease-in-out ${
              isOpen ? "rotate-[360deg]" : "rotate-[270deg]"
            }`}
          >
            <DownArrow fill={"var(--torus-text-opacity-35"} />
          </span>
          <FaRegFolderOpen color={"var(--torus-text)"} />
          <span>
            {displayName} -{" "}
            {displayCode && (
              <span
                style={{ fontSize: `${fontSize * 0.6}vw` }}
                className="text-torus-text-opacity-50"
              >
                {displayCode.replace(codePrefix, "")}
              </span>
            )}
          </span>
        </div>
      </div>
      {isOpen && children}
    </div>
  );
};

export default RenderGroup;
