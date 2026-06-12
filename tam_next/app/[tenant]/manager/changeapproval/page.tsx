"use client";

import { Input, SearchField } from "react-aria-components";
import { IoSearchOutline } from "react-icons/io5";
import TorusDropDown from "@/components/dropdown";
import { IoIosArrowDown } from "react-icons/io";
import { useManager } from "../managerContext";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import { useChangeApprovalTableNameList } from "@/lib/query/manager.query";
import ChangeApprovalDatatable from "./_components/ChangeapprovalDatatable";

export default function Page() {

  const { approvalList, setApprovalList, selectedApproval, setSelectedApproval, } = useManager()

  const token = getCookie("token");
  const userToken = token ? decodeToken(token) : null;
  const role = userToken?.role ?? "";

  const { data: approvalListData, isLoading } = useChangeApprovalTableNameList();



  return (
    <div className="h-full flex flex-col">

      <div className="flex justify-between items-center px-3 py-2.5 border-b border-torus-border-line">

        {/* <div className=" w-1/2 flex flex-col gap-1"> */}
        <div className="w-full flex justify-between">
          <h1 className="text-[1vw] text-torus-text font-bold">
            Change Approval
          </h1>
          <div>

            <SearchField className="flex items-center gap-2 bg-torus-bg-card border border-torus-border-line rounded-md px-4 py-2 w-[20vw] cursor-pointer">
              <IoSearchOutline className="text-torus-text-opacity-50 shrink-0 size-[0.9vw]" />
              <Input
                placeholder="Search"
                className="bg-transparent outline-none w-full text-torus-text text-torus-md placeholder:text-torus-text-opacity-50"
              />
            </SearchField>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-2 px-3 py-2.5  overflow-hidden">
        <div className="flex w-full justify-between items-center">
          <h1 className="text-[1vw] text-torus-text font-bold">
            Approval Reviews
          </h1>
          <div className="w-1/6 flex items-center gap-1  " >
            <TorusDropDown
              items={approvalListData}
              selected={selectedApproval}
              isDisabled={isLoading}
              setSelected={(keys) => setSelectedApproval(keys)}
              selectionMode="single"
              fontStyle="w-full text-[.8vw] flex justify-between px-1.5 gap-1 items-center whitespace-nowrap font-medium text-torus-text"
              title={
                <>
                  {approvalListData?.find((item: any) => item.key === selectedApproval?.[0])?.label || "Select Approval"}
                  <IoIosArrowDown size={18} className="text-torus-text-opacity-50" />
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
                                      px-1.5 py-[0.5vw]
                                    `,
                popoverClassName: "mt-1",
              }}

            />
          </div>
        </div>


        <div className="flex-1 overflow-hidden mt-2">
          <ChangeApprovalDatatable />
        </div>

      </div>

    </div>
  );
}