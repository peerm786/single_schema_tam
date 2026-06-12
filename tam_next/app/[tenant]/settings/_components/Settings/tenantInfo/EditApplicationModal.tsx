"use client";
import React, { useCallback, useEffect, useState } from "react";
import { Button, FileTrigger, Input, Label } from "react-aria-components";
import _ from "lodash";
import { AxiosService } from "../../../../../../lib/utils/axiosService";
import { useAppearanceStore } from "@/lib/store/appearance";
import {
  useFetchApplicationTenantsInfo,
  useFetchSelectedApplicationTenants,
} from "@/lib/query/builder.query";
import { Toast } from "@/components/Toast";
import {
  CameraIcon,
  DownArrow,
  Multiply,
} from "@/app/[tenant]/constants/SVGApplications";
import { ImageOrFallback } from "@/components/imageFallBack";
import SwitchComponent from "@/components/switch";
import TorusDropDown from "@/components/dropdown";
import { IoIosArrowDown } from "react-icons/io";
import { useQueryClient } from "@tanstack/react-query";
import { useTenant } from "@/app/[tenant]/TenantProvider";

interface ApplicationModalProps {
  parentPath: string;
  handleUpdateData: (content: any, path: string) => void;
  data: any;
  close: () => void;
  agCode?: string;
}

