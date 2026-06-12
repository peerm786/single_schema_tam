import { CameraIcon, Multiply } from "@/app/[tenant]/constants/SVGApplications";
import { useTenant } from "@/app/[tenant]/TenantProvider";
import TorusDropDown from "@/components/dropdown";
import { ImageOrFallback } from "@/components/FallBackBrokenImage";
import { Toast } from "@/components/Toast";
import { useFetchRolesList } from "@/lib/query/roles.query";
import {
  useUserDataPostMutationQuery,
  useUserDataUpdateMutationQuery,
} from "@/lib/query/userList.query";
import { useAppearanceStore } from "@/lib/store/appearance";
import { AxiosService } from "@/lib/utils/axiosService";
import { getCookie } from "@/lib/utils/cookiemgmt";
import { getTextColorForBackground } from "@/lib/utils/utility";
import { useMemo, useState } from "react";
import { Button, FileTrigger, Input } from "react-aria-components";
import { IoIosArrowDown } from "react-icons/io";

const UserModal = ({
  setIsModalOpen,
  newUser,
  setNewUser,
  data,
  isEdit = false,
}: {
  setIsModalOpen: (val: boolean) => void;
  newUser: any;
  setNewUser: any;
  data: any;
  isEdit?: boolean;
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { accentColor } = useAppearanceStore();
  const fontSize = 1;
  const [isImgRendering, setIsImgRendering] = useState(false);
  const userDataPostMutation = useUserDataPostMutationQuery();
  const userDataUploadMutation = useUserDataUpdateMutationQuery();
  const token = getCookie("token");
  const { data: rolesResponse } = useFetchRolesList(1, 100);
  const tenant = useTenant();

  const userRoles = useMemo(() => {
    return rolesResponse?.data?.map((role: any) => ({
      key: role.id,      // value sent to backend
      label: role.role,  // text shown in dropdown
    })) ?? [];
  }, [rolesResponse]);

  const userAdditionDetails: {
    heading: string;
    subHeading: string;
    formData: {
      type: string;
      name: string;
      label: string;
      readOnly?: boolean;
    }[];
  }[] = [
      {
        heading: "Profile Photo",
        subHeading: "Upload your profile image",
        formData: [
          {
            type: "file",
            name: "logo",
            label: "logo",
          },
        ],
      },
      {
        heading: "Full Name*",
        subHeading: "Enter the full name of the user.",
        formData: [
          {
            type: "text",
            name: "firstName",
            label: "First Name",
          },
          {
            type: "text",
            name: "lastName",
            label: "Last Name",
          },
        ],
      },
      {
        heading: "Username*",
        subHeading: "Enter the username of the user.",
        formData: [
          {
            type: "text",
            name: "loginId",
            label: "Username",
            readOnly: isEdit,
          },
        ],
      },
      {
        heading: "Email Address*",
        subHeading: "Enter the email address of the user.",
        formData: [
          {
            type: "text",
            name: "email",
            label: "Email Address",
            readOnly: isEdit,
          },
          {
            type: "text",
            name: "domain",
            label: "",
            // readOnly: true,
          },
        ],
      },
      {
        heading: "Role",
        subHeading: "Select the role of the user.",
        formData: [
          {
            type: "dropdown",
            name: "role",
            label: "Select from the list",
          },
        ],
      },
      // {
      //   heading: "Validity Period",
      //   subHeading: "Select the validity period of the user.",
      //   formData: [
      //     {
      //       type: "text",
      //       name: "accessExpires",
      //       label: "Select date",
      //     },
      //   ],
      // },
    ];

  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    if (name === "email" && value.includes("@")) {
      return;
    }
    setNewUser((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleAddUser = async (filename: string) => {
    let user = { ...newUser };
    if (selectedFile) {
      const data = new FormData();
      data.append("file", selectedFile);
      data.append("bucketFoldername", "torus");
      data.append(
        "folderPath",
        `9.1/resources/torus_app_manager/${newUser.loginId}`,
      );
      const res = await AxiosService.post(`${tenant}/users/upload`, data, {
        headers: {
          "Content-Type": "multipart/form-data",
          filename: selectedFile.name
            ? selectedFile.name.replace(/\.[^/.]+$/, "")
            : filename,
          Authorization: `Bearer ${getCookie("tp_tk")}`,
        },
      });
      if (res.status === 201) {
        const responseData = res.data.imageUrl;
        user = { ...user, profile: responseData };
        setIsImgRendering(true);
      }
    }

    if (
      newUser.firstName === "" ||
      newUser.lastName === "" ||
      (newUser.firstName && newUser.lastName == "")
    ) {
      Toast("error", "Please provide valid name");
      return;
    } else if (!isEdit && newUser.loginId === "") {
      Toast("error", "Please provide valid username");
      return;
    } else if (
      !isEdit &&
      data.some((val: any) => val.loginId === newUser.loginId)
    ) {
      Toast("error", "userName already exists");
      return;
    } else if (!user.role) {
      Toast("error", "Please select role");
      return
    } else if (!isEdit && newUser.email === "") {
      Toast("error", "Please provide valid email");
      return;
    } else if (
      !isEdit &&
      (newUser.email === "" || newUser.email.includes("@"))
    ) {
      Toast("error", "Please provide valid email in the selected domain");
      return;
    } else if (
      !isEdit &&
      data.some((val: any) => val.email.split("@")[0] === newUser.email)
    ) {
      Toast("error", "Email already exists");
      return;
    } else {
      try {
        let payload = {
          user_id: newUser?.id ?? undefined,
          email: newUser?.email.includes("@")
            ? newUser?.email
            : `${newUser?.email}@torus.tech`,
          firstName: newUser?.firstName,
          lastName: newUser?.lastName,
          loginId: newUser?.loginId,
          password: "Welcome@100",
          profile: user.profile,
          roleId: newUser?.role ? newUser?.role : undefined
        };
        if (isEdit) {
          const val = userDataUploadMutation.mutate({
            tenant,
            payload: { ...payload, password: undefined },
            token,
          });
          setIsModalOpen(false);

          return;
        }

        userDataPostMutation.mutate({ tenant, payload, token });
        setIsModalOpen(false);
      } catch (error) {
        Toast("error", "Error Occured While Adding User", error, undefined, {
          errCode: "CC-013",
          errGrp: "UserAddition",
          errType: "error",
        });
      }
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    !isEdit &&
      setNewUser({
        firstName: "",
        lastName: "",
        loginId: "",
        email: "",
        mobile: "",
        password: "",
        status: true,
        accessProfile: [],
        accessExpires: "",
        dateAdded: new Date(),
        profile: "",
      });
  };

  const handleFileSelect = (file: FileList, type: string) => {
    if (file.length > 0 && type == "profile") {
      setSelectedFile(file[0]);
      setIsImgRendering(false);
    }
  };

  return (
    <div className="userInfoModal w-full h-full border rounded-lg border-torus-text-opacity-15 text-torus-text">
      <div className="flex justify-between px-[0.87vw] py-[1.87vh]">
        <h1
          style={{
            fontSize: `${fontSize * 1.04}vw`,
          }}
          className="font-medium leading-[2.22vh]"
        >
          {isEdit ? "Edit User Info" : "Add User"}
        </h1>
        <Button
          onPress={handleCloseModal}
          className="outline-none cursor-pointer"
        >
          <Multiply width="0.83vw" height="0.83vw" fill={`var(--torus-text)`} />
        </Button>
      </div>

      <hr className="w-full border-torus-text-opacity-15" />

      <div className="flex flex-col gap-[2.18vh] pl-[1.46vw] py-[1.87vh]">
        {userAdditionDetails.map(({ heading, subHeading, formData }, index) => (
          <div key={index} className="flex gap-[0.58vw]">
            <div className="flex flex-col gap-[0.62vh] w-[21vw]">
              <h1
                style={{
                  fontSize: `${fontSize * 0.72}vw`,
                }}
                className="font-semibold leading-[1.85vh]"
              >
                {heading}
              </h1>
              <p
                style={{
                  fontSize: `${fontSize * 0.72}vw`,
                }}
                className="leading-[1.85vh] text-torus-text-opacity-50"
              >
                {subHeading}
              </p>
            </div>
            {formData.map(({ type, name, label, readOnly }) => (
              <div key={name} >
                {type == "file" && (
                  <FileTrigger
                    acceptedFileTypes={[
                      "image/png",
                      "image/jpeg",
                      "image/x-icon",
                    ]}
                    onSelect={(e) => e && handleFileSelect(e, "profile")}
                  >
                    <Button
                      id="previewImagebtnprofileforacc"
                      className={
                        "outline-none flex cursor-pointer items-center justify-center rounded-full w-[8.1vw] h-[8.1vw]"
                      }
                    >
                      <ImageOrFallback
                        htmlElement={
                          <span className="flex cursor-pointer items-center justify-center w-[8.1vw] h-[8.1vw] rounded-full bg-torus-bg-card">
                            <CameraIcon fill={`var(--torus-text)`} />
                          </span>
                        }
                        refetch={isImgRendering}
                        src={
                          selectedFile
                            ? URL.createObjectURL(selectedFile)
                            : newUser.profile
                        }
                        isCDNURL={selectedFile ? false : true}
                        className="w-[10vw] h-[10vw] rounded-full object-cover"
                      />
                    </Button>
                  </FileTrigger>
                )}
                {type == "text" && (
                  <Input
                    type={name == "accessExpires" ? "date" : "text"}
                    placeholder={label}
                    autoComplete="off"
                    readOnly={readOnly}
                    name={name}
                    style={{
                      fontSize: `${fontSize * 0.83}vw`,
                    }}
                    className={`outline-none ${name == "accessExpires" || name == "loginId" ? "w-[20.88vw]" : "w-[10.18vw]"} px-[0.58vw] rounded-lg py-[1.24vh] leading-[2.22vh] bg-torus-bg-card text-torus-text border-torus-border-line`}
                    onChange={handleInputChange}
                    min={
                      name === "accessExpires"
                        ? new Date().toISOString().split("T")[0]
                        : undefined
                    }
                    value={
                      isEdit && name == "domain"
                        ? "torus.tech"
                        : readOnly && name == "domain"
                          ? "torus.tech"
                          : isEdit && name == "email"
                            ? (newUser[name]?.split("@")?.[0] ?? "")
                            : (newUser[name] ?? "")
                    }
                  />
                )}

                {type == "dropdown" && (
                  <TorusDropDown
                    items={userRoles}
                    selected={
                      newUser[name]
                        ? new Set([newUser[name]])
                        : undefined
                    }
                    setSelected={(keys) => {
                      const selectedKey = Array.from(keys)[0];

                      handleInputChange({
                        target: {
                          name,
                          value: selectedKey,
                        },
                      });
                    }}
                    selectionMode="single"
                    title={
                      <div className="text-torus-md w-full flex justify-between gap-1 items-center whitespace-nowrap text-torus-text">
                        {
                          newUser[name]
                            ? userRoles.find(
                              (role: any) => role.key === newUser[name]
                            )?.label
                            : <span>Select role from the list</span>
                        }
                        <IoIosArrowDown
                          size={18}
                          className="text-torus-text-opacity-50"
                        />
                      </div>
                    }
                    fontStyle="w-full"
                    classNames={{
                      buttonClassName: `
        w-[20.88vw] flex items-center justify-between 
        bg-torus-bg-card border border-torus-border-line 
        rounded-md px-1.5 py-2 text-torus-md text-torus-text
      `,
                      popoverClassName: "mt-1 bg-torus-bg",
                      labelClassname: "pb-2 text-torus-text text-[0.65vw]",
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        ))}
      </div>

      <hr className="w-full border-torus-text-opacity-15" />

      <div className="flex gap-[0.58vw] w-full justify-end px-[0.58vw] py-[1.24vh]">
        <Button
          onPress={handleCloseModal}
          style={{
            fontSize: `${fontSize * 0.83}vw`,
          }}
          className={`outline-none leading-[2.22vh] px-[1.17vw] py-[1.24vh] rounded-md bg-torus-bg-card text-torus-text`}
        >
          Cancel
        </Button>
        <Button
          onPress={() => handleAddUser("profile")}
          style={{
            fontSize: `${fontSize * 0.83}vw`,
            backgroundColor: accentColor,
            color: getTextColorForBackground(accentColor),
          }}
          className={`outline-none leading-[2.22vh] px-[1.46vw] py-[1.24vh] rounded-md disabled:opacity-50`}
          isDisabled={
            userDataPostMutation.isPending || userDataUploadMutation.isPending
          }
        >
          Save
        </Button>
      </div>
    </div>
  );
};

export default UserModal;
