import SwitchComponent from "@/components/switch";
import { useFetchCdcTableConfig } from "@/lib/query/cdcTableConfig.query";
import { useEffect, useState } from "react";
import { cdcTableList, useSettings } from "..";

const CdcTableConfig = () => {
  const { data: cdcTableConfigResponse, isPending } = useFetchCdcTableConfig();

  const { toggleStates, setToggleStates } = useSettings();

  useEffect(() => {
    if (
      !isPending &&
      cdcTableConfigResponse &&
      Array.isArray(cdcTableConfigResponse)
    ) {
      const initialState = [...cdcTableList];
      (cdcTableConfigResponse as any).forEach((item: any) => {
        const foundItemIndex = cdcTableList.findIndex(
          (t: any) => t.table_name === item.table_name,
        );
        if (foundItemIndex !== -1) {
          initialState[foundItemIndex].cdc_enabled = item?.cdc_enabled ?? false;
        }
      });
      setToggleStates(initialState);
    }
  }, [cdcTableConfigResponse, isPending]);

  const handleToggle = (tname: string) => {
    const updatedToggleStates = toggleStates.map((item) => {
      if (item.table_name === tname) {
        return { ...item, cdc_enabled: !item.cdc_enabled };
      }
      return item;
    });
    setToggleStates(updatedToggleStates);
  };

  return (
    <div className="flex flex-col h-full p-[1vw] overflow-hidden gap-[0.6vw]">
      <div className="flex flex-col gap-[1.6vh]">
        <h1 className="text-torus-lg font-semibold text-torus-text">
          Cdc Table Configuration
        </h1>
        <hr className="w-full border border-torus-text-opacity-15" />
      </div>
      <div className="flex flex-col overflow-y-auto">
        {cdcTableList.map((item) => (
          <div
            key={item.table_name}
            className="py-[1.8vh] border-b border-torus-border min-w-100 overflow-auto"
          >
            <div className="flex items-center justify-between w-[40vw] min-w-100 overflow-auto ">
              <span className="text-sm text-torus-text text-[0.8vw]">
                {item.label}
              </span>
              <SwitchComponent
                isSelected={
                  toggleStates.find(
                    (t: any) => t.table_name === item.table_name,
                  ).cdc_enabled
                }
                onChange={() => handleToggle(item.table_name)}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CdcTableConfig;
