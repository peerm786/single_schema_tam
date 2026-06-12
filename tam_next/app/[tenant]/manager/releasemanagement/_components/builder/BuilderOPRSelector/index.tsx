import { useMemo, useState } from "react";
import { Button } from "react-aria-components";
import SchedulerOPRSelector from "./OPRSelection";
import TorusDialog from "../TorusDialogueModal";
import { getTextColorForBackground } from "@/lib/utils/utility";
import { AccessProfileSvg } from "../BuilderSVGApplication";
import { useFetchSecurityTemplate } from "@/lib/query/opr.query";
import { getCookie } from "@/lib/utils/cookiemgmt";
import TorusDropDown from "@/components/dropdown";
import { IoIosArrowDown } from "react-icons/io";
import { useTenant } from "@/app/[tenant]/TenantProvider";
import { useManager } from "@/app/[tenant]/manager/managerContext";

function OprSelectorDialog() {
  const { editDeploy: bldcData, setEditDeploy: setbldcData } = useManager();
  const [selected, setSelected] = useState<any>(
    bldcData?.selectedProfile || {},
  );
  const tenant = useTenant();

  const { data: securityTemplateData } = useFetchSecurityTemplate(
    tenant,
    bldcData?.ag_code ?? "",
    bldcData?.app_code ?? "",
    getCookie("token") as string,
  );

  const selectedAccessProfileOrgData = useMemo(() => {
    if (selected?.accessProfile && Array.isArray(securityTemplateData)) {
      return (
        securityTemplateData.find(
          (s: any) => s?.accessProfile === selected?.accessProfile,
        )?.orgGrp || []
      );
    }
    return [];
  }, [selected?.accessProfile, securityTemplateData]);

  const handleProfileSubmit = () => {
    const selectedCombinations = {
      ...selected,
      orgGrpCode: selected?.org?.mainOrgGrpCode ?? selected?.org?.orgGrpCode,
      orgGrpName: selected?.org?.mainOrgGrpName ?? selected?.org?.orgGrpName,
      orgCode: selected?.org?.mainOrgCode ?? selected?.org?.orgCode,
      orgName: selected?.org?.mainOrgName ?? selected?.org?.orgName,
      subOrgGrpCode: selected?.org?.mainOrgGrpCode
        ? selected?.org?.orgGrpCode
        : "",
      subOrgGrpName: selected?.org?.mainOrgGrpName
        ? selected?.org?.orgGrpName
        : "",
      subOrgCode: selected?.org?.mainOrgCode ? selected?.org?.orgCode : "",
      subOrgName: selected?.org?.mainOrgName ? selected?.org?.orgName : "",
      psGrpCode: selected?.ps?.psGrpCode,
      psGrpName: selected?.ps?.psGrpName,
      psCode: selected?.ps?.psCode,
      psName: selected?.ps?.psName,
      roleGrpCode: selected?.role?.roleGrpCode,
      roleGrpName: selected?.role?.roleGrpName,
      roleCode: selected?.role?.roleCode,
      roleName: selected?.role?.roleName,
    };

    setbldcData({ ...bldcData, selectedProfile: selectedCombinations });
  };

  return (
    <TorusDialog
      classNames={{
        modalClassName:
          "h-full backdrop-blur-sm w-full flex justify-center items-center active:outline-none focus:outline-none outline-none",
        dialogClassName:
          "w-[76.15vw] h-[82.59vh] px-[0.2vw] flex flex-col bg-transparent pb-[0.5vw] rounded-md outline-none active:outline-none focus:outline-none",
      }}
      triggerElement={
        <div title="Access profile selector">
          <Button
            className={
              // "flex  items-center justify-center bg-torus-bg rounded-md text-torus-text disabled:text-torus-text/60 px-1 w-[3.23vw] h-full disabled:cursor-not-allowed "
              "flex  items-center justify-center bg-torus-bg rounded-md text-torus-text disabled:text-torus-text/60 px-1 w-[1.6vw] h-full disabled:cursor-not-allowed "
            }
            isDisabled={!bldcData?.ag_code || !bldcData?.app_code}
          >
            <AccessProfileSvg className="size-5 stroke-current " />
          </Button>
        </div>
      }
    >
      {({ close }) => (
        <div className="flex h-full  w-full flex-col gap-2 rounded-md bg-torus-bg p-[1vw]">
          <div className="flex h-[11.39vh] items-center justify-between px-6">
            <div>
              <div
                style={{
                  color: "var(--torus-text)",
                }}
                className=" text-[1.88vw] font-semibold text-[#000000/50]"
              >
                {`Profile Selector`}
              </div>
              <div className="text-[0.83vw] text-torus-text-opacity-50">
                Select from the tree to proceed
              </div>
            </div>
            <div className="flex justify-end gap-[0.5vw]">
              <TorusDropDown
                items={
                  securityTemplateData
                    ?.map((s: any) => ({
                      key: s?.accessProfile,
                      label: s?.accessProfile,
                    }))
                    .filter(Boolean) || []
                }
                selected={selected?.accessProfile}
                setSelected={(e) => {
                  setSelected({ accessProfile: e[0] });
                }}
                selectionMode="single"
                fontStyle="w-full text-torus-md flex justify-between px-1.5 gap-1 items-center whitespace-nowrap font-medium text-torus-text"
                title={
                  <>
                    {selected?.accessProfile
                      ? selected?.accessProfile
                      : "Select Access Profile"}
                    <IoIosArrowDown
                      size={18}
                      className="text-torus-text-opacity-50"
                    />
                  </>
                }
                classNames={{
                  buttonClassName: `
                                                    w-full
                                                    flex items-center
                                                    justify-start
                                                    bg-torus-bg-card 
                                                    border 
                                                    border-torus-border-line 
                                                    rounded-md 
                                                    px-1.5 py-[0.15vw]
                                                  `,
                  popoverClassName: "mt-1",
                }}
              />
              <Button
                onPress={() => {
                  handleProfileSubmit();
                  close();
                }}
                className={
                  "h-[3.89vh] w-[5.47vw] p-[15px] flex items-center justify-center text-[0.68vw] bg-torus-accent-color font-semibold rounded-md "
                }
                style={{
                  color: getTextColorForBackground(`var(--torus-accent-color)`),
                }}
              >
                OK
              </Button>
            </div>
          </div>
          <div className="flex-1 w-full overflow-hidden">
            {selected?.accessProfile ? (
              <SchedulerOPRSelector
                orgData={selectedAccessProfileOrgData}
                selected={selected}
                setSelected={(e: any) => {
                  if (typeof e === "object" && e)
                    setSelected((prev: any) => ({
                      ...prev,
                      ...e,
                    }));
                }}
              />
            ) : (
              <div className="flex h-[80%] w-full flex-col items-center justify-center text-center text-[0.83vw]">
                <AccessProfileSvg className="size-24 stroke-torus-text " />
                Select Access Profile to get started
              </div>
            )}
          </div>
        </div>
      )}
    </TorusDialog>
  );
}

export default OprSelectorDialog;
