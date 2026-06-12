import React, { useState } from "react";
import { Button, Input } from "react-aria-components";
import Image from "next/image";
import { useAppearanceStore } from "@/lib/store/appearance";
import { CloudIcon, UploadIcon } from "../BuilderSVGApplication";
import { SearchIcon } from "@/app/[tenant]/constants/SVGApplications";
import { getCdnImage, getTextColorForBackground } from "@/lib/utils/utility";
import Loader from "@/components/torusLoader/LoaderComponent";

interface IconPacksSelectorProps {
  selectedIconPack: string;
  uploadIconModal: boolean;
  setUploadIconModal: React.Dispatch<React.SetStateAction<boolean>>;
  selectedImage: File[] | null;
  setSelectedImage: React.Dispatch<React.SetStateAction<File[] | null>>;
  selectedImageUrl?: string | null;
  setSelectedImageUrl?: React.Dispatch<React.SetStateAction<string | null>>;
  iconList: Array<string>;
  isControlCenter?: boolean;
  selectedImageUrls?: Set<string>;
  setSelectedImageUrls?: React.Dispatch<React.SetStateAction<Set<string>>>;
  searchTerm: string;
  setSearchTerm: React.Dispatch<React.SetStateAction<string>>;
  isLoading: boolean;
}

const IconsSelector = ({
  selectedIconPack,
  uploadIconModal,
  setUploadIconModal,
  selectedImage,
  setSelectedImage,
  iconList,
  selectedImageUrl,
  setSelectedImageUrl,
  isControlCenter,
  selectedImageUrls,
  setSelectedImageUrls,
  searchTerm,
  setSearchTerm,
  isLoading,
}: IconPacksSelectorProps) => {
  const { fontSize, theme } = useAppearanceStore();
  const [dragOver, setDragOver] = useState(false);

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

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedImage(Array.from(e.target.files));
    }
  };

  const toggleSelection = (url: string) => {
    if (isControlCenter && selectedIconPack === "myIcons") {
      setSelectedImageUrls?.((prevSelected) => {
        const newSelected = new Set(prevSelected);
        if (newSelected.has(url)) {
          newSelected.delete(url);
        } else {
          newSelected.add(url);
        }
        return newSelected;
      });
    } else {
      if(selectedImageUrl === url){
        setSelectedImageUrl?.(null);
      } else {
        setSelectedImageUrl?.(url);
      }
    }
  };

  return (
    <div className="flex flex-col gap-[1.87vh] w-full h-full">
      {uploadIconModal ? (
        <div
          onDragOver={(e) => handleDragOver(e)}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e)}
          className={`flex flex-col h-full px-[1.46vw] py-[1.24vh] border-4 border-dashed rounded-lg cursor-pointer overflow-y-auto scrollbar-hide`}
        >
          <div
            className={`gap-[1.87vh] ${!selectedImage ? "flex flex-col justify-center items-center h-full" : !isControlCenter && selectedIconPack === "myIcons" ? "grid grid-cols-4" : "grid grid-cols-6"}`}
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
                onClick={() => document.getElementById("file-upload")?.click()}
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
        <div className="flex flex-col w-full h-full gap-[1.87vh] overflow-y-auto">
          <div className="flex gap-[0.58vw] items-center">
            {isControlCenter && (
              <span
                style={{
                  color: "var(--torus-text)",
                  fontSize: `${fontSize * 1.25}vw`,
                }}
                className="flex font-semibold leading-[1.85vh]"
              >
                {iconList && iconList?.length <= 1
                  ? `${iconList?.length} Item`
                  : iconList?.length > 0
                    ? `${iconList?.length} Items`
                    : ""}
              </span>
            )}
            {!isControlCenter && (
              <div
                style={{
                  backgroundColor: "var(--torus-bg-card)",
                  borderColor: "var(--torus-text-opacity-15)",
                  fontSize: `${fontSize * 0.72}vw`,
                }}
                className="flex gap-[.5vw] w-[47vw] items-center rounded-md border px-[1vw] py-[1vh]"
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
                  onFocus={(e) => (e.target.style.borderColor = "var(--torus-accent-color)")}
                  onBlur={(e) =>
                    (e.target.style.borderColor = "textOpacity/15")
                  }
                  className={`w-full focus:outline-none`}
                  style={{
                    backgroundColor: "var(--torus-bg-card)",
                    color: "var(--torus-text)",
                  }}
                />
              </div>
            )}
            {selectedIconPack === "myIcons" &&
              typeof setUploadIconModal == "function" && (
                <Button
                  onPress={() => setUploadIconModal(true)}
                  style={{ backgroundColor: "var(--torus-accent-color)" }}
                  className={`outline-none px-[0.29vw] py-[0.6vh] rounded-md ${isControlCenter ? "hidden" : ""}`}
                >
                  <UploadIcon fill={getTextColorForBackground("var(--torus-accent-color)")} />
                </Button>
              )}
          </div>

          <div
            className={`${
              selectedIconPack === "myIcons" &&
              iconList &&
              iconList.length === 0
                ? "flex justify-center w-full h-full items-center"
                : !isControlCenter && selectedIconPack === "myIcons"
                  ? "grid grid-cols-4"
                  : isControlCenter && selectedIconPack === "default"
                    ? "grid grid-cols-8"
                    : "grid grid-cols-7"
            } overflow-y-auto scrollbar-hide`}
          >
            {selectedIconPack === "myIcons" &&
            iconList &&
            iconList.length === 0 ? (
              <h3
                style={{
                  color: "var(--torus-text)",
                  fontSize: `${fontSize * 0.83}vw`,
                }}
                className="leading-[1.24vh] font-semibold"
              >
                Images Not Found
              </h3>
            ) : isLoading ? (
              <div
                className={`flex justify-center items-center ${isControlCenter ? "w-[70vw] h-[78vh]" : "w-[50vw] h-[60vh]"}`}
              >
                <Loader accentColor={"var(--torus-accent-color)"} />
              </div>
            ) : (
              iconList &&
              iconList
                .filter((url: string) =>
                  url
                    .substring(url.lastIndexOf("/"))
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase())
                )
                .map((url: string, index: number) => (
                  <Button
                    key={`${url}-${index}`}
                    className={`${selectedIconPack === "myIcons" ? "w-[10vw] h-[8.5vw]" : "w-[5vw] h-[5vw]"} p-[0.5vw] outline-none relative flex justify-center items-center`}
                    onPress={() => toggleSelection(url)}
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
                            isControlCenter && selectedIconPack === "myIcons"
                              ? selectedImageUrls?.has(url)
                                ? "var(--torus-accent-color)"
                                : "transparent"
                              : selectedIconPack === "myIcons" &&
                                  selectedImageUrl === url
                                ? "var(--torus-accent-color)"
                                : selectedIconPack === "default" &&
                                    selectedImageUrl === url
                                  ? "#74b5ff"
                                  : "transparent",
                          filter:
                            selectedIconPack === "default" &&
                            (theme["name"] === "Midnight" ||
                              theme["name"] === "Eclipse")
                              ? "invert(1) sepia(1) hue-rotate(180deg) saturate(3)"
                              : "",
                        }}
                      />
                      {((selectedIconPack === "myIcons" &&
                        selectedImageUrl === url) ||
                        selectedImageUrls?.has(url)) && (
                        <input
                          type="checkbox"
                          readOnly
                          checked={true}
                          className="absolute bottom-[5%] right-[5%] w-[1vw] h-[1vw] outline-none cursor-pointer transition-all fade-in duration-700 rounded-lg"
                          style={{
                            backgroundColor: theme["bg"],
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
        </div>
      )}
    </div>
  );
};

export default IconsSelector;
