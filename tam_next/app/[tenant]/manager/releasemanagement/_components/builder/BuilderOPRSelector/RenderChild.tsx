import { cn } from "@/lib/utils/utility";
import { ReactNode } from "react";

const fontSize = 1;
const RenderChild = ({
  displayName,
  displayCode,
  codePrefix,
  isSelected,
  onClick,
  existsInContext = true,
  children,
}: {
  displayName: string;
  displayCode: string;
  codePrefix: string;
  isSelected: boolean;
  onClick: () => void;
  existsInContext: boolean;
  children?: ReactNode;
}) => {
  return (
    <div className="flex w-full flex-col gap-[1vh] rounded-md bg-torus-bg p-2">
      <div
        style={{
          fontSize: `${fontSize * 0.7}vw`,
        }}
        className={cn(
          'flex w-full items-center justify-between rounded-lg border border-torus-border bg-torus-bg px-[.5vw] py-[1vh] font-semibold text-torus-text hover:border-torus-accent-color hover:shadow',
          {
            'pr-[0.8vw]': !existsInContext,
            'border-torus-accent-color bg-torus-accent-color/10': isSelected,
          },
        )}
        onClick={() => existsInContext && onClick()}
        key={displayCode}
      >
        <div className="flex items-center gap-[0.5vw]">
          <div className="flex flex-col">
            <span>{displayName}</span>
            <span
              style={{
                fontSize: `${fontSize * 0.6}vw`,
              }}
              className="text-torus-text-opacity-50"
            >
              {displayCode.replace(codePrefix, '')}
            </span>
          </div>
        </div>
      </div>
      {children && <div>{children}</div>}
    </div>
  );
};

export default RenderChild;
