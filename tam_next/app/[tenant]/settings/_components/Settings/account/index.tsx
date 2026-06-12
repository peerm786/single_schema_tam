"use client";
import { CameraIcon } from "@/app/[tenant]/constants/SVGApplications";
import { useTenant } from "@/app/[tenant]/TenantProvider";
import TorusButton from "@/components/button";
import { ImageOrFallback } from "@/components/FallBackBrokenImage";
import ImagePreviewModal from "@/components/ImagePreviewModel";
import TorusModal from "@/components/modal";
import TorusTextInput from "@/components/textInput";
import { getByUserId } from "@/lib/api/getByUserId";
import { resetPassword } from "@/lib/api/resetPassword";
import { useAppearanceStore } from "@/lib/store/appearance";
import { AxiosService } from "@/lib/utils/axiosService";
import { getCookie } from "@/lib/utils/cookiemgmt";
import { useEffect, useState } from "react";
import { Button, FileTrigger } from "react-aria-components";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { toast } from "react-toastify";

export default function Account() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState<string | null>(
    null
  );
  const [isImgRendering, setIsImgRendering] = useState(false);
  const [isHover, setIsHover] = useState(false);
  const { theme, userInfo, setUserInfo, UserDetail, setUserDetail, fontSize } = useAppearanceStore();
  const [open, setOpen] = useState(false);
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(true)
  const [userData, setUserData] = useState<any>({});
  const tenant = useTenant();

  const loadUser = async () => {
    try {
      setLoading(true);

      const res = await getByUserId(tenant);

      if (res) {
        setUserData(res);
        setUserDetail(res);
        setUserInfo(res);
      }
    } catch (error) {
      console.log("Error fetching user", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const handleUploads = async (file: any, filename: string) => {
    try {
      const data = new FormData();
      data.append("bucketFoldername", "torus");
      data.append("folderPath", "profile");
      data.append("filename", file.name);
      data.append("file", file);

      // Delete old image
      // if (userInfo[filename] && typeof userInfo[filename] == "string") {
      //   const deletionResponse = await AxiosService.delete(`${tenant}/delete-asset`, {
      //     headers: {
      //       url: userInfo[filename],
      //       Authorization: `Bearer ${getCookie("tp_tk")}`,
      //     },
      //     validateStatus: (status) => status < 502,
      //   });
      //   if (deletionResponse.status == 200) {
      //     setUserInfo({ ...userInfo, [filename]: "" });
      //   }
      // }

      // Upload new image
      if (file) {
        const res = await AxiosService.post(`${tenant}/users/upload`, data, {
          headers: {
            Authorization: `Bearer ${getCookie("tp_tk")}`,
            "Content-Type": "multipart/form-data",
          },
        });

        if (res.status === 201) {
          const responseData = res.data.imageUrl;
          setUserInfo({ ...userInfo, profile: responseData } as Record<string, string | Record<string, string>>);
          setIsImgRendering(prev => !prev);
        }
      }
    } catch (error: any) {
      console.error("Upload error:", error);
    }
  };

  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    setUserInfo({ ...userInfo, [name]: value });
  };
  const handlechange = () => {
    if (isPreviewModalOpen === "coverimg") {
      document.getElementById("previewImagebtncoverimgforacc")?.click();
    } else if (isPreviewModalOpen === "logo") {
      document.getElementById("previewImagebtnlogoforacc")?.click();
    } else if (isPreviewModalOpen === "profile") {
      document.getElementById("previewImagebtnprofileforacc")?.click();
    }
  };

  const handleTextChange = (key: string, value: string) => {
    setUserDetail({
      ...UserDetail,
      [key]: value
    });
  };

  const handlePasswordSave = async () => {
    try {

      const payload = {
        oldPassword,
        newPassword,
        confirmPassword
      };

      const res = await resetPassword(tenant, payload);

      toast.success(res.message);

      setOpen(false);

    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Error resetting password");
    }
  };

  const handleFileSelect = (file: FileList, type: string) => {
    setSelectedFile(file[0]);
    setIsPreviewModalOpen("profile");
    setIsImgRendering(false);
  };

  if (!loading) {
    return (
      // <div className="w-full p-8 h-screen bg bg-torus-bg border border-torus-border">
      <div className="h-screen overflow-hidden bg-torus-bg border border-torus-border">
        <div className="w-full h-full px-[1vw] py-[1.8vh] overflow-y-auto">
          {/* <div className="border-b border-torus-border-line"> */}
          <div className="flex flex-col gap-[1.6vh]">
            <h1 className="text-torus-lg font-semibold text-torus-text">
              My Account
            </h1>

            <hr className="w-full border border-torus-text-opacity-15" />
          </div>

          {/* PROFILE PHOTO */}
          <div className="grid grid-cols-3 gap-6 items-start py-6 border-b border-torus-text-opacity-15">

            {/* Left */}
            <div>
              <label className="text-torus-md font-semibold text-torus-text">
                Profile Photo*
              </label>
              <p className="text-torus-sm text-torus-text-opacity-50">
                Fill in your company info.
              </p>
            </div>

            {/* Right */}
            <FileTrigger
              acceptedFileTypes={["image/png", "image/jpeg", "image/x-icon"]}
              onSelect={(e) => e && handleFileSelect(e, "profile")}
            >
              <Button
                id="previewImagebtnprofileforacc"
                className={
                  "outline-none flex cursor-pointer items-center justify-center rounded-full w-[8.1vw] h-[8.1vw]"
                }
                onHoverStart={() => setIsHover(true)}
                onHoverEnd={() => setIsHover(false)}
              >

                <ImageOrFallback
                  htmlElement={
                    <span
                      className="flex cursor-pointer items-center justify-center w-[8.1vw] h-[8.1vw] rounded-full bg-torus-bg-card"
                      style={{ backgroundColor: theme["bgCard"] }}
                    >
                      <CameraIcon fill={'var(--torus-text)'} />
                    </span>
                  }
                  refetch={isImgRendering}
                  src={userInfo?.profile as string}
                  className="w-[8.1vw] h-[8.1vw] rounded-full object-cover"
                  style={{ opacity: isHover ? 0.5 : 1 }}
                />
              </Button>
            </FileTrigger>

            <ImagePreviewModal
              isOpen={isPreviewModalOpen}
              selectedFile={selectedFile}
              setIsOpen={setIsPreviewModalOpen}
              handleUploads={handleUploads}
              setSelectedFile={setSelectedFile}
              handlechange={handlechange}
            />
          </div>

          {/* FULL NAME */}
          <div className="grid grid-cols-3 gap-6 items-start py-6 border-b border-torus-text-opacity-15">

            <div>
              <label className="text-torus-md font-semibold text-torus-text">
                Full Name*
              </label>
              <p className="text-torus-sm text-torus-text-opacity-50">
                Set Your First Name and Last Name
              </p>
            </div>
            <div className="col-span-2 flex gap-[1vw]">

              <TorusTextInput
                value={UserDetail.firstName || ""}
                onChange={(v) => handleTextChange("firstName", v)}
                wrapperClass="w-[15vw]"
                inputClassName="text-torus-sm"
              />

              <TorusTextInput
                value={UserDetail.lastName || ""}
                onChange={(v) => handleTextChange("lastName", v)}
                wrapperClass="w-[15vw]"
                inputClassName="text-torus-sm"
              />

            </div>
          </div>

          {/* USERNAME */}
          <div className="grid grid-cols-3 gap-6 items-start py-6 border-b border-torus-text-opacity-15">

            <div>
              <label className="text-torus-md font-semibold text-torus-text">
                Username*
              </label>
              <p className="text-torus-sm text-torus-text-opacity-50">
                Set Your Username
              </p>
            </div>

            <div className="col-span-2">
              <TorusTextInput
                value={UserDetail.loginId || ""}
                onChange={(v) => handleTextChange("loginId", v)}
                wrapperClass="w-[20vw]"
                inputClassName="text-torus-sm"
              />
            </div>
          </div>

          {/* EMAIL */}
          <div className="grid grid-cols-3 gap-6 items-start py-6 border-b border-torus-text-opacity-15">

            <div>
              <label className="text-torus-md font-semibold text-torus-text">
                Email*
              </label>
              <p className="text-torus-sm text-torus-text-opacity-50">
                Change Your Email Address
              </p>
            </div>

            <div className="col-span-2 flex items-center gap-[1vw]">

              <TorusTextInput
                value={UserDetail.email || ""}
                isDisabled
                wrapperClass="w-[20vw]"
                inputClassName="text-torus-sm"
              />

              <span className="text-torus-sm text-torus-accent-color">
                To change email, contact your administrator
              </span>

            </div>
          </div>

          {/* RESET PASSWORD */}
          <div className="grid grid-cols-3 gap-6 items-start py-6 border-b border-torus-text-opacity-15">

            <div>
              <label className="text-torus-md font-semibold text-torus-text">
                Reset Password*
              </label>
              <p className="text-torus-sm text-torus-text-opacity-50">
                Set the language of the application.
              </p>
            </div>

            <div className="col-span-2">

              <TorusModal
                isOpen={open}
                onOpenChange={setOpen}

                triggerButton={
                  <span style={{
                    fontSize: `${fontSize * .8}vw`
                  }} className="flex justify-center items-center text-torus-md bg-torus-accent-color px-[1vw] py-[1vh] rounded-md text-torus-accent-text-color" >Reset Password</span>
                }

                title="Reset Password"


                body={
                  <div className="flex flex-col gap-[1vw] p-[1vw]">
                    <TorusTextInput
                      type={showOld ? "text" : "password"}
                      placeholder="Old Password"
                      value={oldPassword}
                      onChange={setOldPassword}
                      inputClassName="text-torus-sm"
                      endContent={
                        <button onClick={() => setShowOld(!showOld)}>
                          {showOld
                            ? <IoEyeOffOutline size={20} />
                            : <IoEyeOutline size={20} />}
                        </button>
                      }
                    />

                    <TorusTextInput
                      type={showNew ? "text" : "password"}
                      placeholder="New Password"
                      value={newPassword}
                      onChange={setNewPassword}
                      inputClassName="text-torus-sm"
                      endContent={
                        <button onClick={() => setShowNew(!showNew)}>
                          {showNew
                            ? <IoEyeOffOutline size={20} />
                            : <IoEyeOutline size={20} />}
                        </button>
                      }
                    />

                    <TorusTextInput
                      type={showConfirm ? "text" : "password"}
                      placeholder="Confirm Password"
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      inputClassName="text-torus-sm"
                      endContent={
                        <button onClick={() => setShowConfirm(!showConfirm)}>
                          {showConfirm
                            ? <IoEyeOffOutline size={20} />
                            : <IoEyeOutline size={20} />}
                        </button>
                      }
                    />

                  </div>
                }

                cancelButton="Cancel"
                confirmButton="Save"

                cancelButtonStyle="bg-torus-bg-card text-torus-text torus-text-md"
                confirmButtonStyle="bg-torus-accent-color text-torus-accent-text-color torus-text-md"

                onCancel={() => setOpen(false)}
                onConfirm={() => {
                  handlePasswordSave();
                  setOpen(false);
                }}

                modelClassName="max-w-[32vw]"
              />

            </div>

          </div>

          {/* MOBILE NUMBER */}
          <div className="grid grid-cols-3 gap-6 items-start py-6">

            <div>
              <label className="text-torus-md font-semibold text-torus-text">
                Mobile Number*
              </label>
              <p className="text-torus-sm text-torus-text-opacity-50">
                Change your Mobile Number
              </p>
            </div>

            <div className="col-span-2">
              <TorusTextInput
                value={UserDetail.mobile || ""}
                onChange={(v) => handleTextChange("mobile", v)}
                wrapperClass="w-[20vw]"
                inputClassName="text-torus-sm"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }
}