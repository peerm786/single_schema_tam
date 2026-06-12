"use client";
import { ArrowBackward } from "@/app/[tenant]/constants/SVGApplications";
import TorusButton from "@/components/button";
import { useManager } from "../../managerContext";
import CreateCommunicationLeft from "./CreateCommunicationLeft";
import CreateCommunicationRight from "./CreateCommunicationRight";
import { useCommunication } from "./Communication";

export default function CreateCommunication() {
  const { setNewTemplate } = useManager();
  const { editData } = useCommunication();

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center px-3 py-2.5 border-b border-torus-border-line">
        <div className="w-1/2 h-full flex justify-start items-center gap-1">
          <TorusButton
            isIconOnly
            fontStyle="text-torus-accent-text-color text-torus-md"
            buttonClassName="h-[2vw] w-[2vw] bg-transparent hover:border border-torus-border-line"
            Children={<ArrowBackward fill="var(--torus-text)" height="1vw" width="1vw" />}
            radius="full"
            onPress={() => setNewTemplate(false)}
          />
          <h1 className="text-[1vw] text-torus-text font-bold">
            {editData ? editData.template_name : "New Template"}
          </h1>
        </div>
      </div>
      <div className="flex-1 flex gap-2 px-3 overflow-hidden">
        <CreateCommunicationLeft />
        <hr className="h-full border border-torus-border-line" />
        <CreateCommunicationRight />
      </div>
    </div>
  );
}