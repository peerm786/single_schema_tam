import Image from "next/image";
import {
  Button,
  Dialog,
  DialogTrigger,
  Input,
  Popover,
} from "react-aria-components";
import { useMemo } from "react";
import { useAppearanceStore } from "@/lib/store/appearance";
import {
  AuthenticationIcon,
  BluetoothIcon,
  CameraIcon,
  CardCenteredLoginMobileIcon,
  CloudIcon,
  ContactsIcon,
  FingerPrintCaptureIcon,
  FingerPrintIcon,
  InfoIcon,
  KeyIcon,
  LocationIcon,
  MediaIcon,
  MicroPhoneIcon,
  NFCIcon,
  NotificationIcon,
  SMSIcon,
  StandardLoginMobileIcon,
  TickSign,
  UploadIcon,
} from "../BuilderSVGApplication";
import {
  CalenderIcon,
  DeleteIcon,
  SearchIcon,
} from "@/app/[tenant]/constants/SVGApplications";
import SwitchComponent from "@/components/switch";
import {
  cn,
  getCdnImage,
  getTextColorForBackground,
} from "@/lib/utils/utility";
import Loader from "@/components/torusLoader/LoaderComponent";
import TorusDropDown from "@/components/dropdown";
import { IoIosArrowDown } from "react-icons/io";

interface RenderMobileScreenPropertiesProps {
  selectedTab:
    | "landing"
    | "permission"
    | "security"
    | "nav"
    | "boarding"
    | "SignInandSignUp"
    | "splash"
    | "buildVersion";
  uploadIconModal: boolean;
  setUploadIconModal: (value: React.SetStateAction<boolean>) => void;
  handleDragOver: (event: React.DragEvent) => void;
  handleDrop: (event: React.DragEvent) => void;
  selectedImage: File[] | null;
  handleFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  searchTerm: string;
  setSearchTerm: (value: React.SetStateAction<string>) => void;
  localOnBoarding: Record<string, any>;
  handleOnboardingValues: (key: "url" | "key" | "", value: string) => void;
  handleTypeOrAppearanceSelection: (key: string, value: string) => void;
  mobileOnboardingKeys: {
    key: string;
    label: string;
  }[];
  handleDragKey: (e: React.DragEvent<HTMLDivElement>, content: string) => void;
  data: Set<string>;
  setData: React.Dispatch<React.SetStateAction<Set<string>>>;
  handleNavSelection: (key: "drawer" | "navBar") => void;
  handlePermissionSelection: (key: string) => void;
  handleSecuritySelection: (key: string) => void;
  setLocalOnBoarding: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  iconList: any;
  isFetching: boolean;
  mobileOnBoarding: Record<string, any>;
}

