import React, { CSSProperties, useEffect, useState } from "react";
import Image from "next/image";
import { getCdnImage } from "@/lib/utils/utility";

interface ImageOrFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  
  htmlElement: React.ReactElement;
  isCDNURL?: boolean;
  refetch?: boolean;
}

export const ImageOrFallback: React.FC<ImageOrFallbackProps> = ({
  htmlElement,
  refetch,
  src,
  className,
  style,
  alt,
  isCDNURL = true,
  ...props
}) => {
  const [isImgValid, setIsImgValid] = useState(true);

  useEffect(() => {
    setIsImgValid(true);
  }, [refetch]);

  return (
    src &&
      isImgValid ? (
      <Image
        src={isCDNURL ? getCdnImage(src as string) : src as string}
        alt={src as string}
        className={
          className ?? "h-[17.47vh] rounded-t-lg w-[40vw] object-cover"
        }
        onError={() => setIsImgValid(false)}
        width={100}
        height={100}
        style={(style ?? {}) as CSSProperties as any}
      />
    ) : (
      htmlElement
    )
  );
};


