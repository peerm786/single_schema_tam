"use client";
import { ImageOrFallback } from "@/components/imageFallBack";
import { useAppearanceStore } from "@/lib/store/appearance";
import React, { useCallback, useEffect, useState } from "react";
import { Button, FileTrigger, Input, Label } from "react-aria-components";
import SwitchComponent from "@/components/switch";
import TorusDropDown from "@/components/dropdown";
import { useBuilder } from "..";
import { CameraIcon } from "@/app/[tenant]/constants/SVGApplications";
import { IoIosArrowDown } from "react-icons/io";
import { useFetchApplicationTenantsInfo } from "@/lib/query/builder.query";
import { useTenant } from "@/app/[tenant]/TenantProvider";

const ApplicationInfo = () => {
  const { applicationInfo, setApplicationInfo } = useBuilder();
  const encryptionTypes = ["vault", "AESGCM", "AESCTR", "RSA"];
  const tenant = useTenant();
  const { data: applicationTenantsInfo } = useFetchApplicationTenantsInfo(
    tenant
  );
  const { fontSize } = useAppearanceStore();
  const [selectedFiles, setSelectedFiles] = useState<File | null>(null);
  const [isImgRendering, setIsImgRendering] = useState(false);

  const handleFileSelect = (file: any, type: string) => {
    if (file.length > 0 && type == "logo") {
      setSelectedFiles(file[0]);
      setIsImgRendering(false);
    }
  };

  const handleChangeApp = (e: any) => {
    const { name, value } = e.target;

    if (name === "appTenants") {
      const tenantNameSet = new Set(value);
      const filteredData =
        applicationTenantsInfo?.data?.filter((item: any) =>
          tenantNameSet.has(item.tenant_name),
        ) ?? [];

      setApplicationInfo((prev: any) => ({
        ...prev,
        appTenants: filteredData,
      }));
    } else if (name !== "appTenants") {
      setApplicationInfo((prev: any) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  return (
    <div
      className={`flex flex-col gap-[1.62vh] px-[1.17vw] py-[2.5vh] w-full outline-none`}
    >
      {/* <div className="flex flex-col gap-[2vh]"> */}
      <div className="flex gap-[14vw] items-center">
        <div className="flex flex-col gap-[0.58vw]">
          <Label
            className="leading-[1.04vh] font-semibold"
            style={{
              color: "var(--torus-text)",
              fontSize: `${fontSize * 0.72}vw`,
            }}
          >
            App Icon*
          </Label>
          <p
            className="leading-[1.04vh]"
            style={{
              color: "var(--torus-text-opacity-50)",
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
                "outline-none flex cursor-pointer items-center justify-center rounded-full w-[4.70vw] h-[4.70vw]"
              }
            >
              <ImageOrFallback
                htmlElement={
                  <span
                    className="flex cursor-pointer items-center justify-center w-[2.8vw] h-[2.8vw] rounded-full"
                    style={{
                      backgroundColor: "var(--torus-bg-card)",
                    }}
                  >
                    <CameraIcon fill={"var(--torus-text)"} />
                  </span>
                }
                refetch={isImgRendering}
                src={
                  selectedFiles
                    ? URL.createObjectURL(selectedFiles)
                    : applicationInfo?.logo
                }
                isCDNURL={selectedFiles ? false : true}
                className="w-[4.70vw] h-[4.70vw] rounded-full object-cover"
              />
            </Button>
          </FileTrigger>
        </div>
      </div>

      <hr
        className="w-full"
        style={{ borderColor: "var(--torus-text-opacity-15)" }}
      />

      <div className="flex w-[40vw] items-center">
        <div className="flex flex-col gap-[0.58vw]">
          <Label
            className="leading-[1.04vh] font-semibold"
            style={{
              color: "var(--torus-text)",
              fontSize: `${fontSize * 0.72}vw`,
            }}
          >
            App Name*
          </Label>
          <p
            className="leading-[1.04vh]"
            style={{
              color: "var(--torus-text-opacity-50)",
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
          value={applicationInfo?.name ? applicationInfo?.name : ""}
          onChange={handleChangeApp}
          onFocus={(e) =>
            (e.target.style.borderColor = "var(--torus-accent-color)")
          }
          onBlur={(e) =>
            (e.target.style.borderColor = "var(--torus-text-opacity-15)")
          }
          className={`border ml-auto w-[16vw] leading-[1.04vh] p-[0.58vw] rounded-lg focus:outline-none`}
          style={{
            backgroundColor: "var(--torus-bg-card)",
            color: "var(--torus-text)",
            fontSize: `${fontSize * 0.72}vw`,
            borderColor: "var(--torus-text-opacity-15)",
          }}
        />
      </div>

      <hr
        className="w-full"
        style={{ borderColor: "var(--torus-text-opacity-15)" }}
      />

      <div className="flex w-[40vw] items-center">
        <div className="flex flex-col gap-[0.58vw]">
          <Label
            className="leading-[1.04vh] font-semibold"
            style={{
              color: "var(--torus-text)",
              fontSize: `${fontSize * 0.72}vw`,
            }}
          >
            App Code*
          </Label>
          <p
            className="leading-[1.04vh]"
            style={{
              color: "var(--torus-text-opacity-50)",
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
          defaultValue={applicationInfo?.code ? applicationInfo?.code : ""}
          onChange={(e) => {
            e.target.value = e.target.value.replace(/[^a-zA-Z0-9 ]/g, "");
          }}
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
          className={`border ml-auto w-[16vw] leading-[1.04vh] p-[0.58vw]  rounded-lg focus:outline-none`}
          style={{
            backgroundColor: "var(--torus-bg-card)",
            color: "var(--torus-text)",
            fontSize: `${fontSize * 0.72}vw`,
            borderColor: "var(--torus-text-opacity-15)",
          }}
          disabled
        />
      </div>

      <hr
        className="w-full"
        style={{ borderColor: "var(--torus-text-opacity-15)" }}
      />

      {/* toggle */}
      <div className="flex items-center">
        <div className="flex flex-col w-[24vw] gap-[0.62vh]">
          <h1
            className="font-semibold leading-[1.04vh]"
            style={{
              color: "var(--torus-text)",
              fontSize: `${fontSize * 0.72}vw`,
            }}
          >
            Is this a SaaS application?
          </h1>
          <p
            className="leading-[1.85vh]"
            style={{
              color: "var(--torus-text-opacity-50)",
              fontSize: `${fontSize * 0.72}vw`,
            }}
          >
            Toggle to grant this Saas application
          </p>
        </div>
        <div className="">
          <SwitchComponent
            isSelected={applicationInfo?.isSaasApplication || false}
            onChange={() =>
              handleChangeApp({
                target: {
                  name: "isSaasApplication",
                  value: !applicationInfo?.isSaasApplication,
                },
              })
            }
          />
        </div>
      </div>

      <hr
        className="w-full"
        style={{ borderColor: "var(--torus-text-opacity-15)" }}
      />

      <div className="flex w-[40vw] items-center">
        <div className="flex flex-col w-[20vw] gap-[0.62vh]">
          <h1
            className="font-semibold leading-[1.04vh]"
            style={{
              color: "var(--torus-text)",
              fontSize: `${fontSize * 0.72}vw`,
            }}
          >
            Application Tenants
          </h1>
          <p
            className="leading-[1.85vh]"
            style={{
              color: "var(--torus-text-opacity-50)",
              fontSize: `${fontSize * 0.72}vw`,
            }}
          >
            Set the Saas application by activate
          </p>
        </div>
        <div className="ml-auto">
          <TorusDropDown
            items={applicationTenantsInfo?.data?.map((item: any) => ({
              key: item.tenant_name,
              label: item.tenant_name,
            }))}
            selected={
              applicationInfo?.appTenants?.map(
                (item: any) => item.tenant_name,
              ) ?? []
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
                  applicationInfo?.appTenants?.length >= 1 &&
                  applicationInfo?.appTenants
                    ?.map((item: any) => item.tenant_name)
                    .join(", ")
                }
                className="flex gap-[.5vw] items-center justify-between w-[15vw]"
              >
                <span 
                  className="block max-w-[10vw] truncate"
                  style={{ fontSize: `${fontSize * 0.65}vw` }}
                >
                  {applicationInfo?.appTenants?.length
                    ? applicationInfo?.appTenants
                        ?.map((item: any) => item.tenant_name)
                        .join(", ")
                    : "Select Application Tenants"}
                </span>

                <IoIosArrowDown
                  // size={18}
                  style={{ fontSize: `${fontSize * 0.72}vw` }}
                  className="text-torus-text-opacity-50"
                />
              </div>
            }
            isDisabled={!applicationInfo?.isSaasApplication}
            classNames={{
              buttonClassName:
                // "flex pl-[0.58vw] py-[1vh] bg-torus-bg-card w-[16vw] border border-torus-text-opacity-15 rounded-lg",
                "flex px-[0.58vw] py-[0.59vw] bg-torus-bg-card w-[16vw] border border-torus-text-opacity-15 rounded-lg",
                // popoverClassName: "max-w-[16vw]",
                popoverClassName: "max-w-[10vw]",
            }}
          />
        </div>
      </div>
      {/* </div> */}

      <hr
        className="w-full"
        style={{ borderColor: "var(--torus-text-opacity-15)" }}
      />

      <div className="w-full flex gap-[0.58vw] justify-end items-center">
        <Button
          className="px-[1.17vw] py-[1.62vh] leading-[1.25vh] rounded-md outline-none"
          style={{
            color: "var(--torus-text)",
            backgroundColor: "var(--torus-bg-card)",
            fontSize: `${fontSize * 0.83}vw`,
          }}
          onPress={close}
        >
          Cancel
        </Button>
        <Button
          style={{
            backgroundColor: "var(--torus-accent-color)",
            fontSize: `${fontSize * 0.83}vw`,
          }}
          className="px-[1.17vw] py-[1.62vh] leading-[1.25vh] rounded-lg outline-none text-torus-accent-text-color"
          //   onPress={handleSave}
        >
          Save
        </Button>
      </div>
    </div>
  );
};

export default ApplicationInfo;
