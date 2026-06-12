import React, { useState } from "react";
import { useBuilder } from ".";

const DDLScripts = () => {
  const { script, setScript } = useBuilder()

  return (
    <div className="w-full h-full flex flex-col justify-between">
      
      {/* Editor Area */}
      <div className="bg-gray-100 rounded-lg p-4 h-full">
        <textarea
          value={script}
          onChange={(e) => setScript(e.target.value)}
          placeholder="Write your PostgreSQL script here..."
          className="
            w-full h-full
            bg-transparent
            resize-none
            outline-none
            border-none
            text-sm
            font-mono
          "
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 mt-3">
        {/* <button className="px-4 py-2 rounded bg-gray-200"> */}
        <button 
         style={{
            color: "var(--torus-text)",
            backgroundColor: "var(--torus-bg-card)",
            fontSize: "0.72vw",
          }}
        className="px-[1.17vw] py-[1.62vh] leading-[1.25vh] rounded-md outline-none">
          Cancel
        </button>
        {/* <button className="px-4 py-2 rounded bg-blue-600 text-white"> */}
        <button 
        style={{
            backgroundColor: "var(--torus-accent-color)",
            fontSize: "0.72vw",
          }}
        className="px-[1.17vw] py-[1.62vh] leading-[1.25vh] rounded-lg outline-none text-torus-accent-text-color">
          Save
        </button>
      </div>
    </div>
  );
};

export default DDLScripts;