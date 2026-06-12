import { useAppearanceStore } from "@/lib/store/appearance";
import OprSelectorDialog from "./BuilderOPRSelector";
import { getRecentKeyStructure } from "@/lib/utils/utility";
import { Toast } from "@/components/Toast";
import { Button } from "react-aria-components";
import { DeleteIcon } from "@/app/[tenant]/constants/SVGApplications";

const ApiKeysForBuilder = ({
  data,
  setData,
}: {
  data: Record<string, Set<string>>;
  setData: React.Dispatch<React.SetStateAction<Record<string, Set<string>>>>;
}) => {
  const { fontSize } = useAppearanceStore();

  const apiTabs = [
    {
      label: "Generate API",
      key: "api-erd",
    },
    {
      label: "Scheduler",
      key: "pf-scdl",
    },
  ];

  return (
    <div className="flex flex-col w-full">
      <div className="flex w-full overflow-x-auto p-[0.58vw] bg-torus-bg-card text-torus-text border-torus-border rounded-xl gap-[1vw] scrollbar-hide">
        {apiTabs.map((item) => (
          <div
            className="flex p-[0.73vw] items-center justify-between gap-[0.58vw] border rounded-md group w-[14.2vw] bg-torus-bg text-torus-text border-torus-border"
            key={item.key}
          >
            <span
              className="leading-[2.22vh]"
              style={{ fontSize: `${fontSize * 0.83}vw` }}
            >
              {item.label}
            </span>
            {item.key == "pf-scdl" ? (
              <>
                <OprSelectorDialog />{" "}
              </>
            ) : (
              <></>
            )}
          </div>
        ))}
      </div>
      <div
        className="flex w-full overflow-x-auto p-[0.58vw] rounded-xl gap-[0.58vw] scrollbar-hide"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const val = e.dataTransfer.getData("key");
          const fab = getRecentKeyStructure(
            JSON.parse(val).uf,
          ).FNK?.toLowerCase() as string;
          if (fab == "api-erd" || fab == "api-msd") {
            if (
              data["api-erd"].size == 0 ||
              Array.from(data["api-erd"] || []).every(
                (key: string) =>
                  getRecentKeyStructure(key).FNK?.toLowerCase() == fab,
              )
            ) {
              // Special case for ERD
              setData((prev) => ({
                ...prev,
                "api-erd": new Set([
                  ...Array.from(prev["api-erd"] || []),
                  JSON.parse(val).uf,
                ]), // Properly add value
              }));
            } else {
              Toast(
                "warning",
                `Only ${fab == "api-erd" ? "ERD" : "MSD"} can be added at a time. Remove existing ${fab == "api-erd" ? "MSD" : "ERD"} keys first.`,
              );
            }
            return;
          }
          const fabKey = fab == "pf-scdl" ? fab : "api-erd";

          setData((prev) => ({
            ...prev,
            [fabKey]: new Set([
              ...Array.from(prev[fabKey] || []), //All should come fall under API-KEY as per Sep 18 design change
              JSON.parse(val).uf,
            ]), // Properly add value
          }));
        }}
      >
        {apiTabs.map((item) => (
          <div
            key={item.key} // Use unique key
            className="flex flex-col gap-[2vh] pt-[1.24vh] h-[60vh] overflow-y-auto pl-[1.17vw] w-[14.5vw]"
          >
            {Array.from(data[item.key] || []).map((val: string) => (
              <div
                key={val} // Ensure each key is unique                
                className="flex w-[13vw] gap-[0.29vw] p-[0.15vw] items-center border rounded-md overflow-hidden group text-torus-text border-torus-border"
                style={{ fontSize: `${fontSize * 0.83}vw` }}
              >
                <div className="truncate whitespace-nowrap overflow-hidden text-ellipsis p-[0.73vw]">
                  {val.split(":")[11] + " > " + val.split(":")[13]}
                </div>
                     
                <Button
                  onPress={() =>
                    setData((prev) => ({
                      ...prev,
                      [item.key]: new Set(
                        Array.from(prev[item.key]).filter((v) => v !== val),
                      ),
                    }))
                  }
                  className={
                    "outline-none ml-auto opacity-0 group-hover:opacity-100"
                  }
                >
                  <DeleteIcon fill="#EF4444" />
                </Button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ApiKeysForBuilder;