function InputBox({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const { fontSize } = useAppearanceStore();

  return (
    <div className="flex flex-col gap-[1vh]">
      <label
        style={{ fontSize: `${fontSize * 0.8}vw` }}
        className="text-[0.6vw] text-torus-text-opacity-50"
      >
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={onChange}
        className="w-[4vw] border px-[0.5vw] py-[1vh] rounded text-center outline-none bg-torus-bg-card text-torus-text border-torus-text-opacity-15 text-[0.8vw]"
      />
    </div>
  );
}

const RenderMobileScreenProperties = ({
  selectedTab,
  uploadIconModal,
  setUploadIconModal,
  handleDragOver,
  handleDrop,
  selectedImage,
  handleFileSelect,
  searchTerm,
  setSearchTerm,
  localOnBoarding,
  handleOnboardingValues,
  handleTypeOrAppearanceSelection,
  mobileOnboardingKeys,
  handleDragKey,
  data,
  setData,
  handleNavSelection,
  handlePermissionSelection,
  handleSecuritySelection,
  setLocalOnBoarding,
  iconList,
  isFetching,
  mobileOnBoarding,
}: RenderMobileScreenPropertiesProps) => {
  const { fontSize } = useAppearanceStore();

  const signInOptions = useMemo(() => {
    return [
      {
        label: "Standard Login",
        id: "standard",
        icon: <KeyIcon size="2vw" fill="var(--torus-text-opacity-50)" />,
      },
      {
        label: "Login with OTP ",
        id: "loginWithOtp",
        icon: (
          <AuthenticationIcon size="2vw" fill="var(--torus-text-opacity-50)" />
        ),
      },
      {
        label: "Login with Biometric",
        id: "loginWithBioMetric",
        icon: (
          <FingerPrintCaptureIcon
            size="2vw"
            fill="var(--torus-text-opacity-50)"
          />
        ),
      },
    ];
  }, []);

  const navigationOptions = [
    {
      title: "Drawer Menu",
      id: "drawer",
    },
    {
      title: "Navigation Bar",
      id: "navBar",
    },
  ];

  const appearanceTypes = useMemo(() => {
    return [
      {
        label: "Standard",
        id: "standard",
        icon: (
          <StandardLoginMobileIcon
            fill1="var(--torus-text-opacity-15)"
            fill2="var(--torus-bg)"
            fill3="var(--torus-text)"
            size="2.5vw"
          />
        ),
      },
      {
        label: "Card Centered",
        id: "cardCentered",
        icon: (
          <CardCenteredLoginMobileIcon
            fill1="var(--torus-text-opacity-15)"
            fill2="var(--torus-bg)"
            fill3="var(--torus-text)"
            size="2.5vw"
          />
        ),
      },
    ];
  }, []);

  const permissionOptions = [
    {
      title: "Bluetooth",
      id: "bluetooth",
      Icon: BluetoothIcon,
    },
    {
      title: "Biometrics",
      id: "biometrics",
      Icon: FingerPrintIcon,
    },
    {
      title: "Calendar",
      id: "calendar",
      Icon: CalenderIcon,
    },
    {
      title: "Camera",
      id: "camera",
      Icon: CameraIcon,
    },
    {
      title: "Contacts",
      id: "contacts",
      Icon: ContactsIcon,
    },
    {
      title: "Location",
      id: "location",
      Icon: LocationIcon,
    },
    {
      title: "Microphone",
      id: "microphone",
      Icon: MicroPhoneIcon,
    },
    {
      title: "Notification",
      id: "notification",
      Icon: NotificationIcon,
    },
    {
      title: "Media",
      id: "media",
      Icon: MediaIcon,
    },
    {
      title: "NFC",
      id: "nfc",
      Icon: NFCIcon,
    },
    {
      title: "SMS",
      id: "sms",
      Icon: SMSIcon,
    },
  ];

  const securityOptions = [
    {
      title: "Screen Sharing and Capturing",
      id: "allowScreenSharingAndSceenshots",
      Icon: CameraIcon,
      description: `A security feature designed to block screen recording, screenshots, 
and external display sharing to safeguard 
confidential application data from unauthorized distribution.`,
    },
    {
      title: "USB debugging Protection",
      id: "allowUsbDebuggingProtection",
      Icon: NFCIcon,
      description: `An advanced protection mechanism that detects active 
USB debugging or developer mode and limits application 
access to reduce security vulnerabilities and reverse-engineering risks.`,
    },
    {
      title: "Secure Window",
      id: "secureWindow",
      Icon: NFCIcon,
      description: `Blurs or hides the app preview in the recent 
apps screen to protect sensitive information from being 
visible when the app is running in the background.`,
    },
  ];

  // const handleChange = (maxLen: number, index: number) => (e: any) => {
  //   const value = e.target.value;
  //   if (/^\d*$/.test(value) && value.length <= maxLen) {
  //     const versionValue = localOnBoarding?.buildVersion?.split(".") || [
  //       "",
  //       "",
  //       "",
  //       "",
  //     ];
  //     versionValue[index] = value;
  //     setLocalOnBoarding((prev) => ({
  //       ...prev,
  //       buildVersion: versionValue.join("."),
  //     }));
  //   }
  // };

  const handleChange = (maxLen: number, index: number) => (e: any) => {
    const value = e.target.value;
    if (/^\d*$/.test(value) && value.length <= maxLen) {
      const versionValue = localOnBoarding?.buildVersion?.split(".") || [
        "",
        "",
        "",
        "",
      ];

      versionValue[index] = value;

      // Join the version parts
      let newVersion = versionValue.join(".");

      // If all fields are empty, avoid showing "..."
      if (versionValue.every((part: string) => part === "")) {
        newVersion = "";
      }

      setLocalOnBoarding((prev) => ({
        ...prev,
        buildVersion: newVersion,
      }));
    }
  };

  const handleVersionSelection = (key: string) => {
    setLocalOnBoarding((prev) => ({
      ...prev,
      buildVersion: key,
    }));
  };

  switch (selectedTab) {
    case "permission":
      return (
        <div className="flex flex-col overflow-y-auto scrollbar-hide w-[50vw] h-[65vh] gap-[2.5vh] px-[0.87vw] py-[1vh]">
          {permissionOptions.map(({ id, title, Icon }, index) => (
            <div
              key={index}
              className="flex w-full justify-between items-center pr-[1vw]"
            >
              <div className="flex gap-[0.5vw] items-center">
                <span
                  className="px-[.1vw] py-[1vh] rounded-md"
                  style={{ backgroundColor: "var(--torus-bg-card" }}
                >
                  <Icon fill={"var(--torus-text)"} height="2vh" width="2vw" />
                </span>
                <div className="flex flex-col gap-[.5vh]">
                  <span
                    className="flex gap-[0.2vw] items-center"
                    style={{
                      color: "var(--torus-text-opacity-35)",
                      fontSize: `${fontSize * 0.7}vw`,
                    }}
                  >
                    {title}{" "}
                    <InfoIcon
                      fill={"var(--torus-text-opacity-35)"}
                      height={`${fontSize * 0.7}vw`}
                      width={`${fontSize * 0.7}vw`}
                    />
                  </span>
                  <span
                    style={{
                      color: "var(--torus-text)",
                      fontSize: `${fontSize * 0.83}vw`,
                    }}
                  >
                    {localOnBoarding?.permissions[id] === true
                      ? "Enabled"
                      : "Disabled"}
                  </span>
                </div>
              </div>
              <div>
                <SwitchComponent
                  isSelected={localOnBoarding?.permissions[id] === true}
                  onChange={() => handlePermissionSelection(id as any)}
                />
              </div>
            </div>
          ))}
        </div>
      );
    case "security":
      return (
        <div className="flex flex-col overflow-y-auto scrollbar-hide w-[50vw] h-[65vh] gap-[2.5vh] px-[0.87vw] py-[1vh]">
          {securityOptions.map(({ id, title, Icon, description }, index) => (
            <div
              key={index}
              className="flex w-full justify-between items-center pr-[1vw]"
            >
              <div className="flex gap-[0.5vw] items-center">
                <span
                  className="px-[.1vw] py-[1vh] rounded-md"
                  style={{ backgroundColor: "var(--torus-bg-card" }}
                >
                  <Icon fill={"var(--torus-text)"} height="2vh" width="2vw" />
                </span>
                <div className="flex flex-col gap-[.5vh]">
                  <span
                    className="flex gap-[0.2vw] items-center"
                    style={{
                      color: "var(--torus-text-opacity-35)",
                      fontSize: `${fontSize * 0.7}vw`,
                    }}
                  >
                    {title}{" "}
                    <span title={description}>
                      <InfoIcon
                        fill={"var(--torus-text-opacity-35)"}
                        height={`${fontSize * 0.7}vw`}
                        width={`${fontSize * 0.7}vw`}
                      />
                    </span>
                  </span>
                  <span
                    style={{
                      color: "var(--torus-text)",
                      fontSize: `${fontSize * 0.83}vw`,
                    }}
                  >
                    {localOnBoarding?.security?.[id] === true
                      ? "Enabled"
                      : "Disabled"}
                  </span>
                </div>
              </div>
              <div>
                <SwitchComponent
                  isSelected={localOnBoarding?.security?.[id] === true}
                  onChange={() => handleSecuritySelection(id as any)}
                />
              </div>
            </div>
          ))}
        </div>
      );
    case "nav":
      return (
        <div className="flex flex-col gap-[1vh] py-[1vh] px-[1vw] w-[50vw]">
          {navigationOptions.map(({ id, title }, index) => (
            <div
              key={index}
              className="flex w-full justify-between items-center pr-[1vw]"
            >
              <div>
                <span
                  className="flex gap-[0.2vw] items-center"
                  style={{
                    color: "var(--torus-text-opacity-35)",
                    fontSize: `${fontSize * 0.7}vw`,
                  }}
                >
                  {title}{" "}
                  <InfoIcon
                    fill={"var(--torus-text-opacity-35)"}
                    height={`${fontSize * 0.7}vw`}
                    width={`${fontSize * 0.7}vw`}
                  />
                </span>
                <span
                  style={{
                    color: "var(--torus-text)",
                    fontSize: `${fontSize * 0.83}vw`,
                  }}
                >
                  {localOnBoarding[id] ? "Enabled" : "Disabled"}
                </span>
              </div>
              <div>
                {localOnBoarding[id] ? (
                  <DialogTrigger>
                    <Button className={`outline-none`}>
                      <SwitchComponent
                        isSelected={localOnBoarding[id] as boolean}
                        onChange={() => {}}
                      />
                    </Button>
                    <Popover placement="bottom end" className={`w-[15vw]`}>
                      <Dialog
                        style={{
                          backgroundColor: "var(--torus-bg)",
                          borderColor: "var(--torus-border)",
                          color: "var(--torus-text)",
                        }}
                        className={`border focus:outline-none rounded-lg`}
                      >
                        {({ close }) => (
                          <div className="p-[0.2vw] rounded-[1.17vw] flex flex-col gap-[0.5vh]">
                            <div
                              className="leading-[1.85vh] font-medium p-[0.58vw]"
                              style={{ fontSize: `${fontSize * 0.72}vw` }}
                            >
                              {`switching this will clear the menu items that are in the ${title} section`}
                            </div>
                            <Button
                              className={`outline-none px-[0.4vw] py-[0.29vw] leading-[1.85vh] font-medium self-end rounded`}
                              onPress={() => {
                                handleNavSelection(id as any);
                                close();
                              }}
                              style={{
                                fontSize: `${fontSize * 0.72}vw`,
                                backgroundColor: "var(--torus-accent-color)",
                                color: getTextColorForBackground(
                                  "var(--torus-accent-color)",
                                ),
                              }}
                            >
                              ok
                            </Button>
                          </div>
                        )}
                      </Dialog>
                    </Popover>
                  </DialogTrigger>
                ) : (
                  <SwitchComponent
                    isSelected={localOnBoarding[id] as boolean}
                    onChange={() => handleNavSelection(id as any)}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      );
    case "splash":
      return (
        <div className={`${uploadIconModal ? "px-[0.83vw] py-[0.62vh]" : ""}`}>
          {uploadIconModal ? (
            <div
              onDragOver={(e) => handleDragOver(e)}
              onDrop={(e) => handleDrop(e)}
              className={`flex flex-col py-[1.24vh] h-[65vh] w-[48vw] border-2 border-dashed rounded-lg cursor-pointer overflow-y-auto scrollbar-hide`}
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
                    style={{
                      color: "var(--torus-text)",
                      fontSize: `${fontSize * 0.8}vw`,
                    }}
                    onClick={() =>
                      document.getElementById("file-upload")?.click()
                    }
                    className={`flex flex-col h-full w-full gap-[0.62vh] items-center justify-center`}
                  >
                    <CloudIcon fill={"var(--torus-text)"} />
                    <p className="leading-[1.66vh]">
                      Drag an image here or{" "}
                      <span className="text-[#0737C9] leading-[1.66vh] border-b border-b-[#0737C9]">
                        upload a file
                      </span>
                    </p>
                    <p
                      style={{ color: "var(--torus-text-opacity-50)" }}
                      className="leading-[1.66vh]"
                    >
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
              <div className="flex gap-[0.58vw] items-center px-[0.87vw] py-[1vh]">
                <div
                  style={{
                    backgroundColor: "var(--torus-bg-card)",
                    borderColor: "var(--torus-text-opacity-15)",
                    fontSize: `${fontSize * 0.72}vw`,
                  }}
                  className="flex gap-[.5vw] w-[43vw] items-center rounded-md border px-[1vw] py-[1vh]"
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
                      (e.target.style.borderColor =
                        "var(--torus-text-opacity-15)")
                    }
                    className={`w-full focus:outline-none`}
                    style={{
                      backgroundColor: "var(--torus-bg-card)",
                      color: "var(--torus-text)",
                      borderColor: "var(--torus-text-opacity-15)",
                      fontSize: `${fontSize * 0.72}vw`,
                    }}
                  />
                </div>

                <Button
                  onPress={() => setUploadIconModal(true)}
                  style={{ backgroundColor: "var(--torus-accent-color)" }}
                  className={`outline-none px-[0.29vw] py-[0.6vh] rounded-md`}
                >
                  <UploadIcon
                    fill={getTextColorForBackground(
                      "var(--torus-accent-color)",
                    )}
                  />
                </Button>
              </div>
              <div className="grid grid-cols-4 h-[57vh] w-[43vw] pl-[0.87vw] py-[0.62vh] overflow-y-auto scrollbar-hide">
                {iconList && iconList.length === 0 ? (
                  <h3
                    style={{
                      color: "var(--torus-text)",
                      fontSize: `${fontSize * 0.83}vw`,
                    }}
                    className="leading-[1.24vh] font-semibold w-[50vw] h-full justify-center items-center flex"
                  >
                    Images Not Found
                  </h3>
                ) : isFetching ? (
                  <div className="flex justify-center w-[50vw] h-full items-center">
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
                                localOnBoarding?.splashImage === url
                                  ? "var(--torus-accent-color)"
                                  : "transparent",
                            }}
                          />
                          {localOnBoarding?.splashImage === url && (
                            <input
                              type="checkbox"
                              readOnly
                              checked={true}
                              className="absolute bottom-[5%] right-[5%] w-[1vw] h-[1vw] outline-none cursor-pointer transition-all fade-in duration-700 rounded-lg"
                              style={{
                                backgroundColor: "var(--torus-bg)",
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
      );
    case "SignInandSignUp":
      return (
        <div className="flex flex-col gap-[8vh] px-[1vw] py-[1vh] w-[49vw]">
          <div className="flex w-full justify-between py-[1vh] items-start">
            <div className="flex flex-col gap-[.5vh] w-2/3">
              <h1
                style={{ fontSize: `${fontSize * 0.8}vw` }}
                className="text-nowrap leading-[2.22vh] font-medium text-torus-text"
              >
                Sign-in Method
              </h1>
              <p
                style={{ fontSize: `${fontSize * 0.72}vw` }}
                className="text-torus-text-opacity-50 text-wrap w-3/4"
              >
                Choose how users authenticate to access the application
              </p>
            </div>
            <div className="flex gap-[1vw] w-full ">
              {signInOptions.map(({ id, icon: Icon, label }) => (
                <div
                  key={id}
                  className="flex flex-col gap-[0.5vh] items-center text-torus-text"
                  style={{
                    fontSize: `${fontSize * 0.83}vw`,
                  }}
                >
                  <div
                    className={cn(
                      "rounded-md cursor-pointer w-[7vw] h-[6vw] flex justify-center items-center flex-col gap-[0.8vh] bg-torus-bg-card hover:shadow-sm",
                      {
                        "border-2 border-torus-accent-color relative":
                          localOnBoarding?.SignInandSignUp?.type == id,
                      },
                    )}
                    onClick={() => handleTypeOrAppearanceSelection("type", id)}
                    style={{
                      fontSize: `${fontSize * 0.7}vw`,
                    }}
                  >
                    {Icon}
                    <span>
                      {localOnBoarding?.SignInandSignUp?.type == id && (
                        <Input
                          type="checkbox"
                          readOnly
                          checked={true}
                          style={{ accentColor: "var(--torus-accent-color)" }}
                          className={
                            "absolute bottom-[0.5vh] right-[0.4vw] size-[1vw]"
                          }
                        />
                      )}
                    </span>
                  </div>
                  {label}
                </div>
              ))}
            </div>
          </div>
          <div className="flex w-full justify-between py-[1vh] items-start">
            <div className="flex flex-col gap-[.5vh] w-2/3">
              <h1
                style={{ fontSize: `${fontSize * 0.8}vw` }}
                className="text-nowrap leading-[2.22vh] font-medium text-torus-text"
              >
                Screen Layout
              </h1>
              <p
                style={{ fontSize: `${fontSize * 0.72}vw` }}
                className="text-torus-text-opacity-50 text-wrap w-3/4"
              >
                Select how the sign-in screen is visually presented
              </p>
            </div>
            <div className="flex gap-[1vw] w-full ">
              {appearanceTypes.map(({ id, icon: Icon, label }) => (
                <div
                  key={id}
                  className="flex flex-col gap-[0.5vh] items-center text-torus-text"
                  style={{
                    fontSize: `${fontSize * 0.83}vw`,
                  }}
                >
                  <div
                    className={cn(
                      "rounded-md cursor-pointer w-[7vw] h-[6vw] flex justify-center items-center flex-col gap-[0.8vh] bg-torus-bg-card hover:shadow-sm",
                      {
                        "border-2 border-torus-accent-color relative":
                          localOnBoarding?.SignInandSignUp?.apperance == id,
                      },
                    )}
                    onClick={() =>
                      handleTypeOrAppearanceSelection("apperance", id)
                    }
                    style={{
                      fontSize: `${fontSize * 0.7}vw`,
                    }}
                  >
                    {Icon}
                    <span>
                      {localOnBoarding?.SignInandSignUp?.apperance == id && (
                        <Input
                          type="checkbox"
                          readOnly
                          checked={true}
                          style={{ accentColor: "var(--torus-accent-color)" }}
                          className={
                            "absolute bottom-[0.5vh] right-[0.4vw] size-[1vw]"
                          }
                        />
                      )}
                    </span>
                  </div>
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    case "boarding":
      return (
        <div className="flex flex-col gap-[1vh] px-[0.87vw] py-[0.5vh]">
          <div
            style={{
              backgroundColor: "var(--torus-bg-card)",
              borderColor: "var(--torus-text-opacity-15)",
              fontSize: `${fontSize * 0.72}vw`,
            }}
            className="flex gap-[.5vw] w-[48vw] items-center rounded-md border px-[1vw] py-[1vh]"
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
                (e.target.style.borderColor = "var(--torus-text-opacity-15)")
              }
              className={`w-full focus:outline-none`}
              style={{
                backgroundColor: "var(--torus-bg-card)",
                color: "var(--torus-text)",
              }}
            />
          </div>
          <div className="flex w-full gap-[0.29vw]">
            <div
              className={`flex flex-col gap-[0.62vh] h-[59vh] overflow-y-auto scrollbar-hide w-1/2`}
            >
              {mobileOnboardingKeys
                .filter((key) =>
                  key.label.toLowerCase().includes(searchTerm.toLowerCase()),
                )
                .map((key, index) => (
                  <div
                    key={index}
                    onClick={() => handleOnboardingValues("key", key.key)}
                    draggable
                    onDragStart={(e) => handleDragKey(e, key.key)}
                    className="flex items-center justify-between py-[1vh] px-[0.58vw] rounded-md"
                  >
                    <span
                      key={index}
                      style={{
                        color: "var(--torus-text)",
                        fontSize: `${fontSize * 0.83}vw`,
                      }}
                      className={
                        "w-full border p-[0.29vw] text-left leading-[2.22vh] rounded-md"
                      }
                    >
                      {key.label}
                    </span>
                  </div>
                ))}
            </div>

            <hr
              style={{ backgroundColor: "var(--torus-border)" }}
              className="h-[60vh] w-[0.1vw]"
            />

            {
              <div className="px-[0.58vw] w-1/2">
                <div
                  className="flex flex-col gap-[2vh] pt-[1.24vh] w-full h-[60vh] overflow-y-auto pl-[1.17vw]"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    const val = e.dataTransfer.getData("key");
                    setData(
                      (prev: Set<string>) =>
                        new Set([...Array.from(prev), JSON.parse(val).uf]),
                    );
                  }}
                >
                  {data.size ? (
                    Array.from(data).map((item: string, index: number) => {
                      if (typeof item !== "string") {
                        throw new Error("Expected item to be a string");
                      }
                      return (
                        <div
                          key={index}
                          className={`flex w-[11.5vw] gap-[0.29vw] px-[0.29vw] ${data.size > 9 ? "py-[2vh]" : "py-[1vh]"} items-center border rounded-md overflow-hidden group`}
                          style={{
                            fontSize: `${fontSize * 0.83}vw`,
                            color: "var(--torus-text)",
                            borderColor: "var(--torus-border)",
                          }}
                        >
                          {/* Truncate text without breaking */}
                          <div className="truncate whitespace-nowrap overflow-hidden text-ellipsis">
                            {item.split(":")[11] + " > " + item.split(":")[13]}
                          </div>
                          <Button
                            onPress={() =>
                              setData(
                                (prev: Set<string>) =>
                                  new Set([
                                    ...Array.from(prev).filter(
                                      (val) => val !== item,
                                    ),
                                  ]),
                              )
                            }
                            className={
                              "outline-none ml-auto opacity-0 group-hover:opacity-100"
                            }
                          >
                            <DeleteIcon fill="#EF4444" />
                          </Button>
                        </div>
                      );
                    })
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      {" "}
                      Drag artifacts here
                    </div>
                  )}
                </div>
              </div>
            }
          </div>
        </div>
      );
    case "landing":
      return (
        <div className="flex flex-col gap-[1vh] px-[0.87vw] py-[1vh]">
          {" "}
          <div
            style={{
              backgroundColor: "var(--torus-bg-card)",
              borderColor: "var(--torus-text-opacity-15)",
              fontSize: `${fontSize * 0.72}vw`,
            }}
            className="flex gap-[.5vw] w-[48vw] items-center rounded-md border px-[1vw] py-[1vh]"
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
                (e.target.style.borderColor = "var(--torus-text-opacity-15)")
              }
              className={`w-full focus:outline-none`}
              style={{
                backgroundColor: "var(--torus-bg-card)",
                color: "var(--torus-text)",
              }}
            />
          </div>
          <div
            className={`flex flex-col gap-[0.62vh] h-[59vh] overflow-y-auto scrollbar-hide`}
          >
            {mobileOnboardingKeys
              .filter((key) =>
                key.label.toLowerCase().includes(searchTerm.toLowerCase()),
              )
              .map((key, index) => (
                <div
                  key={index}
                  onClick={() =>
                    setLocalOnBoarding((prev) => ({
                      ...prev,
                      landingScreen: key.key,
                    }))
                  }
                  draggable
                  onDragStart={(e) => handleDragKey(e, key.key)}
                  style={{
                    backgroundColor:
                      localOnBoarding?.landingScreen == key.key
                        ? "var(--torus-bg-card)"
                        : "",
                  }}
                  className="flex items-center justify-between py-[0.62vw] px-[0.58vw] rounded-md"
                >
                  <span
                    key={index}
                    style={{
                      color: "var(--torus-text)",
                      fontSize: `${fontSize * 0.83}vw`,
                    }}
                    className={
                      "flex gap-[0.58vw] items-center cursor-pointer leading-[1.87vh] font-medium"
                    }
                  >
                    {key.label}
                  </span>
                  <span>
                    {localOnBoarding?.landingScreen == key.key && (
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
      );
    case "buildVersion":
      return (
        // <div className="flex flex-col gap-[1vh] px-[0.87vw] py-[1vh] w-full">
        //   <div className="flex flex-col gap-[2vh]">
        //     <h1
        //       className="font-semibold leading-[1.85vh]"
        //       style={{
        //         color: "var(--torus-text)",
        //         fontSize: `${fontSize * 1}vw`,
        //       }}
        //     >
        //       App Build Version
        //     </h1>
        //     <hr
        //       className="w-full border"
        //       style={{ borderColor: theme["borderLine"] }}
        //     />

        //     {/* Version Input Fields */}
        // <div className="flex items-center gap-[0.5vw]">
        //   <InputBox
        //     label="Major"
        //     value={localOnBoarding?.buildVersion?.split(".")[0] ?? ""}
        //     onChange={handleChange(3, 0)}
        //   />
        //   <span className="text-[0.8vw] text-torus-text-opacity-50">.</span>
        //   <InputBox
        //     label="Minor"
        //     value={localOnBoarding?.buildVersion?.split(".")[1] ?? ""}
        //     onChange={handleChange(3, 1)}
        //   />
        //   <span className="text-[0.8vw] text-torus-text-opacity-50">.</span>
        //   <InputBox
        //     label="Patch"
        //     value={localOnBoarding?.buildVersion?.split(".")[2] ?? ""}
        //     onChange={handleChange(4, 2)}
        //   />
        //   <span className="text-[0.8vw] text-torus-text-opacity-50">+</span>
        //   <InputBox
        //     label="Build"
        //     value={localOnBoarding?.buildVersion?.split(".")[3] ?? ""}
        //     onChange={handleChange(4, 3)}
        //   />

        //   <DropDown
        //     triggerButton={""}
        //     displaySelectedKeys={false}
        //     items={localOnBoarding?.buildVersionList ?? []}
        //     selectedKeys={localOnBoarding?.buildVersion}
        //     setSelectedKeys={handleVersionSelection}
        //     classNames={{
        //       triggerButton: `w-[2vw] flex h-[4vh] justify-center self-baseline ${fontSize * 0.83}vw`,
        //       popover: `w-[10.16vw]`,
        //     }}
        //   />
        // </div>

        //     {/* Display Version String */}
        //     <p
        //       className="mt-[1vh]"
        //       style={{ color: "var(--torus-text)", fontSize: `${fontSize * 0.9}vw` }}
        //     >
        //       Version: <strong>{localOnBoarding?.buildVersion}</strong>
        //     </p>
        //   </div>
        // </div>
        <div className="flex flex-col gap-[1vh] px-[0.87vw] py-[1vh] w-full">
          <div className="flex gap-[5vw] py-[1vh] items-center">
            <div className="flex flex-col">
              <h1
                style={{ fontSize: `${fontSize * 0.8}vw` }}
                className="text-torus-text font-medium"
              >
                Current Version
              </h1>
              <span
                style={{ fontSize: `${fontSize * 0.8}vw` }}
                className="text-torus-text-opacity-50"
              >
                This is the current version
              </span>
            </div>
            <Input
              type="text"
              style={{ fontSize: `${fontSize * 0.8}vw` }}
              className="w-[15vw] bg-torus-bg-card rounded-md px-[1vw] py-[.8vh] border-none outline-none"
              readOnly
              value={mobileOnBoarding.buildVersion ?? "No version found"}
              placeholder="No version found"
            />
          </div>

          <hr className="w-full border border-torus-text-opacity-15" />

          <div className="flex gap-[5vw] items-center py-[1.5vh]">
            <div className="flex flex-col pb-[3.5vh]">
              <h1
                style={{ fontSize: `${fontSize * 0.8}vw` }}
                className="text-torus-text font-medium"
              >
                New App Version
              </h1>
              <span
                style={{ fontSize: `${fontSize * 0.8}vw` }}
                className="text-torus-text-opacity-50"
              >
                Enter the new app version
              </span>
            </div>
            <div className="flex gap-[1vw]">
              <InputBox
                label="Major"
                value={localOnBoarding?.buildVersion?.split(".")[0] ?? ""}
                onChange={handleChange(3, 0)}
              />
              <InputBox
                label="Minor"
                value={localOnBoarding?.buildVersion?.split(".")[1] ?? ""}
                onChange={handleChange(3, 1)}
              />
              <InputBox
                label="Patch"
                value={localOnBoarding?.buildVersion?.split(".")[2] ?? ""}
                onChange={handleChange(4, 2)}
              />
              <InputBox
                label="Build"
                value={localOnBoarding?.buildVersion?.split(".")[3] ?? ""}
                onChange={handleChange(4, 3)}
              />
            </div>
          </div>
          <div className="pl-[15vw]">
            <TorusDropDown
              items={localOnBoarding?.buildVersionList ?? []}
              selected={localOnBoarding?.buildVersion}
              setSelected={(e) => {
                handleVersionSelection(e[0] as any);
              }}
              selectionMode="single"
              fontStyle="w-full text-torus-md flex justify-between px-1.5 py-[0.8vh] gap-1 items-center whitespace-nowrap font-medium text-torus-text"
              title={
                <>
                  {"Select App Version"}
                  <IoIosArrowDown
                    size={18}
                    className="text-torus-text-opacity-50"
                  />
                </>
              }
              classNames={{
                buttonClassName: `
                                                             w-full
                                                             flex items-center
                                                             justify-start
                                                             bg-torus-bg-card 
                                                             border 
                                                             border-torus-border-line 
                                                             rounded-md 
                                                             px-1.5 py-[0.15vw]
                                                           `,
                popoverClassName: "mt-1",
              }}
            />
            {/* <DropDown
              triggerButton={"Select App Version"}
              items={localOnBoarding?.buildVersionList ?? []}
              selectedKeys={localOnBoarding?.buildVersion}
              setSelectedKeys={handleVersionSelection}
              classNames={{
                triggerButton: `w-[19vw] flex h-[4vh] px-[1vw] ${fontSize * 0.83}vw`,
                popover: `w-[19vw]`,
              }}
            /> */}
          </div>
        </div>
      );
    default:
      break;
  }
};

export default RenderMobileScreenProperties;
