"use client";


import { useInfiniteSchJobTemplate } from "@/lib/query/schedular/scheduledjobs/scheduledjobs.query";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";
import { Key } from "@react-types/shared";
import RuleSetupDropDown from "../../../systemsetup/_components/RuleSetupCodeDropDown";

export default function TemplateJobsDropDown({
  selected,
  setSelectedKeys,
  label = "Select Template",  // ✅ add with default
}: {
  selected?: string[];
  setSelectedKeys?: (val: Key[]) => void;
  label?: string;  // ✅ add type
}) {
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteSchJobTemplate({
      limit: 10,
      appCode: selectedAppCode as string | undefined,
      product: selectedProductCode as string | undefined,
      enabled: true,
    });
  return (
    <RuleSetupDropDown
      label={label}             
      selected={selected}
      setSelected={setSelectedKeys}
      data={data}
      fetchNextPage={fetchNextPage}
      hasNextPage={hasNextPage}
      isFetchingNextPage={isFetchingNextPage}
      isLoading={isLoading}
      keyField="schjt_id"
      labelField="name"
      classNames={{
        buttonClassName: `
                                w-full flex items-center justify-start
                                bg-torus-bg-card border border-torus-border-line
                                rounded-md px-1.5 py-2 text-torus-md text-torus-text
                            `,
        popoverClassName: "mt-1 bg-torus-bg",
        labelClassname: "pb-2 text-torus-text text-[0.65vw]"
      }}
      fontStyle="w-full text-torus-md flex justify-between px-1.5 gap-1 items-center whitespace-nowrap font-medium text-torus-text"

    />
  );
}