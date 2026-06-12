import React, { ChangeEvent, useState } from "react";
import { Button, FileTrigger, Input, Label } from "react-aria-components";
import { CameraIcon, Multiply } from "@/app/[tenant]/constants/SVGApplications";
import { Toast } from "@/components/Toast";
import {
  getTextColorForBackground,
  toPascalCase,
} from "@/lib/utils/utility";
import { getCookie } from "@/lib/utils/cookiemgmt";
import { useAppearanceStore } from "@/lib/store/appearance";
import { AxiosService } from "@/lib/utils/axiosService";
import { ImageOrFallback } from "@/components/imageFallBack";
import { useTenant } from "../../TenantProvider";

const AddGroupLevelModal = ({
  close,
  path,
  addFunction,
  parentCode = "",
  modalTitle,
  modalSubText,
  resourceField,
  resource, //this props is only for the purpose of editing so if the resource available code should not be modified
}: {
  close: () => void;
  path: string;
  addFunction: (
    path: string,
    value: {
      name: string;
      code: string;
    },
    parentCode: string,
  ) => void;
  parentCode: string;
  modalTitle: string;
  modalSubText: string;
  resourceField: string;
  resource?: {
    code: string;
    name: string;
    logo?: string;
  };
}) => {
  const { fontSize, theme, accentColor } = useAppearanceStore();
  const tenant = useTenant()
  const [isImgRendering, setIsImgRendering] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isHover, setIsHover] = useState(false);
  const [inputValue, setInputValue] = useState(
    resource
      ? resource
      : resourceField === "product"
        ? {
          name: "",
          code: "",
          logo: "",
        }
        : {
          name: "",
          code: "",
        },
  );

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    let { name, value } = e.target;
    setInputValue((prev) => {
      if (name == "code") {
        value = value.replace(/[^a-zA-Z0-9_]/g, "");
      }
      return { ...prev, [name]: value };
    });
  };

  const handleAdd = async () => {
    if (!inputValue.code || !inputValue.name) {
      Toast("warning", "Please fill all details to continue");
      return;
    }

    if (selectedFile) {
      const data = new FormData();
      data.append("file", selectedFile);
      data.append("bucketFolderame", "torus");
      data.append("folderPath", `9.1/${tenant}/resources/images`);

      if (selectedFile) {
        const res = await AxiosService.post(`/${tenant}/upload`, data, {
          headers: {
            Authorization: `Bearer ${getCookie("tp_tk")}`,
            "Content-Type": "multipart/form-data",
            filename: selectedFile.name
              ? selectedFile.name.replace(/\.[^/.]+$/, "")
              : "productImage",
          },
        });

        if (res.status === 201) {
          inputValue.logo = res.data.imageUrl;
          setSelectedFile(null);
        } else {
          Toast("error", "File is not valid");
        }
      }
    }

    addFunction(path, inputValue, parentCode);
    close();
  };

  const handleFileSelect = (file: FileList) => {
    setSelectedFile(file[0]);
    setIsImgRendering(false);
  };

  return (
    <div
      className="flex flex-col w-[40vw] h-fit py-[1vh] gap-[1vh]"
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          handleAdd();
        }
      }}
    >
      <div className="flex w-full justify-between items-center py-[.5vh] px-[.7vw]">
        <h1 style={{ fontSize: `${fontSize * 1}vw` }} className="">
          {modalTitle}
        </h1>
        <Button className={"outline-none"} onPress={close}>
          <Multiply height=".7vw" width=".7vw" fill={theme["text"]} />
        </Button>
      </div>

      <hr className="w-full border-torus-text-opacity-15" style={{ opacity: 0.8 }} />

      {resourceField === "product" && (
        <div
          style={{ fontSize: `${fontSize * 0.8}vw` }}
          className="flex gap-[5vw] px-[.7vw]"
        >
          <div className="flex flex-col gap-[.5vh]">
            <Label className="font-semibold">Product Logo</Label>
            <span
              style={{ fontSize: `${fontSize * 0.65}vw` }}
              className="text-torus-text-opacity-50"
            >
              Upload the logo of the product.
            </span>
          </div>
          <FileTrigger
            acceptedFileTypes={["image/png", "image/jpeg", "image/x-icon"]}
            onSelect={(e) => e && handleFileSelect(e)}
          >
            <Button
              className={
                "outline-none flex cursor-pointer items-center justify-center rounded-full w-[7.1vw] h-[7.1vw]"
              }
              onHoverStart={() => setIsHover(true)}
              onHoverEnd={() => setIsHover(false)}
            >
              <ImageOrFallback
                htmlElement={
                  <span
                    className="flex cursor-pointer items-center justify-center w-[7.1vw] h-[7.1vw] rounded-full"
                    style={{ backgroundColor: theme["bgCard"] }}
                  >
                    <CameraIcon fill={theme["text"]} />
                  </span>
                }
                refetch={isImgRendering}
                src={
                  selectedFile
                    ? URL.createObjectURL(selectedFile)
                    : inputValue?.logo
                }
                isCDNURL={selectedFile ? false : true}
                className="w-[7.1vw] h-[7.1vw] rounded-full object-cover border-2 border-torus-border-line"
                style={{ opacity: isHover ? 0.5 : 1 }}
              />
            </Button>
          </FileTrigger>
        </div>
      )}

      <div
        style={{ fontSize: `${fontSize * 0.8}vw` }}
        className="flex py-[1vh] px-[.7vw]"
      >
        <div className="w-[16vw] flex flex-col gap-[.5vh]">
          <Label className="font-semibold">{`${toPascalCase(resourceField)} Name*`}</Label>
          <span
            style={{ fontSize: `${fontSize * 0.65}vw` }}
            className="text-torus-text-opacity-50 text-nowrap"
          >
            {`Enter the name of the ${resourceField}.`}
          </span>
        </div>
        <Input
          id="name"
          name="name"
          type="text"
          placeholder={`Enter ${resourceField} name`}
          // className={`w-[21.3vw] focus:outline-none bg-torus-bg-card text-torus-text px-[.5vw] py-[.4vh] rounded-lg border border-torus-border`}
          className={`w-[21.8vw] focus:outline-none bg-torus-bg-card text-torus-text px-[.5vw] py-[.4vh] rounded-lg border border-torus-border`}
          onChange={handleInputChange}
          value={inputValue.name}
        />
      </div>
      <div
        style={{ fontSize: `${fontSize * 0.8}vw` }}
        className="flex py-[1vh] px-[.7vw]"
      >
        <div className="w-[16vw] flex flex-col gap-[.5vh]">
          <Label className="font-semibold">{`${toPascalCase(resourceField)} Code*`}</Label>

          <span
            style={{ fontSize: `${fontSize * 0.65}vw` }}
            className="text-torus-text-opacity-50 text-nowrap"
          >
            {`Enter the code of the ${resourceField}.`}
          </span>
        </div>
        <Input
          id="code"
          name="code"
          type="text"
          placeholder={`Enter ${resourceField} code`}
          className={`w-[21.8vw] focus:outline-none bg-torus-bg-card text-torus-text px-[.5vw] py-[.4vh] rounded-lg border border-torus-border`}
          onChange={handleInputChange}
          readOnly={resource?.code ? true : false}
          value={inputValue.code?.replace(`${parentCode}`, "")}
        />
      </div>

      {/* <hr className="w-full border border-torus-border-line" /> */}
      <hr className="w-full border-torus-text-opacity-15" style={{ opacity: 0.8 }} />

      <div className="flex justify-end w-full gap-[.5vw] py-[1vh] pr-[1.5vw]">
        <Button
          onPress={close}
          style={{ fontSize: `${fontSize * 0.8}vw` }}
          className={
            "outline-none px-[.5vw] py-[.5vh] rounded-lg bg-torus-bg border border-torus-border"
          }
        >
          Cancel
        </Button>
        <Button
          onPress={handleAdd}
          style={{
            backgroundColor: accentColor,
            color: getTextColorForBackground(accentColor),
            fontSize: `${fontSize * 0.8}vw`,
          }}
          className={"outline-none px-[.5vw] py-[.5vh] rounded-lg"}
        >
          {resource?.code ? "Update" : "Create"}
        </Button>
      </div>
    </div>
  );
};

export default AddGroupLevelModal;
