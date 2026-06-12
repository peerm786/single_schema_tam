import React, { useEffect, useMemo, useState } from "react";
import { Button } from "react-aria-components";
import RenderMobileScreenProperties from "./RenderMobileScreenProperties";
import { useImageIconsQuery } from "@/lib/query/builder.query";
import { useBuilder } from "..";
import { useAppearanceStore } from "@/lib/store/appearance";
import {
  AppBuildIcon,
  LandingScreenIcon,
  LoadingTypeIcon,
  NavStyleIcon,
  OnboardingScreenIcon,
  PermissionIcon,
  ScreenPropertiesIcon,
  SecurityFabric,
  SplashImageIcon,
} from "../BuilderSVGApplication";
import { Toast } from "@/components/Toast";
import { AxiosService } from "@/lib/utils/axiosService";
import { getCookie } from "@/lib/utils/cookiemgmt";
import Loader from "@/components/torusLoader/LoaderComponent";
import { getTextColorForBackground } from "@/lib/utils/utility";
import { useTenant } from "@/app/[tenant]/TenantProvider";

const SplashScreenModal = ({
  artifactWithVersions,
}: {
  artifactWithVersions: any;
}) => {
  // const {editDeploy: bldcData} = useManager()
  const {
    mobileOnBoarding,
    setMobileOnBoarding,
    mobileMenuItems,
    setMobileMenuItems,
  } = useBuilder();
  const { fontSize } = useAppearanceStore();
  const [uploadIconModal, setUploadIconModal] = useState<boolean>(false);
  const [selectedTab, setSelectedTab] = useState("permission");
  const [searchTerm, setSearchTerm] = useState("");
  const tenant = useTenant();

  const headers = {
    bucket: "torus",
    path: `9.1/${tenant}/resources/splashImage`,
    type: "img",
  };
  const { data: iconList, refetch, isFetching } = useImageIconsQuery(headers);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedImage, setSelectedImage] = useState<File[] | null>(null);
  const [mobileOnboardingKeys, setMobileOnboardingKeys] = useState<
    { key: string; label: string }[]
  >([]);
  const [localOnBoarding, setLocalOnBoarding] =
    useState<Record<string, string | string[] | boolean | any>>(
      mobileOnBoarding,
    );
  const [data, setData] = useState<Set<string>>(
    mobileOnBoarding?.onboardingScreen &&
      Array.isArray(mobileOnBoarding?.onboardingScreen)
      ? new Set(mobileOnBoarding?.onboardingScreen)
      : new Set(),
  );

  const handlegetModelkeys = async (id: string, ufKeyArray: string[]) => {
    if (Array.isArray(ufKeyArray)) {
      const result = new Map(); // Map ensures uniqueness based on 'key'
      ufKeyArray
        .filter((item: string) => item.includes(`:${id}:`))
        .forEach((item: string) => {
          const keyData = {
            key: item,
            label: `${item.split(":")[11]} ${item.split(":")[13]}`,
          };
          result.set(keyData.key, keyData); // Use 'key' as the unique identifier
        });
      setMobileOnboardingKeys(Array.from(result.values())); // Get unique keyData objects
    } else {
      setMobileOnboardingKeys([]);
    }
  };

  useEffect(() => {
    if (artifactWithVersions) {
      handlegetModelkeys("UF-UFM", artifactWithVersions);
    }
  }, [artifactWithVersions]);

  const tabs = useMemo(() => {
    const tabData = [
      {
        title: "Permissions",
        code: "permission",
        svg: (
          <PermissionIcon
            fill={
              selectedTab === "permission"
                ? "var(--torus-accent-color)"
                : "var(--torus-text)"
            }
            size="0.99vw"
          />
        ),
      },
      {
        title: "Security",
        code: "security",
        svg: (
          <SecurityFabric
            fill={
              selectedTab === "security"
                ? "var(--torus-accent-color)"
                : "var(--torus-text)"
            }
            width="0.99vw"
            height="0.99vw"
          />
        ),
      },
      {
        title: "Navigation",
        code: "nav",
        svg: (
          <NavStyleIcon
            fill={
              selectedTab === "nav"
                ? "var(--torus-accent-color)"
                : "var(--torus-text)"
            }
            height="1vw"
            width="1vw"
          />
        ),
      },
      {
        title: "Splash Screen",
        code: "splash",
        svg: (
          <SplashImageIcon
            fill={
              selectedTab === "splash"
                ? "var(--torus-accent-color)"
                : "var(--torus-text)"
            }
            size="0.99vw"
          />
        ),
      },
      {
        title: "Authentication",
        code: "SignInandSignUp",
        svg: (
          <LoadingTypeIcon
            fill={
              selectedTab === "SignInandSignUp"
                ? "var(--torus-accent-color)"
                : "var(--torus-text)"
            }
            height="1vw"
            width=".99vw"
          />
        ),
      },
      {
        title: "Onboarding",
        code: "boarding",
        svg: (
          <OnboardingScreenIcon
            size="0.99vw"
            fill={
              selectedTab === "boarding"
                ? "var(--torus-accent-color)"
                : "var(--torus-text)"
            }
          />
        ),
      },
      {
        title: "Landing Screen",
        code: "landing",
        svg: (
          <LandingScreenIcon
            size="0.99vw"
            fill={
              selectedTab === "landing"
                ? "var(--torus-accent-color)"
                : "var(--torus-text)"
            }
          />
        ),
      },
      {
        title: "App Build Version",
        code: "buildVersion",
        svg: (
          <AppBuildIcon
            fill={
              selectedTab === "buildVersion"
                ? "var(--torus-accent-color)"
                : "var(--torus-text)"
            }
            size="0.95vw"
          />
        ),
      },
    ];
    return tabData;
  }, [selectedTab]);

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setSelectedImage(null);
    if (event.dataTransfer.files.length > 0) {
      setSelectedImage(Array.from(event.dataTransfer.files));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedImage(Array.from(e.target.files));
    }
  };

  const handleTabChange = (code: string) => {
    setSelectedTab(code);
    setUploadIconModal(false);
    setSearchTerm("");
  };

  const handleSaveButtonClick = async () => {
    if (uploadIconModal) {
      setLoading(true);
      if (!selectedImage) {
        setLoading(false);
        return;
      }
      const imageUploadResponse = [];
      for (let index = 0; index < selectedImage.length; index++) {
        const response = await handleUploads(selectedImage[index]);
        imageUploadResponse.push(response);
      }
      if (imageUploadResponse.every((response) => response)) {
        Toast("success", `Uploaded Images ${selectedImage?.length}`);
        setSelectedImage(null);
        setLoading(true);
      } else if (imageUploadResponse.some((response) => !response)) {
        const trueCount = imageUploadResponse.filter(
          (item) => item === true,
        ).length;
        Toast("error", `Uploaded Images ${trueCount}/${selectedImage?.length}`);
        setLoading(false);
      }
      setUploadIconModal(false);
      setSelectedImage(null);
      refetch();
      setLoading(false);
    } else {
      if (!localOnBoarding?.buildVersion) {
        Toast("error", "Please create build version to continue");
        return;
      }

      if (!localOnBoarding["drawer"] || !localOnBoarding["navBar"]) {
        if (!localOnBoarding["drawer"] && !localOnBoarding["navBar"]) {
          setMobileMenuItems({
            drawer: [],
            navBar: [],
          });
        } else if (!localOnBoarding["drawer"]) {
          setMobileMenuItems({
            drawer: [],
            navBar: mobileMenuItems["navBar"],
          });
        } else {
          setMobileMenuItems({
            drawer: mobileMenuItems["drawer"],
            navBar: [],
          });
        }
      } else {
        setMobileMenuItems({
          drawer: mobileMenuItems["drawer"],
          navBar: mobileMenuItems["navBar"],
        });
      }
      const buildVersionList =
        localOnBoarding?.buildVersionList &&
        Array.isArray(localOnBoarding?.buildVersionList)
          ? localOnBoarding?.buildVersionList
          : [];

      if (!buildVersionList.includes(localOnBoarding?.buildVersion)) {
        buildVersionList.unshift(localOnBoarding?.buildVersion);
      }

      setMobileOnBoarding({
        ...localOnBoarding,
        onboardingScreen: Array.from(data),
        buildVersionList,
      });
      // close();
    }
  };

  const handleUploads = async (file: any, filename?: string) => {
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("bucketFolderame", "torus");
      data.append("folderPath", `9.1/${tenant}/resources/splashImage`);

      if (file) {
        const res = await AxiosService.post(`${tenant}/upload`, data, {
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            "Content-Type": "multipart/form-data",
            filename: file.name ? file.name.replace(/\.[^/.]+$/, "") : filename,
          },
        });

        if (res.status === 201) {
          const responseData = res.data.imageUrl;
          return true;
        } else {
          return false;
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleOnboardingValues = (key: "url" | "key" | "", value: string) => {
    switch (key) {
      case "url":
        if (value == localOnBoarding?.splashImage) {
          setLocalOnBoarding((prev) => ({ ...prev, splashImage: undefined }));
        } else {
          setLocalOnBoarding((prev) => ({ ...prev, splashImage: value }));
        }
        break;
      case "key":
        setLocalOnBoarding((prev) => ({ ...prev, onboardingScreen: value }));
        break;
      default:
        break;
    }
  };

  const handleNavSelection = (key: "drawer" | "navBar") => {
    const copyOfLocalOnBoarding = structuredClone(localOnBoarding);
    if (
      copyOfLocalOnBoarding[key] ||
      typeof copyOfLocalOnBoarding[key] === "boolean"
    ) {
      copyOfLocalOnBoarding[key] = !copyOfLocalOnBoarding[key];
    } else {
      copyOfLocalOnBoarding[key] = true;
    }
    setLocalOnBoarding(copyOfLocalOnBoarding);
  };

  const handleDragKey = (
    e: React.DragEvent<HTMLDivElement>,
    content: string,
  ) => {
    e.dataTransfer.setData("key", JSON.stringify({ uf: content }));
  };

  const handlePermissionSelection = (key: string) => {
    const copyOfLocalOnBoarding = structuredClone(localOnBoarding);
    if (
      copyOfLocalOnBoarding?.permissions[key] ||
      typeof copyOfLocalOnBoarding?.permissions[key] === "boolean"
    ) {
      copyOfLocalOnBoarding.permissions[key] =
        !copyOfLocalOnBoarding.permissions[key];
    } else {
      copyOfLocalOnBoarding.permissions[key] = false;
    }
    setLocalOnBoarding((prev) => ({ ...prev, ...copyOfLocalOnBoarding }));
  };

  const handleSecuritySelection = (key: string) => {
    let copyOfLocalOnBoarding = structuredClone(localOnBoarding);
    if (
      copyOfLocalOnBoarding?.security &&
      (copyOfLocalOnBoarding?.security[key] ||
        typeof copyOfLocalOnBoarding?.security[key] === "boolean")
    ) {
      copyOfLocalOnBoarding.security[key] =
        !copyOfLocalOnBoarding.security[key];
    } else {
      copyOfLocalOnBoarding = {
        ...copyOfLocalOnBoarding,
        security: {
          ...copyOfLocalOnBoarding?.security,
          [key]: true,
        },
      };
    }
    setLocalOnBoarding((prev) => ({ ...prev, ...copyOfLocalOnBoarding }));
  };

  const handleTypeOrAppearanceSelection = (key: string, value: string) => {
    const copyOfLocalOnBoarding = structuredClone(localOnBoarding);
    const { SignInandSignUp = {} } = copyOfLocalOnBoarding;
    SignInandSignUp[key] = value;
    setLocalOnBoarding((prev) => ({ ...prev, SignInandSignUp }));
  };
  // <hr className="w-full" style={{ borderColor: "var(--torus-text-opacity-15)", opacity: 0.8 }} />

  return (
    <div className="flex flex-col gap-[0.62vh] w-full h-full max-h-[81vh] border rounded-md mt-[1vh]" style={{ borderColor: "var(--torus-text-opacity-15)", opacity: 0.8 }} >
      <div className="flex justify-between items-center px-[0.87vw] py-[1.24vh]">
        <h1
          style={{ fontSize: `${fontSize * 0.93}vw` }}
          className="flex gap-[0.3vw] items-center font-semibold leading-[2.22vh] text-torus-text"
        >
          <ScreenPropertiesIcon size="1.2vw" fill={"var(--torus-text)"} /> Screen
          Properties
        </h1>
        {/* <Button onPress={close} className="outline-none">
          <Multiply width=".9vw" height=".9vw" fill={"var(--torus-text)"} />
        </Button> */}
      </div>

      <hr className="w-full border border-torus-text-opacity-15" />

      <div className="flex w-[60vw]">
        <div className="flex flex-col gap-[1.87vh] w-[10vw] px-[0.58vw] py-[1.24vh]">
          {tabs.map((item, index) => (
            <Button
              key={index}
              onPress={() => handleTabChange(item.code)}
              style={{
                fontSize: `${fontSize * 0.8}vw`,
                color: selectedTab === item.code ? "var(--torus-accent-color)" : "var(--torus-text)",
              }}
              className="outline-none text-nowrap flex gap-[0.5vw] items-center leading-[1.66vh]"
            >
              {item.svg} {item.title}
            </Button>
          ))}
        </div>

        <hr className="h-[69vh] border border-torus-border-line" />

        <RenderMobileScreenProperties
          selectedTab={selectedTab as any}
          data={data}
          handleDragKey={handleDragKey}
          handleDragOver={handleDragOver}
          handleDrop={handleDrop}
          handleFileSelect={handleFileSelect}
          handleNavSelection={handleNavSelection}
          handleOnboardingValues={handleOnboardingValues}
          handlePermissionSelection={handlePermissionSelection}
          handleSecuritySelection={handleSecuritySelection}
          handleTypeOrAppearanceSelection={handleTypeOrAppearanceSelection}
          localOnBoarding={localOnBoarding}
          mobileOnboardingKeys={mobileOnboardingKeys}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedImage={selectedImage}
          setData={setData}
          setLocalOnBoarding={setLocalOnBoarding}
          setUploadIconModal={setUploadIconModal}
          uploadIconModal={uploadIconModal}
          iconList={iconList}
          isFetching={isFetching}
          mobileOnBoarding={mobileOnBoarding}
        />
      </div>

      <hr className="w-full border border-torus-text-opacity-15 mt-0.1" style={{ opacity: 0.5 }}/>

      <div className="flex justify-end items-center gap-[0.58vw] mr-[0.58vw]">
        {!uploadIconModal && (
          <Button
            style={{ fontSize: `${fontSize * 0.83}vw` }}
            // onPress={close}
            className="outline-none leading-[1.87vh] px-[1vw] py-[0.6vh] rounded-md bg-torus-bg-card"
          >
            Cancel
          </Button>
        )}
        <Button
          style={{
            backgroundColor: "var(--torus-accent-color)",
            fontSize: `${fontSize * 0.83}vw`,
            color: `${getTextColorForBackground("var(--torus-accent-color)")}`,
          }}
          onPress={handleSaveButtonClick}
          className="outline-none leading-[1.87vh] px-[1.17vw] py-[0.6vh] rounded-md mt-0.5"
          isDisabled={
            !uploadIconModal &&
            !Object.keys(localOnBoarding).length &&
            data.size === 0
          }
        >
          {uploadIconModal ? (
            loading ? (
              <Loader accentColor={getTextColorForBackground("var(--torus-accent-color)")} />
            ) : (
              "Confirm Upload"
            )
          ) : (
            "Save"
          )}
        </Button>
      </div>
    </div>
  );
};

export default SplashScreenModal;
