"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import "react-quill-new/dist/quill.snow.css";
import "./editor.css";

const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
});

type QuillEditorProps = ComponentProps<typeof ReactQuill>;

const modules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike", "blockquote"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link", "image", "code-block"],
    ["blockquote"],
    ["clean"],
  ],
};

const QuillEditor = (props: QuillEditorProps) => {
  return (
    <div className=" h-full w-full rounded-xl border border-torus-border-line bg-torus-bg overflow-hidden">
      <ReactQuill
        theme="snow"
        modules={modules}
        className="quill-editor"
        {...props}
      />
    </div>
  );
};

export default QuillEditor;