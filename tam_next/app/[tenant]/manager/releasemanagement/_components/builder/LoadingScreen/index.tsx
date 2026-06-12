import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Button, FileTrigger, Input, Label } from "react-aria-components";
import Image from "next/image";
import NavBarStyle from "./NavBarStyle";
import { TreeNode } from "@/lib/utils/menuItemTree";
import { useAppearanceStore } from "@/lib/store/appearance";
import { useBuilder } from "..";
import { useImageIconsQuery } from "@/lib/query/builder.query";
import {
  CloudIcon,
  FileGallery,
  LandingScreenIcon,
  LeftAligned,
  LoadingTypeIcon,
  NavStyleIcon,
  RightAligned,
  ScreenPropertiesIcon,
  SplashImageIcon,
  StandardLogin,
  TickSign,
  UploadIcon,
} from "../BuilderSVGApplication";
import { AxiosService } from "@/lib/utils/axiosService";
import { getCookie } from "@/lib/utils/cookiemgmt";
import { Toast } from "@/components/Toast";
import {
  CameraIcon,
  SearchIcon,
} from "@/app/[tenant]/constants/SVGApplications";
import {
  acceptedImageFileTypes,
  capitalize,
  getCdnImage,
  getTextColorForBackground,
} from "@/lib/utils/utility";
import Loader from "@/components/torusLoader/LoaderComponent";
import { ImageOrFallback } from "@/components/imageFallBack";
import { useTenant } from "@/app/[tenant]/TenantProvider";
import { useManager } from "@/app/[tenant]/manager/managerContext";

type NavItems = {
  name: string;
  gridColumn?: string;
  gridRow?: string;
};

type NavBarStyleContextType = {
  activeItems: NavItems[];
  setActiveItems: (
    items: NavItems[] | ((prev: NavItems[]) => NavItems[]),
  ) => void;
  deletedItems: NavItems[];
  setDeletedItems: (
    items: NavItems[] | ((prev: NavItems[]) => NavItems[]),
  ) => void;
};

const NavbarStyleContext = createContext<NavBarStyleContextType | null>(null);

