import { useAppearanceStore } from "@/lib/store/appearance";
import React from "react";
import { Button } from "react-aria-components";
import { AppAppearanceIcon } from "../BuilderSVGApplication";

interface IconPacksSelectorProps {
  selectedIconPack: string;
  setSelectedIconPack: React.Dispatch<React.SetStateAction<string>>;
  setUploadIconModal: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedImage: React.Dispatch<React.SetStateAction<File[] | null>>;
  setSelectedImageUrls?: React.Dispatch<React.SetStateAction<Set<string>>>;
  setSelectedImageUrl?: React.Dispatch<React.SetStateAction<string | null>>;
}

const IconPacksSelector = ({
  selectedIconPack,
  setSelectedIconPack,
  setUploadIconModal,
  setSelectedImage,
  setSelectedImageUrls,
  setSelectedImageUrl,
}: IconPacksSelectorProps) => {
  const { fontSize } = useAppearanceStore();
  const iconPacks = [
    {
      title: "Default Icons",
      code: "default",
      svg: (
        <AppAppearanceIcon
          fill={
            selectedIconPack === "default"
              ? "var(--torus-accent-color)"
              : "var(--torus-text)"
          }
        />
      ),
    },
    {
      title: "My Icons",
      code: "myIcons",
      svg: (
        <AppAppearanceIcon
          fill={
            selectedIconPack === "myIcons"
              ? "var(--torus-accent-color)"
              : "var(--torus-text)"
          }
        />
      ),
    },
  ];

  const handleButtonClick = (code: string) => {
    setUploadIconModal(false);
    setSelectedIconPack(code);
    setSelectedImage(null);
    setSelectedImageUrls?.(new Set());
  };

  return (
    <div className="iconPacks flex flex-col gap-[2.58vh] w-full h-full">
      <h1
        style={{ fontSize: `${fontSize * 0.75}vw`, color: "var(--torus-text)" }}
        className="font-semibold leading-[1.85vh]"
      >
        Icon Packs
      </h1>

      {iconPacks.map((item, index) => (
        <Button
          key={index}
          onPress={() => handleButtonClick(item.code)}
          style={{
            fontSize: `${fontSize * 0.8}vw`,
            color:
              selectedIconPack === item.code
                ? "var(--torus-accent-color)"
                : "var(--torus-text)",
          }}
          className="outline-none flex gap-[0.5vw] items-center leading-[1.66vh]"
        >
          {item.svg} {item.title}
        </Button>
      ))}
    </div>
  );
};

export default IconPacksSelector;