const ApplicationModal = ({
  parentPath,
  handleUpdateData,
  data,
  close,
  agCode,
}: ApplicationModalProps) => {
  const [appData, setAppData] = useState<Record<string, any>>({});
  const [selectedEncryptionType, setSelectedEncryptionType] = useState("");
  const [inputValues, setInputValues] = useState<Record<string, string>>({
    privateKey: "",
    publicKey: "",
    url: "",
    mode: "",
    key: "",
    token: "",
    IVlength: "",
  });
  const { fontSize } = useAppearanceStore();
  const tenant = useTenant();
  const { data: applicationTenantsInfo } = useFetchApplicationTenantsInfo(
    tenant as string,
  );
  const [existingAppCode, setExistingAppCode] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File | null>(null);
  const [isImgRendering, setIsImgRendering] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const queryClient = useQueryClient();

  const handleFileSelect = (file: any, type: string) => {
    if (file.length > 0 && type == "logo") {
      setSelectedFiles(file[0]);
      setIsImgRendering(false);
    }
  };

  useEffect(() => {
    if (_.get(data, parentPath)) {
      setIsEdit(true);
      setAppData(_.get(data, parentPath));
    }
  }, []);

  const { data: selectedApplicationTenants } =
    useFetchSelectedApplicationTenants(
      tenant as string,
      agCode as string,
      appData?.code,
      appData?.isSaasApplication,
    );

  const handleChangeApp = (e: any) => {
    const { name, value } = e.target;
    if (name === "appPath") {
      setAppData((prev) => ({
        ...prev,
        [name]: value,
        generatedUrl: `http://${prev.HostIP}:${prev.volumePath}`,
      }));
    } else if (name === "appTenants") {
      const filteredData = applicationTenantsInfo?.data?.filter((item: any) =>
        value.includes(item.tenant_name),
      );

      setAppData((prev) => ({
        ...prev,
        appTenants: filteredData,
      }));
    } else {
      setAppData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSave = async () => {
    try {
      const res = await AxiosService.post(
        `${tenant}/releaseMmanagement/syncAppTenants`,
        {
          tenant,
          ag: agCode,
          app: appData.code,
          data: appData.appTenants,
        },
      );
      if (res.status === 201) {
        handleUpdateData(appData, parentPath);
        Toast("success", "Application updated successfully");
        queryClient.invalidateQueries({
          queryKey: [
            "selected_application_tenants_info",
            tenant,
            agCode,
            appData.code,
          ],
        });
        close();
      }
    } catch (error) {
      Toast("error", "Error Occured in applicationFileUpload", error);
    }
  };

  const handleEncryptionTypeChange = useCallback(
    (type: string) => {
      // If user selects the same type → clear it
      if (!type) {
        setSelectedEncryptionType("");
        setInputValues({
          privateKey: "",
          publicKey: "",
          url: "",
          mode: "",
          key: "",
          token: "",
          IVlength: "",
        });
        return;
      }

      setSelectedEncryptionType(type);

      if (appData.encryption?.type === type) {
        setInputValues(appData.encryption);
      } else {
        setInputValues({
          privateKey: "",
          publicKey: "",
          url: "",
          mode: "",
          key: "",
          token: "",
          IVlength: "",
        });
      }
    },
    [appData.encryption, selectedEncryptionType],
  );

  const handleEncryptionInfoChange = (e: any) => {
    const { name, value } = e.target;
    setInputValues((prev: any) => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    if (appData.encryption?.type) {
      setSelectedEncryptionType(appData.encryption.type);
      setInputValues(appData.encryption);
    }
  }, [appData.encryption]);

  useEffect(() => {
    if (selectedApplicationTenants) {
      setAppData((prev) => ({
        ...prev,
        appTenants: selectedApplicationTenants.data,
      }));
    }
  }, [selectedApplicationTenants]);

  return (
    <div
      className={`flex flex-col gap-[1.62vh] items-center px-[1.17vw] py-[2.5vh] w-[44.73vw] outline-none`}
    >
      <div className="flex w-full items-center justify-between">
        <h2
          className="leading-[1.04vw] font-semibold text-torus-text"
          style={{
            fontSize: `${fontSize * 1.25}vw`,
          }}
        >
          Add App
        </h2>
        <div className="cursor-pointer" onClick={close}>
          <Multiply width="1vw" height="1vw" fill={"var(--torus-text)"} />
        </div>
      </div>

      <hr className="w-[44.73vw] border border-torus-text-opacity-15" />

      <div className="flex flex-col w-[39vw] gap-[2vh]">
        <div className="flex gap-[13vw] items-center">
          <div className="flex flex-col gap-[0.58vw]">
            <Label
              className="leading-[1.04vh] font-semibold text-torus-text"
              style={{
                fontSize: `${fontSize * 0.72}vw`,
              }}
            >
              App Icon
            </Label>
            <p
              className="leading-[1.04vh] text-torus-text-opacity-50"
              style={{
                fontSize: `${fontSize * 0.72}vw`,
              }}
            >
              Set the icon of the application
            </p>
          </div>
          <div className="flex gap-[0.58vw] border-2 rounded-full border-torus-border">
            <FileTrigger
              acceptedFileTypes={["image/png", "image/jpeg", "image/x-icon"]}
              onSelect={(e) => e && handleFileSelect(e, "logo")}
            >
              <Button
                className={
                  "outline-none flex items-center justify-center rounded-full w-[8.1vw] h-[8.1vw]"
                }
                isDisabled
              >
                <ImageOrFallback
                  htmlElement={
                    <span className="flex cursor-pointer items-center justify-center w-[8.1vw] h-[8.1vw] rounded-full bg-torus-bg-card">
                      <CameraIcon fill={"var(--torus-text)"} />
                    </span>
                  }
                  refetch={isImgRendering}
                  src={
                    selectedFiles
                      ? URL.createObjectURL(selectedFiles)
                      : appData?.logo
                  }
                  isCDNURL={selectedFiles ? false : true}
                  className="w-[8.1vw] h-[8.1vw] rounded-full object-cover"
                />
              </Button>
            </FileTrigger>
          </div>
        </div>

        <div className="flex items-center">
          <div className="flex flex-col gap-[0.58vw]">
            <Label
              className="leading-[1.04vh] font-semibold text-torus-text"
              style={{
                fontSize: `${fontSize * 0.72}vw`,
              }}
            >
              App Name
            </Label>
            <p
              className="leading-[1.04vh] text-torus-text-opacity-50"
              style={{
                fontSize: `${fontSize * 0.72}vw`,
              }}
            >
              Set the name of the application
            </p>
          </div>
          <Input
            type="text"
            placeholder={"Enter App Name"}
            name="name"
            value={appData?.name ? appData?.name : ""}
            disabled
            onChange={handleChangeApp}
            onFocus={(e) =>
              (e.target.style.borderColor = "var(--torus-accent-color)")
            }
            onBlur={(e) =>
              (e.target.style.borderColor = "var(--torus-text-opacity-15)")
            }
            className={`border ml-auto w-[16vw] leading-[1.04vh] p-[0.58vw] rounded-lg focus:outline-none bg-torus-bg-card text-torus-text border-torus-text-opacity-15`}
            style={{
              fontSize: `${fontSize * 0.72}vw`,
            }}
          />
        </div>

        <div className="flex items-center">
          <div className="flex flex-col gap-[0.58vw]">
            <Label
              className="leading-[1.04vh] font-semibold text-torus-text"
              style={{
                fontSize: `${fontSize * 0.72}vw`,
              }}
            >
              App Code
            </Label>
            <p
              className="leading-[1.04vh] text-torus-text-opacity-50"
              style={{
                fontSize: `${fontSize * 0.72}vw`,
              }}
            >
              Set the code of the application
            </p>
          </div>
          <Input
            type="text"
            placeholder={"Enter App Code"}
            name="code"
            defaultValue={appData?.code ? appData?.code : ""}
            onChange={(e) => {
              e.target.value = e.target.value.replace(/[^a-zA-Z0-9 ]/g, "");
            }}
            disabled={existingAppCode ? false : isEdit}
            onFocus={(e) =>
              (e.target.style.borderColor = "var(--torus-accent-color)")
            }
            onBlur={(e) => {
              handleChangeApp(e);
              e.target.style.borderColor = "var(--torus-text-opacity-15)";
            }}
            onKeyDown={(e) => {
              if (e.key == "Enter") {
                handleChangeApp(e);
              }
            }}
            className={`border ml-auto w-[16vw] leading-[1.04vh] p-[0.58vw]  rounded-lg focus:outline-none bg-torus-bg-card text-torus-text border-torus-text-opacity-15`}
            style={{
              fontSize: `${fontSize * 0.72}vw`,
            }}
          />
        </div>

        <div className="flex items-center ">
          <div className="flex flex-col w-[20vw] gap-[0.62vh]">
            <h1
              className="font-semibold leading-[1.04vh] text-torus-text"
              style={{
                fontSize: `${fontSize * 0.72}vw`,
              }}
            >
              Deployment Pipeline
            </h1>
            <p
              className="leading-[1.85vh] text-torus-text-opacity-50"
              style={{
                fontSize: `${fontSize * 0.72}vw`,
              }}
            >
              Set the deployment pipeline of the application
            </p>
          </div>
          <div className="ml-auto">
            {/* <ArtifactDisplayModal
              fabric="CDF-DPD"
              parentHeading={ */}
            <Button
              className="flex items-center border focus:outline-none justify-between leading-[1.85vh] w-[15.88vw] p-[0.58vw] h-[4.07vh] rounded-md outline-none bg-torus-bg-card text-torus-text-opacity-50 border-torus-text-opacity-15"
              style={{
                fontSize: `${fontSize * 0.72}vw`,
              }}
            >
              <span>
                {appData["deploymentArtifactKey"]
                  ? appData["deploymentArtifactKey"].split(":")[11] +
                    "-" +
                    appData["deploymentArtifactKey"].split(":")[13]
                  : "Select from the list"}
              </span>
              {!appData["deploymentArtifactKey"] && (
                <DownArrow fill={"var(--torus-text)"} />
              )}
            </Button>
            {/* }
              isCalledFromContextMenu={false}
              height={78.7}
              width={44.73}
              setDPDArtifactKey={handleChangeApp}
            /> */}
          </div>
        </div>

        <div className="flex items-center">
          <div className="flex flex-col w-[20vw] gap-[0.62vh]">
            <h1
              className="font-semibold leading-[1.04vh] text-torus-text"
              style={{
                fontSize: `${fontSize * 0.72}vw`,
              }}
            >
              {"Encryption Type"}
            </h1>
            <p
              className="leading-[1.85vh] text-torus-text-opacity-50"
              style={{
                fontSize: `${fontSize * 0.72}vw`,
              }}
            >
              {"Set the encryption type of the application"}
            </p>
          </div>
          <div className="ml-auto">
            <Button
              className="flex items-center border focus:outline-none justify-between leading-[1.85vh] w-[15.88vw] p-[0.58vw] h-[4.07vh] rounded-md outline-none bg-torus-bg-card text-torus-text-opacity-50 border-torus-text-opacity-15"
              style={{
                fontSize: `${fontSize * 0.72}vw`,
              }}
            >
              <span>
                {selectedEncryptionType
                  ? selectedEncryptionType
                  : "Select Encryption Type"}
              </span>
              <DownArrow fill={"var(--torus-text-opacity-50)"} />
            </Button>
            {/* <TorusDropDown
              items={encryptionTypes.map((item: any) => ({
                key: item,
                label: item,
              }))}
              selected={selectedEncryptionType || ""}
              setSelected={(e) => handleEncryptionTypeChange(e[0])}
              selectionMode="multiple"
              title={
                <div className="flex items-center justify-between w-[15vw] px-[.5vw]">
                  {"Select Encryption Type"}
                  <IoIosArrowDown
                    size={18}
                    className="text-torus-text-opacity-50"
                  />
                </div>
              }
              isDisabled
              classNames={{
                buttonClassName:
                  "flex pl-[0.58vw] py-[1vh] bg-torus-bg-card w-[16vw] border border-torus-text-opacity-15 rounded-lg",
                popoverClassName: "max-w-[16vw]",
              }}
            /> */}
          </div>
        </div>

        {selectedEncryptionType === "" ? null : (
          <div className="flex items-center">
            <div className="flex flex-col w-[20vw] gap-[0.62vh]">
              <h1
                className="font-semibold leading-[1.04vh] text-torus-text"
                style={{
                  fontSize: `${fontSize * 0.72}vw`,
                }}
              >
                {"Encryption Info"}
              </h1>
              <p
                className="leading-[1.85vh] text-torus-text-opacity-50"
                style={{
                  fontSize: `${fontSize * 0.72}vw`,
                }}
              >
                {"Fill the Encryption Info of the selected Encryption"}
              </p>
            </div>
            <div className="ml-auto">
              {selectedEncryptionType === "RSA" ? (
                <div className="flex flex-col gap-[1vh] items-center">
                  <Input
                    type="text"
                    placeholder={"privateKey"}
                    name="privateKey"
                    value={inputValues?.privateKey ?? ""}
                    onChange={handleEncryptionInfoChange}
                    onFocus={(e) =>
                      (e.target.style.borderColor = "var(--torus-accent-color)")
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor =
                        "var(--torus-text-opacity-15)")
                    }
                    className={`border ml-auto w-[16vw] leading-[1.04vh] p-[0.58vw] rounded-lg focus:outline-none bg-torus-bg-card text-torus-text border-torus-text-opacity-15`}
                    style={{
                      fontSize: `${fontSize * 0.72}vw`,
                    }}
                  />
                  <Input
                    type="text"
                    placeholder={"publicKey"}
                    name="publicKey"
                    value={inputValues?.publicKey ?? ""}
                    onChange={handleEncryptionInfoChange}
                    onFocus={(e) =>
                      (e.target.style.borderColor = "var(--torus-accent-color)")
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor =
                        "var(--torus-text-opacity-15)")
                    }
                    className={`border ml-auto w-[16vw] leading-[1.04vh] p-[0.58vw] rounded-lg focus:outline-none bg-torus-bg-card text-torus-text border-torus-text-opacity-15`}
                    style={{
                      fontSize: `${fontSize * 0.72}vw`,
                    }}
                  />
                </div>
              ) : (
                <div className="flex flex-col gap-[1vh] items-center">
                  <Input
                    type="text"
                    placeholder={
                      selectedEncryptionType === "vault" ||
                      appData.encryption?.type === "vault"
                        ? "url"
                        : "mode"
                    }
                    name={selectedEncryptionType === "vault" ? "url" : "mode"}
                    value={
                      selectedEncryptionType
                        ? selectedEncryptionType === "vault"
                          ? inputValues?.url
                          : inputValues?.mode
                        : ""
                    }
                    onChange={handleEncryptionInfoChange}
                    onFocus={(e) =>
                      (e.target.style.borderColor = "var(--torus-accent-color)")
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor =
                        "var(--torus-text-opacity-15)")
                    }
                    className={`border ml-auto w-[16vw] leading-[1.04vh] p-[0.58vw] rounded-lg focus:outline-none bg-torus-bg-card text-torus-text border-torus-text-opacity-15`}
                    style={{
                      fontSize: `${fontSize * 0.72}vw`,
                    }}
                  />
                  <Input
                    type="text"
                    placeholder={
                      selectedEncryptionType === "vault" ? "key" : "key"
                    }
                    name={selectedEncryptionType === "vault" ? "key" : "key"}
                    value={
                      selectedEncryptionType
                        ? selectedEncryptionType === "vault"
                          ? inputValues?.key
                          : inputValues?.key
                        : ""
                    }
                    onChange={handleEncryptionInfoChange}
                    onFocus={(e) =>
                      (e.target.style.borderColor = "var(--torus-accent-color)")
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor =
                        "var(--torus-text-opacity-15)")
                    }
                    className={`border ml-auto w-[16vw] leading-[1.04vh] p-[0.58vw] rounded-lg focus:outline-none bg-torus-bg-card text-torus-text border-torus-text-opacity-15`}
                    style={{
                      fontSize: `${fontSize * 0.72}vw`,
                    }}
                  />
                  <Input
                    type="text"
                    placeholder={
                      selectedEncryptionType === "vault" ? "token" : "IVlength"
                    }
                    name={
                      selectedEncryptionType === "vault" ? "token" : "IVlength"
                    }
                    value={
                      selectedEncryptionType
                        ? selectedEncryptionType === "vault"
                          ? inputValues?.token
                          : inputValues?.IVlength
                        : ""
                    }
                    onChange={handleEncryptionInfoChange}
                    onFocus={(e) =>
                      (e.target.style.borderColor = "var(--torus-accent-color)")
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor =
                        "var(--torus-text-opacity-15)")
                    }
                    className={`border ml-auto w-[16vw] leading-[1.04vh] p-[0.58vw] rounded-lg focus:outline-none bg-torus-bg-card text-torus-text border-torus-text-opacity-15`}
                    style={{
                      fontSize: `${fontSize * 0.72}vw`,
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* toggle */}
        <div className="flex items-center">
          <div className="flex flex-col w-[23vw] gap-[0.62vh]">
            <h1
              className="font-semibold leading-[1.04vh] text-torus-text"
              style={{
                fontSize: `${fontSize * 0.72}vw`,
              }}
            >
              {"Is this a SaaS application?"}
            </h1>
            <p
              className="leading-[1.85vh] text-torus-text-opacity-50"
              style={{
                fontSize: `${fontSize * 0.72}vw`,
              }}
            >
              {"Toggle to grant this Saas application"}
            </p>
          </div>
          <div className="">
            <SwitchComponent
              isSelected={appData.isSaasApplication || false}
              onChange={() =>
                handleChangeApp({
                  target: {
                    name: "isSaasApplication",
                    value: !appData.isSaasApplication,
                  },
                })
              }
            />
          </div>
        </div>

        <div className="flex items-center">
          <div className="flex flex-col w-[20vw] gap-[0.62vh]">
            <h1
              className="font-semibold leading-[1.04vh] text-torus-text"
              style={{
                fontSize: `${fontSize * 0.72}vw`,
              }}
            >
              {"Application Tenants"}
            </h1>
            <p
              className="leading-[1.85vh] text-torus-text-opacity-50"
              style={{
                fontSize: `${fontSize * 0.72}vw`,
              }}
            >
              {"Set the Saas application by activate"}
            </p>
          </div>
          <div className="ml-auto">
            <TorusDropDown
              items={applicationTenantsInfo?.data?.map((item: any) => ({
                key: item.tenant_name,
                label: item.tenant_name,
              }))}
              selected={
                appData?.appTenants?.map((item: any) => item.tenant_name) ?? []
              }
              setSelected={(e) =>
                handleChangeApp({
                  target: {
                    name: "appTenants",
                    value: e,
                  },
                })
              }
              selectionMode="multiple"
              title={
                <div
                  title={
                    selectedApplicationTenants?.data?.length &&
                    selectedApplicationTenants?.data
                      ?.map((item: any) => item.tenant_name)
                      .join(", ")
                  }
                  className="flex items-center w-[15vw] justify-between px-[.5vw]"
                >
                  <span className="flex-1 min-w-0 truncate">
                    {selectedApplicationTenants?.data?.length
                      ? selectedApplicationTenants?.data
                          ?.map((item: any) => item.tenant_name)
                          .join(", ")
                      : "Select Application Tenants"}
                  </span>

                  <IoIosArrowDown
                    size={18}
                    className="text-torus-text-opacity-50"
                  />
                </div>
              }
              isDisabled={!appData.isSaasApplication}
              classNames={{
                buttonClassName:
                  "flex pl-[0.58vw] py-[1vh] bg-torus-bg-card w-[16vw] border border-torus-text-opacity-15 rounded-lg",
                popoverClassName: "max-w-[16vw]",
              }}
            />
          </div>
        </div>
      </div>

      <hr className="w-[44.83vw] border-torus-text-opacity-15" />

      <div className="w-full flex gap-[0.58vw] justify-end items-center">
        <Button
          className="px-[1.17vw] py-[1.62vh] leading-[1.25vh] rounded-md outline-none text-torus-text bg-torus-bg-card"
          style={{
            fontSize: `${fontSize * 0.83}vw`,
          }}
          onPress={close}
        >
          {"Cancel"}
        </Button>
        <Button
          style={{
            fontSize: `${fontSize * 0.83}vw`,
          }}
          className="px-[1.17vw] py-[1.62vh] leading-[1.25vh] rounded-lg outline-none text-torus-accent-text-color bg-torus-accent-color"
          onPress={handleSave}
        >
          {"Save"}
        </Button>
      </div>
    </div>
  );
};

export default ApplicationModal;