const LoadingScreenModal = ({
  artifactWithVersions,
  menuItemData,
}: {
  artifactWithVersions: any;
  menuItemData: TreeNode[];
}) => {
  const { editDeploy: bldcData } = useManager();
  const { webOnBoarding, setWebOnBoarding, appearanceDataObj } = useBuilder();
  const { fontSize } = useAppearanceStore();
  const [uploadIconModal, setUploadIconModal] = useState<boolean>(false);
  const [selectedTab, setSelectedTab] = useState("splash");
  // const [selectedTab_1, setSelectedTab_1] = useState("Settings");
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
  const [dragOver, setDragOver] = useState(false);
  const [mobileOnboardingKeys, setMobileOnboardingKeys] = useState<
    { key: string; label: string }[]
  >([]);
  const [localOnBoardingWeb, setLocalOnBoardingWeb] =
    useState<Record<string, string | any>>(webOnBoarding);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isImgRenderingForAppLogo, setIsImgRenderingForAppLogo] =
    useState(false);
  const [isImgRenderingForAppIcon, setIsImgRenderingForAppIcon] =
    useState(false);
  const [selectedFilesForAppLogo, setSelectedFilesForAppLogo] =
    useState<File | null>(null);
  const [selectedFilesForAppIcon, setSelectedFilesForAppIcon] =
    useState<File | null>(null);

  const overAllItems = [
    { name: "logo", gridColumn: "1/2" },
    { name: "app logo", gridColumn: "2/4" },
    { name: "menu items", gridColumn: "4/9", gridRow: "1/6" },
    { name: "opr matrix", gridColumn: "9/12", gridRow: "6/9" },
    { name: "profile", gridColumn: "12/13", gridRow: "12/13" },
  ];

  // Navbar style - integrated with localOnBoardingWeb
  const activeItems = useMemo(() => {
    let currentActiveItems = localOnBoardingWeb?.navBarStyle?.activeItems ?? [];
    if (appearanceDataObj?.navigationStyles == "horizontal") {
      currentActiveItems = currentActiveItems.filter(
        (item: any) => item?.gridColumn,
      );
    } else if (appearanceDataObj?.navigationStyles == "vertical") {
      currentActiveItems = currentActiveItems.filter(
        (item: any) => item?.gridRow,
      );
    }
    return currentActiveItems;
  }, [localOnBoardingWeb, appearanceDataObj]);

  const deletedItems = useMemo(() => {
    return overAllItems.filter((item) => {
      return !activeItems.some(
        (activeItem: any) => activeItem.name === item.name,
      );
    });
  }, [activeItems]);

  const setActiveItems = (
    items: NavItems[] | ((prev: NavItems[]) => NavItems[]),
  ) => {
    setLocalOnBoardingWeb((prev) => {
      const currentActive = prev?.navBarStyle?.activeItems ?? [];
      const newItems =
        typeof items === "function" ? items(currentActive) : items;

      return {
        ...prev,
        navBarStyle: {
          ...prev.navBarStyle,
          activeItems: newItems,
          deletedItems: prev.navBarStyle?.deletedItems ?? overAllItems,
        },
      };
    });
  };

  const setDeletedItems = (
    items: NavItems[] | ((prev: NavItems[]) => NavItems[]),
  ) => {
    setLocalOnBoardingWeb((prev) => {
      const currentDeleted = prev?.navBarStyle?.deletedItems ?? overAllItems;
      const newItems =
        typeof items === "function" ? items(currentDeleted) : items;

      return {
        ...prev,
        navBarStyle: {
          ...prev.navBarStyle,
          activeItems: prev.navBarStyle?.activeItems ?? [],
          deletedItems: newItems,
        },
      };
    });
  };
  // End Navbar style

  // Initialize navBarStyle in localOnBoardingWeb if it doesn't exist
  useEffect(() => {
    if (!localOnBoardingWeb?.navBarStyle) {
      setLocalOnBoardingWeb((prev) => ({
        ...prev,
        navBarStyle: {
          activeItems: webOnBoarding?.navBarStyle?.activeItems ?? [],
          deletedItems:
            webOnBoarding?.navBarStyle?.deletedItems ?? overAllItems,
        },
      }));
    }
  }, []);

  const handlegetModelkeys = async (id: string, ufKeyArray: string[]) => {
    if (Array.isArray(ufKeyArray)) {
      const result = new Map();
      ufKeyArray
        .filter((item: string) => item.includes(`:${id}:`))
        .forEach((item: string) => {
          const keyData = {
            key: item,
            label: `${item.split(":")[11]} ${item.split(":")[13]}`,
          };
          result.set(keyData.key, keyData);
        });
      if (id == "UF-UFW") {
        result.set("Logs Screen", { key: "Logs Screen", label: "Logs Screen" });
        result.set("User Screen", { key: "User Screen", label: "User Screen" });
      }
      setMobileOnboardingKeys(Array.from(result.values()));
    } else {
      setMobileOnboardingKeys([]);
    }
  };

  useEffect(() => {
    if (
      appearanceDataObj?.fontSize &&
      appearanceDataObj?.direction &&
      appearanceDataObj?.brandColor &&
      appearanceDataObj?.selectionColor &&
      appearanceDataObj?.hoverColor &&
      appearanceDataObj?.borderRadius
    ) {
      // getFontSizeClass(appearanceDataObj?.fontSize);
      // setBranding({
      //   borderRadius: appearanceDataObj?.borderRadius,
      //   brandColor: appearanceDataObj?.brandColor,
      //   fontSize: appearanceDataObj?.fontSize,
      //   hoverColor: appearanceDataObj?.hoverColor,
      //   selectionColor: appearanceDataObj?.selectionColor,
      // });
      // setDirection(appearanceDataObj?.direction);
      if (typeof appearanceDataObj?.direction === "string") {
        const el = document.getElementById("genapp_login_preview");
        if (el) {
          el.setAttribute("dir", appearanceDataObj.direction.toLowerCase());
        }
      }
    }

    // if (
    //   appearanceDataObj?.theme &&
    //   ["light", "dark", "light-hc", "dark-hc"].includes(
    //     appearanceDataObj?.theme,
    //   )
    // ) {
    //   setTheme(appearanceDataObj?.theme);
    // } else {
    //   setTheme("light");
    // }

    return () => {
      document.documentElement.style.removeProperty("--brand-color");
      document.documentElement.style.removeProperty("--hover-color");
      document.documentElement.dir = "ltr";
    };
  }, [appearanceDataObj]);

  useEffect(() => {
    if (artifactWithVersions) {
      handlegetModelkeys("UF-UFM", artifactWithVersions);
    }
  }, [artifactWithVersions]);

  const tabs = useMemo(() => {
    const tabData = [
      {
        title: "Loading image",
        code: "splash",
        svg: (
          <SplashImageIcon
            size="0.99vw"
            fill={
              selectedTab === "splash"
                ? "var(--torus-accent-color)"
                : "var(--torus-text)"
            }
          />
        ),
      },
      {
        title: "Login Type",
        code: "boarding",
        svg: (
          <LoadingTypeIcon
            height="1vw"
            width="1vw"
            fill={
              selectedTab === "boarding"
                ? "var(--torus-accent-color)"
                : "var(--torus-text)"
            }
          />
        ),
      },
      {
        title: "NavBar Style",
        code: "navStyle",
        svg: (
          <NavStyleIcon
            height="1vw"
            width="1vw"
            fill={
              selectedTab === "navStyle"
                ? "var(--torus-accent-color)"
                : "var(--torus-text)"
            }
          />
        ),
      },
    ];
    return [
      ...tabData,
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
    ];
  }, [selectedTab]);

  const loginTypes = useMemo(() => {
    return [
      {
        id: "standard",
        Icon: StandardLogin,
        label: "Standard",
      },
      {
        id: "leftAligned",
        Icon: LeftAligned,
        label: "Left",
      },
      {
        id: "rightAligned",
        Icon: RightAligned,
        label: "Right",
      },
    ];
  }, []);

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setDragOver(false);
    setSelectedImage(null);
    if (event.dataTransfer.files.length > 0) {
      setSelectedImage(Array.from(event.dataTransfer.files));
    }
  };

  const handleFileSelectForApp = (file: any, type: string) => {
    if (file.length > 0 && type == "appLogo") {
      setSelectedFilesForAppLogo(file[0]);
      setIsImgRenderingForAppLogo(false);
    } else if (file.length > 0 && type == "logo") {
      setSelectedFilesForAppIcon(file[0]);
      setIsImgRenderingForAppIcon(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedImage(Array.from(e.target.files));
    }
  };

  const extractUFKeys = (data: TreeNode[]): string[] => {
    const ufKeys: string[] = [];

    const traverse = (items: TreeNode[]) => {
      for (const item of items) {
        if (!item.static && item.keys?.uf) {
          ufKeys.push(item.keys.uf);
        }
        if (item.items) {
          traverse(item.items);
        }
      }
    };

    traverse(data);
    return ufKeys;
  };

  const getLandingScreenUFKeys = () => {
    if (menuItemData) {
      const ufKeys = extractUFKeys(menuItemData);
      handlegetModelkeys("UF-UFW", ufKeys);
    }
  };

  const handleTabChange = (code: string) => {
    setSelectedTab(code);
    setUploadIconModal(false);
    setSearchTerm("");
    getLandingScreenUFKeys();
  };

  const handleSaveButtonClick = async () => {
    let imageUrlAppLogo = "";
    let imageUrlLogo = "";

    if (
      activeItems.length > 0 &&
      !["menu items", "profile"].every((name) =>
        activeItems?.some((i: any) => i.name === name),
      )
    ) {
      Toast(
        "warning",
        "Menu item and profile section are mandatory , either fill it or remove every section to have default navbar style",
      );
      return;
    }

    if (selectedFilesForAppIcon) {
      const data = new FormData();
      data.append("file", selectedFilesForAppIcon);
      data.append("bucketFoldername", "torus");
      data.append("folderPath", `9.1/${tenant}/resources/images`);
      data.append("filename", selectedFilesForAppIcon.name.replace(/\.[^/.]+$/, ""));

      if (selectedFilesForAppIcon) {
        const res = await AxiosService.post(`${tenant}/users/upload`, data, {
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            "Content-Type": "multipart/form-data",
            // filename: selectedFilesForAppIcon.name
            //   ? selectedFilesForAppIcon.name.replace(/\.[^/.]+$/, "")
            //   : "logo",
          },
        });

        if (res.status === 201) {
          imageUrlLogo = res.data.imageUrl;
          setIsImgRenderingForAppIcon(true);
          setSelectedFilesForAppIcon(null);
        } else {
          Toast("error", "File is not valid");
        }
      }
    }

    if (selectedFilesForAppLogo) {
      const data = new FormData();
      data.append("file", selectedFilesForAppLogo);
      data.append("bucketFoldername", "torus");
      data.append("folderPath", `9.1/${tenant}/resources/images`);
      data.append("filename", selectedFilesForAppLogo.name.replace(/\.[^/.]+$/, ""));

      if (selectedFilesForAppLogo) {
        const res = await AxiosService.post(`${tenant}/users/upload`, data, {
          headers: {
            Authorization: `Bearer ${getCookie("tp_tk")}`,
            "Content-Type": "multipart/form-data",
            // filename: selectedFilesForAppLogo.name
            //   ? selectedFilesForAppLogo.name.replace(/\.[^/.]+$/, "")
            //   : "logo",
          },
        });

        if (res.status === 201) {
          imageUrlAppLogo = res.data.imageUrl;
          setIsImgRenderingForAppLogo(true);
          setSelectedFilesForAppLogo(null);
        } else {
          Toast("error", "File is not valid");
        }
      }
    }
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
        setLoading(false);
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
    } else if (selectedFile) {
      let imageUrl = "";
      const data = new FormData();
      data.append("file", selectedFile);
      data.append("bucketFoldername", "torus");
      data.append("folderPath", `9.1/${tenant}/resources/images`);

      if (webOnBoarding.image) {
        const deletionResponse = await AxiosService.delete(
          `${tenant}/delete-asset`,
          {
            headers: {
              Authorization: `Bearer ${getCookie("tp_tk")}`,
              url: webOnBoarding.image,
            },
            validateStatus: (status: number) => status < 502,
          },
        );
        if (deletionResponse.status == 200) {
          setWebOnBoarding({ ...localOnBoardingWeb, image: "" });
        }
      }

      if (selectedFile) {
        const res = await AxiosService.post(`${tenant}/users/upload`, data, {
          headers: {
            Authorization: `Bearer ${getCookie("tp_tk")}`,
            "Content-Type": "multipart/form-data",
          },
        });

        if (res.status === 201) {
          imageUrl = res.data.imageUrl;
          setSelectedFile(null);
          setLocalOnBoardingWeb((prev) => ({ ...prev, image: imageUrl }));
          setWebOnBoarding({ ...localOnBoardingWeb, image: imageUrl });
          // close();
        } else {
          Toast("error", "File is not valid");
        }
      }
    } else {
      setWebOnBoarding(localOnBoardingWeb);
      // close();
    }
  };

  // const handleUploads = async (file: any, filename?: string) => {
  //   try {
  //     const data = new FormData();
  //     data.append("file", file);
  //     data.append("bucketFoldername", "torus");
  //     data.append("folderPath", `9.1/${tenant}/resources/splashImage`);

  //     if (file) {
  //       const res = await AxiosService.post(`${tenant}/users/upload`, data, {
  //         headers: {
  //           Authorization: `Bearer ${getCookie("tp_tk")}`,
  //           "Content-Type": "multipart/form-data",
  //           // filename: file.name ? file.name.replace(/\.[^/.]+$/, "") : filename,
  //         },
  //       });

  //       if (res.status === 201) {
  //         const responseData = res.data.imageUrl;
  //         return true;
  //       } else {
  //         return false;
  //       }
  //     }
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };
  const handleUploads = async (file: any) => {
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("bucketFoldername", "torus");
      data.append("folderPath", `9.1/${tenant}/resources/splashImage`);
      data.append("filename", file.name.replace(/\.[^/.]+$/, ""));

      if (file) {
        const res = await AxiosService.post(`${tenant}/users/upload`, data, {
          headers: {
            Authorization: `Bearer ${getCookie("tp_tk")}`,
            "Content-Type": "multipart/form-data",
            // filename: file.name ? file.name.replace(/\.[^/.]+$/, "") : filename,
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
      console.log(error);
    }
  };

  const handleOnboardingValues = (
    key: "url" | "key" | "uflanding",
    value: string,
  ) => {
    switch (key) {
      case "url":
        if (value == localOnBoardingWeb.loadingImage) {
          setLocalOnBoardingWeb((prev) => ({
            ...prev,
            loadingImage: undefined,
          }));
        } else {
          setLocalOnBoardingWeb((prev) => ({ ...prev, loadingImage: value }));
        }
        break;
      case "key":
        setLocalOnBoardingWeb((prev) => ({ ...prev, loginType: value }));
        break;
      case "uflanding":
        setLocalOnBoardingWeb((prev) => ({ ...prev, landingScreen: value }));
      default:
        break;
    }
  };

  const handleDragKey = (
    e: React.DragEvent<HTMLDivElement>,
    content: string,
  ) => {
    e.dataTransfer.setData("key", JSON.stringify({ uf: content }));
  };

  const handleImageSelect = (file: FileList, type: string) => {
    if (file.length > 0 && type == "image") {
      setSelectedFile(file[0]);
    }
  };

  return (
    <div className="flex flex-col gap-[0.5vh] w-full max-h-[85vh] border rounded-md border-torus-border mt-[1vh]">
      <div className="flex justify-between items-center px-[0.87vw] py-[1.24vh]">
        <h1
          style={{ fontSize: `${fontSize * 0.93}vw` }}
          className="flex gap-[0.3vw] items-center font-semibold leading-[2.22vh] text-torus-text"
        >
          <ScreenPropertiesIcon size="1.2vw" fill="var(--torus-text)" /> Screen
          Properties
        </h1>
        {/* {selectedTab === "boarding" && (
          <Tabs
            className={"w-[15vw] mr-[9.5vw]"}
            selectedKey={selectedTab_1}
            onSelectionChange={(key) => {
              setSelectedTab_1(key as typeof selectedTab_1);
            }}
          >
            <TabList className="flex w-full p-[0.1vw] gap-[0.58vw] items-center border text-nowrap rounded-md text-torus-text bg-torus-bg-card border-torus-border">
              {["Settings", "Preview"].map((tab) => (
                <Tab
                  id={tab}
                  className={cn(
                    "text-center p-[0.45vw] w-1/2 outline-none rounded-md font-semibold cursor-pointer",
                    {
                      "bg-torus-bg border-torus-border": tab === selectedTab_1,
                    },
                  )}
                  style={{
                    fontSize: `${fontSize * 0.72}vw`,
                  }}
                  key={tab}
                >
                  {capitalize(tab)}
                </Tab>
              ))}
            </TabList>
          </Tabs>
        )} */}
        {/* <Button onPress={close} className="outline-none">
          <Multiply width="1vw" height="1vw" fill={"var(--torus-text)"} />
        </Button> */}
      </div>

      <hr className="w-full border border-torus-text-opacity-15 mt-0.1" style={{ opacity: 0.5 }} />

      {/* {selectedTab_1 === "Settings" ? ( */}
      <div className="flex w-full">
        <div className="flex flex-col gap-[1.87vh] px-[0.58vw] py-[1.24vh] w-60">
          {tabs.map((item, index) => (
            <Button
              key={index}
              onPress={() => handleTabChange(item.code)}
              style={{
                fontSize: `${fontSize * 0.8}vw`,
                color:
                  selectedTab === item.code
                    ? "var(--torus-accent-color)"
                    : "var(--torus-text)",
              }}
              className="outline-none text-nowrap flex gap-[0.5vw] items-center leading-[1.66vh]"
            >
              {item.svg} {item.title}
            </Button>
          ))}
        </div>

        <hr className="w-px h-[69vh] border border-torus-text-opacity-15" style={{ opacity: 0.5 }} />

        {selectedTab === "splash" ? (
          <div
            className={`${uploadIconModal ? "px-[0.83vw] py-[0.62vh]" : ""}`}
          >
            {uploadIconModal ? (
              <div
                onDragOver={(e) => handleDragOver(e)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e)}
                className={`flex flex-col py-[1.20vh] h-[65vh] w-[48vw] border-2 border-dashed border-torus-text-opacity-15 rounded-lg cursor-pointer overflow-y-auto scrollbar-hide`}
              >
                <div
                  className={`gap-[1.87vh] ${!selectedImage ? "flex flex-col justify-center items-center h-full" : "grid grid-cols-4 pl-[0.83vw] py-[0.62vh]"}`}
                >
                  {selectedImage ? (
                    selectedImage.map((image, index) => (
                      <div className="w-[9vw] h-[8vw]" key={`image-${index}`}>
                        <Image
                          src={URL.createObjectURL(image)}
                          alt="Preview"
                          className="w-full h-full rounded-lg object-cover"
                          width={100}
                          height={100}
                          onClick={() =>
                            document.getElementById("file-upload")?.click()
                          }
                        />
                      </div>
                    ))
                  ) : (
                    <div
                      style={{ fontSize: `${fontSize * 0.8}vw` }}
                      onClick={() =>
                        document.getElementById("file-upload")?.click()
                      }
                      className={`flex flex-col h-full w-full gap-[0.62vh] items-center justify-center text-torus-text`}
                    >
                      <CloudIcon fill={"var(--torus-text)"} />
                      <p className="leading-[1.66vh]">
                        Drag an image here or{" "}
                        <span className="text-[#0737C9] leading-[1.66vh] border-b border-b-[#0737C9]">
                          upload a file
                        </span>
                      </p>
                      <p className="leading-[1.66vh] text-torus-text-opacity-50">
                        JPEG, PNG, and SVG formats are supported
                      </p>
                    </div>
                  )}
                </div>
                <input
                  accept="image/*"
                  id="file-upload"
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFileSelect(e)}
                />
              </div>
            ) : (
              <>
                <div className="flex gap-[0.58vw] items-center px-[0.87vw] py-[1.24vh] w-[70vw]">
                  <div
                    style={{ fontSize: `${fontSize * 0.72}vw` }}
                    className="flex gap-[.5vw] w-[65vw] items-center rounded-md border px-[1vw] py-[1vh] bg-torus-bg-card border-torus-text-opacity-15"
                  >
                    <span>
                      <SearchIcon
                        fill={"var(--torus-text)"}
                        height="0.83vw"
                        width="0.83vw"
                      />
                    </span>
                    <Input
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search"
                      onFocus={(e) =>
                        (e.target.style.borderColor =
                          "var(--torus-accent-color)")
                      }
                      onBlur={(e) =>
                        (e.target.style.borderColor =
                          "var(--torus-text-opacity-15")
                      }
                      className={`w-full focus:outline-none bg-torus-bg-card text-torus-text`}
                    />
                  </div>

                  <Button
                    onPress={() => setUploadIconModal(true)}
                    style={{ backgroundColor: "var(--torus-accent-color)" }}
                    // className={`outline-none px-[0.29vw] py-[0.6vh] rounded-md mr-[8px]`}
                    // className={`outline-none px-[.6vw] py-[1vh] rounded-md`}
                    className={`outline-none px-[.6vw] py-[1vh] rounded-md`}
                  >
                    <UploadIcon
                      fill={getTextColorForBackground(
                        "var(--torus-accent-color)",
                      )}
                       width={`${fontSize * 1.1}vw`}
                       height={`${fontSize * 1.1}vw`}
                    />
                  </Button>
                </div>
                <div className="grid grid-cols-4 h-[57vh] w-[65vw] pl-[0.87vw] py-[0.62vh] overflow-y-auto scrollbar-hide">
                  {iconList && iconList.length === 0 ? (
                    <h3
                      style={{ fontSize: `${fontSize * 0.83}vw` }}
                      className="leading-[1.24vh] font-semibold w-[65vw] h-full justify-center items-center flex text-torus-text"
                    >
                      Images Not Found
                    </h3>
                  ) : isFetching ? (
                    <div className="flex justify-center w-[65vw] h-full items-center">
                      <Loader accentColor={"var(--torus-accent-color)"} />
                    </div>
                  ) : (
                    iconList &&
                    iconList
                      .filter((url: string) =>
                        url
                          .substring(url.lastIndexOf("/"))
                          .toLowerCase()
                          .includes(searchTerm.toLowerCase()),
                      )
                      .map((url: string, index: number) => (
                        <Button
                          key={`${url}-${index}`}
                          className={`w-[10vw] h-[8.5vw] p-[0.5vw] outline-none relative flex justify-center items-center`}
                          onPress={() => handleOnboardingValues("url", url)}
                        >
                          <div className="relative w-full h-full">
                            <Image
                              className={`w-full h-full rounded-lg object-cover border-[0.2vw]`}
                              width={100}
                              height={100}
                              src={getCdnImage(url)}
                              alt={`icon-${index}`}
                              style={{
                                borderColor:
                                  localOnBoardingWeb?.loadingImage === url
                                    ? "var(--torus-accent-color)"
                                    : "transparent",
                              }}
                            />
                            {localOnBoardingWeb?.loadingImage === url && (
                              <input
                                type="checkbox"
                                readOnly
                                checked={true}
                                className="absolute bottom-[5%] right-[5%] w-[1vw] h-[1vw] outline-none cursor-pointer transition-all fade-in duration-700 rounded-lg bg-torus-bg"
                                style={{
                                  color: "var(--torus-accent-color)",
                                  borderColor: "var(--torus-accent-color)",
                                  accentColor: "var(--torus-accent-color)",
                                }}
                              />
                            )}
                          </div>
                        </Button>
                      ))
                  )}
                </div>
              </>
            )}
          </div>
        ) : selectedTab == "landing" ? (
          <div className="flex flex-col gap-[1vh] px-[0.5vw] py-[1vh]">
            <div
              style={{ fontSize: `${fontSize * 0.72}vw` }}
              className="flex gap-[.5vw] w-[70vw] items-center rounded-md border px-[1vw] py-[1vh] bg-torus-bg-card border-torus-text-opacity-15"
            >
              <span>
                <SearchIcon
                  fill={"var(--torus-text)"}
                  height="0.83vw"
                  width="0.83vw"
                />
              </span>
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search"
                onFocus={(e) =>
                  (e.target.style.borderColor = "var(--torus-accent-color)")
                }
                onBlur={(e) =>
                  (e.target.style.borderColor = "var(--torus-text-opacity-15")
                }
                className={`w-full focus:outline-none bg-torus-bg-card text-torus-text`}
              />
            </div>
            <div className="flex w-full gap-[0.29vw]">
              <div
                className={`flex flex-col gap-[0.62vh] h-[57vh] overflow-y-auto scrollbar-hide w-full`}
              >
                {mobileOnboardingKeys
                  .filter((key) =>
                    key.label.toLowerCase().includes(searchTerm.toLowerCase()),
                  )
                  .map((key, index) => (
                    <div
                      key={index}
                      onClick={() =>
                        handleOnboardingValues(
                          selectedTab == "landing" ? "uflanding" : "key",
                          key.key,
                        )
                      }
                      draggable
                      onDragStart={(e) => handleDragKey(e, key.key)}
                      style={{
                        backgroundColor:
                          localOnBoardingWeb?.landingScreen == key.key
                            ? "var(--torus-bg-card)"
                            : "",
                      }}
                      className="flex items-center justify-between py-[0.62vw] px-[0.58vw] rounded-md"
                    >
                      <span
                        key={index}
                        style={{ fontSize: `${fontSize * 0.83}vw` }}
                        className={
                          "flex gap-[0.58vw] items-center cursor-pointer leading-[1.87vh] font-medium text-torus-text"
                        }
                      >
                        {key.label}
                      </span>
                      <span>
                        {localOnBoardingWeb?.landingScreen == key.key && (
                          <TickSign
                            height="1vw"
                            width="1vw"
                            stroke={"var(--torus-accent-color)"}
                            fill={"var(--torus-bg)"}
                          />
                        )}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        ) : selectedTab == "boarding" ? (
          <div className="flex flex-col gap-[2vh]">
            <div className="flex w-[42vw] justify-between px-[0.5vw] py-[1vh]">
              <div className="flex flex-col gap-[.5vh]">
                <h1
                  style={{ fontSize: `${fontSize * 0.8}vw` }}
                  className="text-nowrap leading-[2.22vh] font-medium text-torus-text"
                >
                  Login Type
                </h1>
                <p
                  style={{ fontSize: `${fontSize * 0.72}vw` }}
                  className="text-torus-text-opacity-50"
                >
                  Select the layout for the login screen
                </p>
              </div>
              <div className=" ml-[0.5vw] flex flex-wrap gap-[0.5vw] py-[1.24vh]">
                {loginTypes.map(({ id, Icon, label }) => (
                  <div key={id}>
                    <div
                      className="rounded-md cursor-pointer w-[8vw] h-[8vw] flex justify-center items-center flex-col gap-[0.8vh] text-torus-text"
                      onClick={() => handleOnboardingValues("key", id)}
                      style={{
                        fontSize: `${fontSize * 0.7}vw`,
                      }}
                    >
                      <Icon
                        accentColor={
                          localOnBoardingWeb?.loginType == id
                            ? "var(--torus-accent-color)"
                            : undefined
                        }
                        isSelected={localOnBoardingWeb?.loginType == id}
                      />
                      {capitalize(label)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex w-[27vw] justify-between px-[0.5vw] py-[1vh]">
              <div className="flex flex-col gap-[.5vh]">
                <h1
                  style={{ fontSize: `${fontSize * 0.8}vw` }}
                  className="text-nowrap leading-[2.22vh] font-medium text-torus-text"
                >
                  Image
                </h1>
                <p
                  style={{ fontSize: `${fontSize * 0.72}vw` }}
                  className="text-wrap w-[15vw] text-torus-text-opacity-50"
                >
                  Upload a custom image that may be used in the login screen
                </p>
              </div>
              <div className="flex gap-[0.58vw] items-center">
                <div className="flex flex-col items-center rounded-xl border w-[2.5vw] h-[4vh] border-torus-text-opacity-15">
                  <ImageOrFallback
                    htmlElement={
                      <FileGallery
                        fill={"var(--torus-text)"}
                        width="2.8vw"
                        height="2.8vh"
                      />
                    }
                    src={
                      selectedFile
                        ? URL.createObjectURL(selectedFile)
                        : localOnBoardingWeb?.image
                    }
                    isCDNURL={selectedFile ? false : true}
                    className="w-[2vw] h-[4vh] mt-[.4vh] object-cover rounded-lg border"
                  />
                </div>
                <FileTrigger
                  acceptedFileTypes={[
                    "image/png",
                    "image/jpeg",
                    "image/x-icon",
                  ]}
                  onSelect={(e) => {
                    e && handleImageSelect(e, "image");
                  }}
                >
                  <Button
                    style={{ fontSize: `${fontSize * 0.83}vw` }}
                    className="leading-[1.25vh] py-[1.4vh] px-[0.58vw] outline-none rounded-md bg-torus-bg-card text-torus-text"
                  >
                    Upload Image
                  </Button>
                </FileTrigger>
              </div>
            </div>

            <hr className="border w-[69.9vw] border-torus-text-opacity-15" />

            {/* App Icon */}
            <div className="flex gap-[13vw] px-[0.5vw] py-[1vh]">
              <div className="flex flex-col gap-[0.58vw]">
                <Label
                  className="leading-[1.04vh] font-semibold"
                  style={{
                    color: "var(--torus-text)",
                    fontSize: `${fontSize * 0.72}vw`,
                  }}
                >
                  App Icon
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
              {/* <div className="flex gap-[0.58vw] border-2 rounded-full border-torus-border">
                <FileTrigger
                  acceptedFileTypes={acceptedImageFileTypes}
                  onSelect={(e) => e && handleFileSelectForApp(e, "logo")}
                >
                  <Button
                    className={
                      "outline-none flex cursor-pointer items-center justify-center rounded-full w-[6.1vw] h-[6.1vw]"
                    }
                  >
                    <ImageOrFallback
                      htmlElement={
                        <span
                          className="flex cursor-pointer items-center justify-center w-[6.1vw] h-[6.1vw] rounded-full"
                          style={{
                            backgroundColor: "var(--torus-bg-card)",
                          }}
                        >
                          <CameraIcon fill={"var(--torus-text)"} />
                        </span>
                      }
                      refetch={isImgRenderingForAppIcon}
                      src={
                        selectedFilesForAppIcon
                          ? URL.createObjectURL(selectedFilesForAppIcon)
                          : bldcData?.app_info?.logo
                      }
                      isCDNURL={selectedFilesForAppIcon ? false : true}
                      className="w-[6.1vw] h-[6.1vw] rounded-full object-cover"
                    />
                  </Button>
                </FileTrigger>
              </div> */}

              <div className="flex gap-[0.58vw] border-2 rounded-full border-torus-border">
                <FileTrigger
                  acceptedFileTypes={acceptedImageFileTypes}
                  onSelect={(e) => e && handleFileSelectForApp(e, "logo")}
                >
                  <Button
                    className="outline-none flex cursor-pointer items-center justify-center rounded-full w-[6.1vw] h-[6.1vw]"
                    style={{
                      width: `${fontSize * 4.70}vw`,
                      height: `${fontSize * 4.70}vw`,
                    }}
                  >
                    <ImageOrFallback
                      htmlElement={
                        <span
                          className="flex cursor-pointer items-center justify-center rounded-full"
                          style={{
                            width: `${fontSize * 2.8}vw`,
                            height: `${fontSize * 2.8}vw`,
                            backgroundColor: "var(--torus-bg-card)",
                          }}
                        >
                           <CameraIcon
                            fill={"var(--torus-text)"}
                          />
                        </span>
                      }
                      refetch={isImgRenderingForAppIcon}
                      src={
                        selectedFilesForAppIcon
                          ? URL.createObjectURL(selectedFilesForAppIcon)
                          : bldcData?.app_info?.logo
                      }
                      isCDNURL={selectedFilesForAppIcon ? false : true}
                      className="rounded-full object-cover"
                      style={{
                        width: `${fontSize * 4.70}vw`,
                        height: `${fontSize * 4.70}vw`,
                      }}
                    />
                  </Button>
                </FileTrigger>
              </div>
            </div>

            {/* App Logo */}
            <div className="flex gap-[13vw] px-[0.5vw] py-[1vh]">
              <div className="flex flex-col gap-[0.58vw]">
                <Label
                  className="leading-[1.04vh] font-semibold"
                  style={{
                    color: "var(--torus-text)",
                    fontSize: `${fontSize * 0.72}vw`,
                  }}
                >
                  App Logo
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
                  acceptedFileTypes={acceptedImageFileTypes}
                  onSelect={(e) => e && handleFileSelectForApp(e, "appLogo")}
                >
                  <Button
                    className={
                      // "outline-none flex cursor-pointer items-center justify-center rounded-full w-[6.1vw] h-[6.1vw]"
                      "outline-none flex cursor-pointer items-center justify-center rounded-full"                      
                    }
                    style={{
                      width: `${fontSize * 4.70}vw`,
                      height: `${fontSize * 4.70}vw`,
                    }}
                  >
                    <ImageOrFallback
                      htmlElement={
                        <span
                          className="flex cursor-pointer items-center justify-center rounded-full"
                          style={{
                            width: `${fontSize * 2.8}vw`,
                            height: `${fontSize * 2.8}vw`,
                            backgroundColor: "var(--torus-bg-card)",
                          }}
                        >
                          <CameraIcon fill={"var(--torus-text)"} />
                        </span>
                      }
                      refetch={isImgRenderingForAppLogo}
                      src={
                        selectedFilesForAppLogo
                          ? URL.createObjectURL(selectedFilesForAppLogo)
                          : bldcData?.app_info?.appLogo
                      }
                      isCDNURL={selectedFilesForAppLogo ? false : true}
                      className="w-[6.1vw] h-[6.1vw] rounded-full object-cover"
                      style={{
                        width: `${fontSize * 4.70}vw`,
                        height: `${fontSize * 4.70}vw`,
                      }}
                    />
                  </Button>
                </FileTrigger>
              </div>
            </div>
          </div>
        ) : selectedTab === "navStyle" ? (
          <NavbarStyleContext.Provider
            value={{
              activeItems,
              setActiveItems,
              deletedItems,
              setDeletedItems,
            }}
          >
            <NavBarStyle />
          </NavbarStyleContext.Provider>
        ) : null}
      </div>
      {/* ) : (
        <PreviewLoginForm
          loginType={localOnBoardingWeb?.loginType}
          image={localOnBoardingWeb?.image}
          selectedFile={selectedFile}
        />
      )} */}

      <hr className="w-full border border-torus-text-opacity-15 mt-0.1" style={{ opacity: 0.5 }}/>

      <div className="flex justify-end items-center gap-[0.58vw] mb-[1vh] mr-[0.58vw] mt-[0.1vh]">
        {!uploadIconModal && (
          <Button
            style={{ fontSize: `${fontSize * 0.83}vw` }}
            // onPress={close}
            className="outline-none leading-[1.87vh] px-[1.60vw] py-[.9vh] rounded-md bg-torus-bg-card mt-[.1vw]"
            // className="outline-none leading-[1.87vh] px-[1vw] py-[.6vh] rounded-md bg-torus-bg-card mt.0.5"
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
          // className="outline-none leading-[1.87vh] px-[0.8vw] py-[0.8vh] rounded-md mt-0.5"
          className="outline-none leading-[1.87vh] px-[1.60vw] py-[.9vh] rounded-md mt-[.1vw]"
          // className="outline-none leading-[1.87vh] px-[1.25vw] py-[.6vh] rounded-md mt-0.5"
          isDisabled={
            !uploadIconModal && !Object.keys(localOnBoardingWeb).length
          }
        >
          {uploadIconModal ? (
            loading ? (
              <Loader
                className="w-[2vw] h-[2vh]"
                accentColor={getTextColorForBackground(
                  "var(--torus-accent-color)",
                )}
              />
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

export default LoadingScreenModal;

export const useNavBarStyleContext = () => {
  const context = useContext(NavbarStyleContext);

  if (!context) {
    throw new Error(
      "useNavBarStyleContext has to be used within <NavbarStyleContext.Provider>",
    );
  }

  return context;
};
