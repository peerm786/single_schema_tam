"use client";
import TorusButton from "@/components/button";
import TorusTextInput from "@/components/textInput";
import { Toast } from "@/components/Toast";
import {
  usePatchCommunicationInfo,
  usePostCommunicationInfo,
} from "@/lib/query/communication.query";
import { useManager } from "../../managerContext";
import TorusDropDown from "@/components/dropdown";
import { IoIosArrowDown } from "react-icons/io";
import { useCommunication } from "./Communication";
import { CommunicationPayload } from "@/lib/api/communication.api";

export default function CreateCommunicationRight() {
  const { setNewTemplate } = useManager();
  const {
    form,
    setForm,
    messageContent,
    setMessageContent,
    tabEmails,
    setTabEmails,
    setMainTab,
    setMessageTypeTab,
    queueConfig,
    setQueueConfig,
    editData,
    setEditData,
  } = useCommunication();

  const commPostInfoMutation = usePostCommunicationInfo();
  const commPatchInfoMutation = usePatchCommunicationInfo();

  const handleInputChange = (key: string, value: string) => {
    setForm((prev: any) => ({ ...prev, [key]: value }));
  };

  const handleTypeChange = (type: string | any) => {
    setForm((prev: any) => ({ ...prev, Type: type, subject: "" }));
    setTabEmails({ to: [], cc: [], bcc: [], sender: [] });
    setMessageContent("");
    setMainTab("message");
    setMessageTypeTab("to");
    setQueueConfig({ KAFKA_SERVER: "", QUEUE_NAME: "" });
  };

  const resetAll = () => {
    setNewTemplate(false);
    setForm({ Code: "", Type: "", Description: "", subject: "" });
    setTabEmails({ to: [], cc: [], bcc: [], sender: [] });
    setMessageContent("");
    setQueueConfig({ KAFKA_SERVER: "", QUEUE_NAME: "" });
    setEditData(null);
  };

  // ── CREATE ──
  const handleSave = async () => {
    if (!form.Code || !form.Type) {
      Toast("warning", "Please fill in all required fields.");
      return;
    }

    try {
      // if(form.Type === "mail" && (tabEmails.to.length === 0 || tabEmails.sender.length === 0)) {
      //   Toast("warning", "For email type, at least one recipient and sender is required.");
      //   return;
      // }
      const res = await commPostInfoMutation.mutateAsync({
        tableName: "tam_communication_template", // ✅ IMPORTANT
        payload: {
          form,
          tabEmails,
          messageContent,
        },
      });

      if (res?.status === 201) {
        resetAll();
        setNewTemplate(false);
        Toast("success", "Communication template created successfully.");
      }
    } catch (err) {
      Toast("error", "Failed to create communication template.");
    }
  };

  // ── UPDATE ──
  const handleUpdate = async () => {
    try {
      let patchTabEmails: Record<string, any> = {};

      if (form.Type === "mail") {
        patchTabEmails = {
          to: tabEmails.to,
          cc: tabEmails.cc?.length ? tabEmails.cc : [],
          bcc: tabEmails.bcc?.length ? tabEmails.bcc : [],
          subject: form.subject || undefined,
          sender: tabEmails.sender?.length ? tabEmails.sender : [],
        };
      } else if (form.Type === "sms") {
        patchTabEmails = {
          to: tabEmails.to,
        };
      } else if (form.Type === "queue") {
        patchTabEmails = {
          KAFKA_SERVER: queueConfig.KAFKA_SERVER || undefined,
          QUEUE_NAME: queueConfig.QUEUE_NAME || undefined,
        };
      }

      const payload: CommunicationPayload = {
        form,
        tabEmails: patchTabEmails,
        messageContent,
        ct_id: String(editData.id),
      };

      const res = await commPatchInfoMutation.mutateAsync({
        tableName: "tam_communication_template",
        payload,
        remarks: "Updated template",
      });

      if (res?.status === 200) {
        resetAll();
        setNewTemplate(false);
        Toast("success", "Communication template updated successfully.");
      }
    } catch {
      Toast("error", "Failed to update communication template.");
    }
  };

  const keysList = [
    { label: "Email", code: "mail" },
    { label: "SMS", code: "sms" },
    { label: "Queue", code: "queue" },
  ];

  return (
    <div className="w-4/12 h-full px-3 py-2.5 flex flex-col">
      <h1 className="text-[1vw] text-torus-text font-bold">
        Template Properties
      </h1>

      <div className="flex flex-col gap-[2vh]">
        <TorusTextInput
          key="code"
          wrapperClass="pt-4"
          value={form["Code"] ?? ""}
          label="Code"
          onChange={(value) => handleInputChange("Code", value)}
          type="text"
          labelClass="text-[0.65vw]"
          inputClassName="text-torus-md text-torus-text"
        />

        <TorusDropDown
          label="Type"
          items={keysList.map((item) => ({
            key: item.code,
            label: item.label,
          }))}
          selected={form.Type ? [form.Type] : []}
          setSelected={(keys) => handleTypeChange(keys[0])}
          selectionMode="single"
          fontStyle="w-full text-torus-md flex justify-between px-1.5 gap-1 items-center whitespace-nowrap font-medium text-torus-text"
          title={
            <>
              {form.Type
                ? keysList.find((item) => item.code === form.Type)?.label
                : "Select Type"}
              <IoIosArrowDown
                size={18}
                className="text-torus-text-opacity-50"
              />
            </>
          }
          classNames={{
            buttonClassName: `w-full flex items-center justify-start bg-torus-bg-card border border-torus-border-line rounded-md px-1.5 py-[1vh]`,
            popoverClassName: "mt-1",
          }}
        />

        <TorusTextInput
          key="description"
          wrapperClass="pt-4"
          value={form["Description"] ?? ""}
          label="Description"
          onChange={(value) => handleInputChange("Description", value)}
          type="text"
          labelClass="text-[0.65vw]"
          inputClassName="text-torus-md text-torus-text"
        />
      </div>

      <div className="flex h-[3vw] items-center justify-end gap-2.5 pt-2 mt-auto">
        <div className="w-2/3 h-full flex gap-2">
          <TorusButton
            fontStyle="text-torus-text text-torus-md"
            buttonClassName="h-full bg-torus-bg-card border border-torus-border-line"
            Children={
              <span className="flex justify-center items-center">Cancel</span>
            }
            onPress={resetAll}
          />
          <TorusButton
            fontStyle="text-torus-accent-text-color text-torus-md"
            buttonClassName="h-full bg-torus-accent-color border border-torus-border-line"
            Children={
              <span className="flex justify-center items-center">
                {editData ? "Update" : "Save"}
              </span>
            }
            onPress={editData ? handleUpdate : handleSave} // ← edit/new switch
          />
        </div>
      </div>
    </div>
  );
}
