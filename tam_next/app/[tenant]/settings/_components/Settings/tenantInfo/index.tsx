import React, { useEffect, useRef, useState } from "react";
import {
  Button,
  Dialog,
  DialogTrigger,
  FileTrigger,
  Input,
  Modal,
  ModalOverlay,
} from "react-aria-components";
import {
  acceptedImageFileTypes,
  cn,
  hexWithOpacity,
} from "../../../../../../lib/utils/utility";
import { getCookie } from "../../../../../../lib/utils/cookiemgmt";
import { AxiosService } from "../../../../../../lib/utils/axiosService";
import { useAppearanceStore } from "@/lib/store/appearance";
import { Toast } from "@/components/Toast";
import { ImageOrFallback } from "@/components/imageFallBack";
import { ArrowForward, CameraIcon } from "@/app/[tenant]/constants/SVGApplications";

import ImagePreviewModal from "@/components/ImagePreviewModel";
import AppCreation from "./ApplicationInfo";
import ApplicationTenantsModal from "./ApplicationTenantsModal";
import { useTenant } from "@/app/[tenant]/TenantProvider";
import { AppAppearanceIcon, FileGallery } from "@/app/[tenant]/manager/releasemanagement/_components/builder/BuilderSVGApplication";

const TenantProfile = () => {
  const { fontSize, accentColor } = useAppearanceStore();
  const tenant = useTenant();
  const [tenantProfileData, setTenantProfileData] = useState<any>({});
  const [appEnvData, setAppEnvData] = useState<any[]>([]);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState<string | null>(
    null,
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [bgGradient, setBgGradient] = useState<string>(
    "linear-gradient(to right, #f4f5fa, #f4f5fa)",
  );
  const [isImgRendering, setIsImgRendering] = useState(false);

  const handleProfileInputChange = (key: string, value: string) => {
    setTenantProfileData((prev: any) => ({ ...prev, [key]: value }));
  };

  const handleUploads = async (file: any, filename: string) => {
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("bucketFolderame", "torus");
      data.append("folderPath", `9.1/${tenant}/resources/images`);

      if (tenantProfileData[filename]) {
        const deletionResponse = await AxiosService.delete(`${tenant}/delete-asset`, {
          headers: {
            url: tenantProfileData[filename] as string,
            Authorization: `Bearer ${getCookie("tp_tk")}`,
          },
          validateStatus: (status) => status < 502,
        });
        if (deletionResponse.status == 200) {
          setTenantProfileData((prev: any) => ({ ...prev, [filename]: "" }));
        }
      }
      const res = await AxiosService.post(`${tenant}/upload`, data, {
        headers: {
          "Content-Type": "multipart/form-data",
          filename: file.name ? file.name.replace(/\.[^/.]+$/, "") : filename,
          Authorization: `Bearer ${getCookie("tp_tk")}`,
        },
      });

      if (res.status === 201) {
        const responseData = res.data.imageUrl;
        setFileUrl(responseData);
        handleProfileInputChange(filename, responseData);
        setIsImgRendering(true);
      } else {
        throw new Error("File upload failed");
      }
    } catch (error) {
      Toast(
        "error",
        error instanceof Error ? error.message : "Error uploading file",
        error,
        undefined,
        { errCode: "MINIO-002", errGrp: "imageUpload", errType: "error" },
      );
    }
  };

  const handleFileSelect = (file: FileList, type: string) => {
    if (file.length > 0 && type == "Logo") {
      setSelectedFile(file[0]);
      setIsPreviewModalOpen("Logo");
    } else if (file.length > 0 && type == "Favicon") {
      setSelectedFile(file[0]);
      setIsPreviewModalOpen("Favicon");
    }
    setIsImgRendering(false);
  };

  const handlechange = () => {
    if (isPreviewModalOpen === "Logo") {
      document.getElementById("previewImagebtnLogofortenant")?.click();
      return;
    } else if (isPreviewModalOpen === "Favicon") {
      document.getElementById("previewImagebtnFaviconfortenant")?.click();
      return;
    }
    setIsPreviewModalOpen(null);
  };

  const getAppEnvInfo = async (tenantParam: string) => {
    try {
      const res = await AxiosService.get(
        `${tenant}/getTenantInfo?tenant=${tenantParam.toUpperCase()}`,
        {
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
          },
        },
      );

      if (res.status === 200) {
        let profileResult: Record<string, any> = {};
        Object.entries(res.data).forEach(([key, value]) => {
          if (
            typeof value === "string" ||
            key === "mobileAppearance" ||
            key === "fontFamily"
          ) {
            profileResult[key] = value;
          }
        });
        setTenantProfileData(profileResult);
      }

      const result = res.data.AG;

      if (result && Array.isArray(result)) {
        // Filter out any fully empty entry
        const nonEmptyEntries = result.filter(
          (v) => v.code !== "" || v.name !== "",
        );

        // Always add a single empty entry at the end
        const reordered = [
          ...nonEmptyEntries,
          { code: "", name: "", description: "", icon: "", APPS: [] },
        ];

        setAppEnvData(reordered);
      }
    } catch (error) {
      Toast(
        "error",
        "Error Occurred While Fetching Application Environment info",
        error,
        undefined,
        { errCode: "CC-002", errGrp: "applicationInfo", errType: "error" },
      );
    }
  };

  useEffect(() => {
    if (tenant) {
      getAppEnvInfo(tenant);
    }
  }, [tenant]);

  //   useEffect(() => {
  //     if (typeof window === "undefined" || !tenantProfileData?.Logo) return;

  //     const image = new window.Image(); // use `window.Image` explicitly
  //     image.crossOrigin = "anonymous";
  //     if (typeof tenantProfileData.Logo === "string") {
  //       image.src = tenantProfileData.Logo;
  //     }

  //     image.onload = () => {
  //       try {
  //         const colorThief = new ColorThief();
  //         const palette = colorThief.getPalette(image, 5);

  //         if (!palette || palette.length === 0) return;

  //         const vibrantColor =
  //           palette.find(([r, g, b]) => {
  //             const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  //             return brightness > 80 && brightness < 220;
  //           }) || palette[0];

  //         const [r, g, b] = vibrantColor;
  //         const gradient = `linear-gradient(to right, rgb(${r},${g},${b}), #f5f5f5)`;
  //         setBgGradient(gradient);
  //       } catch (e) {
  //         console.error("Color extraction failed", e);
  //         setBgGradient("linear-gradient(to right, #f4f5fa, #f4f5fa)");
  //       }
  //     };

  //     image.onerror = () => {
  //       setBgGradient("linear-gradient(to right, #f4f5fa, #f4f5fa)");
  //     };
  //   }, [tenantProfileData?.Logo]);

  return (
    <div className="w-full h-full flex flex-col gap-[2vh] px-[1vw] py-[2vh]">
      <div className="flex flex-col">
        <h1
          style={{
            fontSize: `${fontSize * 1.25}vw`,
          }}
          className=" leading-[1.04vw] font-semibold text-torus-text"
        >
          Tenant Profile
        </h1>
        <p
          style={{
            fontSize: `${fontSize * 0.83}vw`,
          }}
          className=" leading-[1.04vw] mt-[0.29vw] text-torus-text-opacity-50"
        >
          Add your tenant related information here
        </p>
      </div>

      <div className="flex gap-[1vw] items-start">
        <div className="tennantProfile w-[63vw]">
          <div className="relative shadow rounded-lg border border-torus-text-opacity-15">
            {/* Cover Image */}
            <div
              className="h-[12vh] rounded-t-lg"
              style={{
                backgroundImage: tenantProfileData.Logo ? bgGradient : "none",
                backgroundColor: tenantProfileData.Logo
                  ? undefined
                  : "var(--torus-bg-card)",
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
              }}
            ></div>
            {/* Profile Section */}
            <div className="flex items-center px-[1.75vw] py-[1.7vh] rounded-b-lg bg-torus-bg">
              <FileTrigger
                acceptedFileTypes={acceptedImageFileTypes}
                onSelect={(e) => {
                  e && handleFileSelect(e, "Logo");
                }}
              >
                <div className="relative">
                  {/* Profile Picture Placeholder */}
                  <div className="cursor-pointer rounded-full flex items-center justify-center border-[0.40vw] -mt-[6vw] bg-torus-bg-card border-torus-bg">
                    <Button
                      id="previewImagebtnLogofortenant"
                      className="outline-none"
                      isDisabled
                    >
                      <ImageOrFallback
                        htmlElement={
                          <div
                            className={cn(
                              `outline-none w-[8.1vw] h-[8.1vw] rounded-full flex items-center justify-center border bg-torus-bg-card border-torus-bg`,
                            )}
                          >
                            <CameraIcon fill={"var(--torus-text)"} />
                          </div>
                        }
                        refetch={isImgRendering}
                        src={tenantProfileData.Logo as string}
                        className="w-[8.1vw] h-[8.1vw] rounded-full object-cover"
                      />
                    </Button>
                  </div>
                </div>
              </FileTrigger>

              <div className="flex flex-col gap-[1.24vh] ml-[1.17vw]">
                <Input
                  className="outline-none font-semibold leading-[1.39vh] text-torus-text bg-torus-bg"
                  style={{
                    fontSize: `${fontSize * 0.83}vw`,
                  }}
                  disabled
                  type="text"
                  placeholder="Enter your company name"
                  value={tenantProfileData.Name ?? ""}
                  onChange={(e) =>
                    handleProfileInputChange("Name", e.target.value)
                  }
                />
                <p
                  className="leading-[1.39vh] text-torus-text-opacity-35"
                  style={{
                    fontSize: `${fontSize * 0.72}vw`,
                  }}
                >
                  {tenantProfileData.Code}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-[.5vh] w-[23vw] h-fit rounded-lg px-[1vw] py-[1.3vh] bg-torus-bg-card">
          <div className="flex flex-col gap-[.3vh]">
            <h2
              style={{
                fontSize: `${fontSize * 0.83}vw`,
              }}
              className="leading-[1.04vh] font-semibold mb-[0.6vw] text-torus-text"
            >
              Favicon
            </h2>
            <p
              style={{
                fontSize: `${fontSize * 0.72}vw`,
              }}
              className="leading-[1.04vh] mb-[0.6vw] text-torus-text-opacity-50"
            >
              Upload the favicon of the application
            </p>
          </div>

          <div
            className="applicationFavicon flex items-center gap-[1vw]"
            onDragOver={(e) => e.preventDefault()}
            onDragEnter={(e) => e.preventDefault()}
          >
            <div className="flex flex-col items-center rounded-md">
              <div>
                <ImageOrFallback
                  htmlElement={
                    <FileGallery
                      fill={"var(--torus-text)"}
                      width="2.5vw"
                      height="5vh"
                    />
                  }
                  refetch={isImgRendering}
                  src={tenantProfileData.Favicon as string}
                  className="w-[3vw] h-[2.5vw] object-cover rounded border border-torus-bg-opacity-15"
                />
              </div>
            </div>

            <FileTrigger
              onSelect={(e) => {
                e && handleFileSelect(e, "Favicon");
              }}
              acceptedFileTypes={["image/png", "image/jpeg", "image/x-icon"]}
            >
              <Button
                id="previewImagebtnFaviconfortenant"
                style={{
                  fontSize: `${fontSize * 0.83}vw`,
                }}
                className="leading-[1.25vh] px-[2vw] py-[1.3vh] outline-none rounded-md bg-torus-bg text-torus-text"
                isDisabled
              >
                Change Image
              </Button>
            </FileTrigger>
          </div>

          <ImagePreviewModal
            isOpen={isPreviewModalOpen}
            selectedFile={selectedFile}
            setIsOpen={setIsPreviewModalOpen}
            handleUploads={handleUploads}
            setSelectedFile={setSelectedFile}
            handlechange={handlechange}
          />

          <div className="resourceManagement">
            <div className="flex mt-[1vh]">
              <h2
                style={{
                  fontSize: `${fontSize * 0.72}vw`,
                }}
                className="leading-[1.04vh] font-semibold mb-[0.29vw] text-torus-text"
              >
                Default Settings
              </h2>
            </div>
          </div>

          <DialogTrigger>
            <Button
              style={{
                backgroundColor: hexWithOpacity(accentColor, 0.1),
                color: accentColor,
                fontSize: `${fontSize * 0.83}vw`,
              }}
              className="outline-none flex w-[21vw] gap-[.8vw] cursor-pointer text-nowrap items-center leading-[1.25vh] px-[1vw] py-[1.2vh] rounded-md"
            >
              <AppAppearanceIcon
                height="1.2vw"
                width="1.2vw"
                fill={accentColor}
              />{" "}
              Application Tenants
              <span className="flex w-[8.3vw] justify-end">
                <ArrowForward fill={accentColor} />
              </span>
            </Button>
            <ModalOverlay className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-md flex items-center justify-center">
              <Modal isDismissable className={`outline-none w-[37.23vw]`}>
                <Dialog
                  className={`rounded-lg outline-none bg-torus-bg-card text-torus-text`}
                >
                  {({ close }) => <ApplicationTenantsModal close={close} />}
                </Dialog>
              </Modal>
            </ModalOverlay>
          </DialogTrigger>
        </div>
      </div>

      <div className="flex flex-col h-[55vh] overflow-y-auto scrollbar-hide">
        <h1
          style={{
            fontSize: `${fontSize * 1}vw`,
          }}
          className={`font-semibold leading-[1.85vh] text-torus-text`}
        >
          Applications
        </h1>
        <AppCreation data={appEnvData} onUpdate={setAppEnvData} />
      </div>
    </div>
  );
};

export default TenantProfile;
