import React, { useState } from "react";
import { Button } from "react-aria-components";
import IconsSelector from "./IconsSelector";
import IconPacksSelector from "./IconPacksSelector";
import { HandleUpdateJsonType } from "@/lib/types/builderTypes";
import { useAppearanceStore } from "@/lib/store/appearance";
import { useImageIconsQuery } from "@/lib/query/builder.query";
import { Toast } from "@/components/Toast";
import { AxiosService } from "@/lib/utils/axiosService";
import { getCookie } from "@/lib/utils/cookiemgmt";
import { UploadIcon } from "../BuilderSVGApplication";
import { Multiply } from "@/app/[tenant]/constants/SVGApplications";
import { getTextColorForBackground } from "@/lib/utils/utility";
import Loader from "@/components/torusLoader/LoaderComponent";
import { useTenant } from "@/app/[tenant]/TenantProvider";

interface IconSelectionModalProps {
  iconSelection: null | string;
  setIconSelection: React.Dispatch<React.SetStateAction<null | string>>;
  handleUpdateMenuItem: HandleUpdateJsonType;
  selectedNodeIcon?: string
  closeIconModal?: () => void
}

const IconSelectionModal = ({
  iconSelection,
  setIconSelection,
  handleUpdateMenuItem,
  selectedNodeIcon,
  closeIconModal
}: IconSelectionModalProps) => {
  const { fontSize } = useAppearanceStore();
  const [selectedIconPack, setSelectedIconPack] = useState<string>("default");
  const [uploadIconModal, setUploadIconModal] = useState<boolean>(false);
  const tenant = useTenant();
  const path =
    selectedIconPack === "default"
      ? `9.1/resources/icons`
      : `9.1/${tenant}/resources/images`;
  const headers = {
    bucket: "torus",
    path: path,
    type: "img",
  };
  const { data: iconList, refetch, isFetching } = useImageIconsQuery(headers);
  const [selectedImage, setSelectedImage] = useState<File[] | null>(null);
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(selectedNodeIcon ? selectedNodeIcon : null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const handleSaveButtonClick = async () => {
    setLoading(true);
    if (uploadIconModal) {
      if (!selectedImage) return;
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
          (item) => item === true
        ).length;
        Toast("error", `Uploaded Images ${trueCount}/${selectedImage?.length}`);
        setLoading(false);
      }
      setUploadIconModal(false);
      setSelectedImage(null);
      setLoading(false);
      refetch();
      closeIconModal?.()
    } else {
      try {
          handleUpdateMenuItem(`${iconSelection}.icon`, selectedImageUrl ? selectedImageUrl : undefined);
          setIconSelection(null);
          closeIconModal?.()
          setLoading(false);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    }
  };

  const handleUploads = async (file: any, filename?: string) => {
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("bucketFolderame", "torus");
      data.append("folderPath", `9.1/${tenant}/resources/images`);

      if (file) {
        const res = await AxiosService.post(`${tenant}/users/upload`, data, {
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            "Content-Type": "multipart/form-data",
            filename: file.name ? file.name.replace(/\.[^/.]+$/, "") : filename,
          },
          validateStatus: (status) => status < 502,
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

  return (
    <div
      style={{ borderColor: "var(--torus-border)" }}
      className="flex flex-col w-[64.79vw] h-[81.01vh] border rounded-md"
    >
      <div className="flex justify-between items-center p-[0.87vw]">
        <h1
          style={{
            color: "var(--torus-text)",
            fontSize: `${fontSize * 0.93}vw`,
          }}
          className="flex gap-[0.3vw] items-center font-semibold leading-[2.22vh]"
        >
          <UploadIcon fill={"var(--torus-text)"} /> Upload Icon
        </h1>
        <Button onPress={() => {setIconSelection(null); closeIconModal?.()}} className="outline-none">
          <Multiply width="1vw" height="1vw" fill={"var(--torus-text)"} />
        </Button>
      </div>

      <hr
        style={{ backgroundColor: "var(--torus-text-opacity-15)" }}
        className="w-full"
      />

      <div className="flex h-[66.75vh]">
        <div className="flex flex-col w-[13.69vw] p-[0.87vw]">
          <IconPacksSelector
            selectedIconPack={selectedIconPack}
            setSelectedIconPack={setSelectedIconPack}
            setUploadIconModal={setUploadIconModal}
            setSelectedImage={setSelectedImage}
            setSelectedImageUrl={setSelectedImageUrl}
          />
        </div>

        <hr
          style={{ backgroundColor: "var(--torus-text-opacity-15)" }}
          className="h-[66.75vh] w-[0.1vw]"
        />

        <div className="flex flex-col w-[51.09vw] p-[0.87vw]">
          <IconsSelector
            selectedIconPack={selectedIconPack}
            uploadIconModal={uploadIconModal}
            setUploadIconModal={setUploadIconModal}
            selectedImage={selectedImage}
            setSelectedImage={setSelectedImage}
            selectedImageUrl={selectedImageUrl}
            setSelectedImageUrl={setSelectedImageUrl}
            iconList={iconList}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            isLoading={isFetching}
          />
        </div>
      </div>

      <hr
        style={{ backgroundColor: "var(--torus-text-opacity-15)" }}
        className="w-full"
      />

      <div className="flex w-full pt-[1.87vh] items-center justify-end gap-[0.5vw] pr-[0.87vw]">
        <Button
          style={{
            color: "var(--torus-text)",
            backgroundColor: "var(--torus-bg-card)",
            fontSize: `${fontSize * 1}vw`,
          }}
          className={`outline-none leading-[1.85vh] px-[0.8vw] py-[1vh] rounded-md ${uploadIconModal ? "hidden" : ""}`}
          onPress={() => {setIconSelection(null); closeIconModal?.()}}
        >
          Cancel
        </Button>
        <Button
          style={{
            backgroundColor: "var(--torus-accent-color)",
            fontSize: `${fontSize * 1}vw`,
            color: `${getTextColorForBackground("var(--torus-accent-color)")}`,
          }}
          className={`outline-none leading-[1.85vh] px-[1vw] py-[1vh] rounded-md`}
          onPress={handleSaveButtonClick}
          isDisabled={uploadIconModal && !selectedImage}
        >
          {loading ? (
            <Loader
              className="w-[2vw] h-[2vh]"
              accentColor={getTextColorForBackground("var(--torus-accent-color)")}
            />
          ) : uploadIconModal ? (
            "Confirm Upload"
          ) : (
            "Save"
          )}
        </Button>
      </div>
    </div>
  );
};

export default IconSelectionModal;
