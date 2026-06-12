"use client";
import { Button } from "react-aria-components";
import "react-quill-new/dist/quill.snow.css";
import { useAppearanceStore } from "@/lib/store/appearance";
import { DocumentIcon } from "./BuilderSVGApplication";
import { Multiply } from "@/app/[tenant]/constants/SVGApplications";
import QuillEditor from "@/components/quilEditor/editor";
import { getTextColorForBackground } from "@/lib/utils/utility";

const MenuItemDocs = ({
  docs,
  updateDocs,
  close,
}: {
  docs: string | any;
  updateDocs: (docs: string) => void;
  close: () => void;
}) => {
  const { fontSize } = useAppearanceStore();

  const handleChange = (val: string) => {
    const cleanedVal = val.trim();
    const isEmpty =
      cleanedVal === "<p><br></p>" ||
      cleanedVal === "<p></p>" ||
      cleanedVal === "";
    if (!isEmpty) {
      updateDocs(val);
    }
  };

  return (
    <div className={`flex h-full flex-col items-center justify-start w-full`}>
      <div
        // style={{ fontSize: `${fontSize * 0.72}vw` }}
        style={{ fontSize: `${fontSize * 1.93}vw` }}
        className="flex w-full items-center justify-between px-[0.58vw] py-[1vh] font-semibold text-torus-text"
      >
        <span className="flex items-center gap-[0.29vw]">
          <DocumentIcon fill={"var(--torus-text)"} /> Docs
        </span>
        <div className="cursor-pointer" onClick={close}>
          <Multiply fill={"var(--torus-text)"} height="0.72vw" width="0.72vw" />
        </div>
      </div>
      <hr className="w-full border-torus-text-opacity-15" />
      <div className="flex h-[60vh] w-full px-[0.5vw] py-[1vh]">
        <QuillEditor
          theme="snow"
          value={docs}
          onChange={handleChange}
          className="h-[53vh] w-full"
        />
      </div>
      <hr className="w-full border-torus-text-opacity-15" />
      <div className="flex gap-[0.29vw] justify-end w-full px-[0.58vw] py-[1vh]">
        <Button
          onPress={close}
          style={{ fontSize: `${fontSize * 0.72}vw` }}
          className={`outline-none px-[1.17vw] py-[1vh] text-center rounded-md bg-torus-bg-card`}
        >
          Cancel
        </Button>
        <Button
          onPress={() => {
            close();
          }}
          style={{
            backgroundColor: "var(--torus-accent-color)",
            fontSize: `${fontSize * 0.72}vw`,
            color: `${getTextColorForBackground("var(--torus-text)")}`,
          }}
          className={`outline-none px-[1.17vw] py-[1vh] text-center rounded-md`}
        >
          Save
        </Button>
      </div>
    </div>
  );
};

export default MenuItemDocs;
