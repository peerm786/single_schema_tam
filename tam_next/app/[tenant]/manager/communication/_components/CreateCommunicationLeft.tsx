"use client";
import QuillEditor from "@/components/quilEditor/editor";
import TorusTab from "@/components/tab";
import TorusTextInput from "@/components/textInput";
import CommunicationContactTable from "./CommunicationContactTable";
import { useCommunication } from "./Communication";

export default function CreateCommunicationLeft() {
  const {
    form,
    setForm,
    messageContent,
    setMessageContent,
    maintab,
    setMainTab,
    messageTypeTab,
    setMessageTypeTab,
    queueConfig,
    setQueueConfig,
  } = useCommunication();

  const handleChange = (val: string) => {
    const cleanedVal = val.trim();
    const isEmpty =
      cleanedVal === "<p><br></p>" ||
      cleanedVal === "<p></p>" ||
      cleanedVal === "";
    if (!isEmpty) setMessageContent(val);
  };

  const handleTabChange = (key: string | number) => {
    setMainTab(key);
    if (key === "contact") setMessageTypeTab("to");
  };

  return (
    <div className="w-full max-h-screen overflow-y-auto scrollbar-none h-full flex items-start">
      <div className="flex-1 h-full flex flex-col px-3">
        <div className="pt-4">
          <TorusTab
            tabs={[
              { id: "message", label: "Message" },
              { id: "contact", label: "Contact" },
            ]}
            selectedKey={maintab}
            onSelectionChange={handleTabChange}
          />
        </div>

        {/* ── MESSAGE TAB ── */}
        {maintab === "message" && (
          <>
            {form.Type === "mail" && (
              <TorusTextInput
                key="subject"
                wrapperClass="pt-4"
                label="Subject"
                type="text"
                value={form.subject || ""}
                labelClass="text-[0.65vw] pb-2"
                onChange={(value) =>
                  setForm((prev: any) => ({ ...prev, subject: value }))
                }
                inputClassName="text-torus-md text-torus-text"
              />
            )}

            {form.Type !== "" && (
              <div className="pt-4 pb-2.5 flex-1">
                <QuillEditor value={messageContent} onChange={handleChange} />
              </div>
            )}
          </>
        )}

        {/* ── CONTACT TAB ── */}
        {maintab === "contact" && (
          <>
            {/* MAIL — To / Cc / Bcc tabs */}
            {form.Type === "mail" && (
              <div className="pt-4">
                <TorusTab
                  tabs={[
                    { id: "to", label: "To" },
                    { id: "cc", label: "Cc" },
                    { id: "bcc", label: "Bcc" },
                    { id: "sender", label: "Sender" },
                  ]}
                  selectedKey={messageTypeTab}
                  onSelectionChange={(key) => setMessageTypeTab(key)}
                />
              </div>
            )}

            {/* MAIL & SMS — contact table */}
            {(form.Type === "mail" || form.Type === "sms") && (
              <div className="pt-4 pb-2.5 flex-1">
                <CommunicationContactTable />
              </div>
            )}

            {/* QUEUE — 2 input fields */}
            {form.Type === "queue" && (
              <div className="pt-6 flex flex-col gap-[2vh]">
                <TorusTextInput
                  key="kafka_server"
                  wrapperClass="pt-2"
                  label="Kafka Server"
                  type="text"
                  value={queueConfig.KAFKA_SERVER}
                  labelClass="text-[0.65vw]"
                  inputClassName="text-torus-md text-torus-text"
                  onChange={(value) =>
                    setQueueConfig((prev: any) => ({
                      ...prev,
                      KAFKA_SERVER: value,
                    }))
                  }
                />
                <TorusTextInput
                  key="queue_name"
                  wrapperClass="pt-2"
                  label="Queue Name"
                  type="text"
                  value={queueConfig.QUEUE_NAME}
                  labelClass="text-[0.65vw]"
                  inputClassName="text-torus-md text-torus-text"
                  onChange={(value) =>
                    setQueueConfig((prev: any) => ({
                      ...prev,
                      QUEUE_NAME: value,
                    }))
                  }
                />
              </div>
            )}
          </>
        )}

        {form.Type === "" && (
          <div className="pt-4 text-torus-text-opacity-50 text-torus-md">
            Please select a Type from Template Properties to continue.
          </div>
        )}
      </div>
    </div>
  );
}
