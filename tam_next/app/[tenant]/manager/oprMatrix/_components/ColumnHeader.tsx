import {
  Multiply,
} from "@/app/[tenant]/constants/SVGApplications";
import { useAppearanceStore } from "@/lib/store/appearance";
import { getTextColorForBackground } from "@/lib/utils/utility";
import {
  Button,
  Dialog,
  DialogTrigger,
  Input,
  Modal,
  ModalOverlay,
} from "react-aria-components";
import { BiPlus, BiSearch } from "react-icons/bi";

interface ColumnHeaderProps {
  title: string;
  searchKey: string;
  isSearchOpen: string;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  setIsSearchOpen: (key: string) => void;
  showAddButton?: boolean;
  isAddDisabled?: boolean;
  addModalContent?: (close: () => void) => React.ReactNode;
}

const ColumnHeader: React.FC<ColumnHeaderProps> = ({
  title,
  searchKey,
  isSearchOpen,
  searchTerm,
  setSearchTerm,
  setIsSearchOpen,
  showAddButton = true,
  isAddDisabled = false,
  addModalContent,
}) => {
  const { accentColor , theme , fontSize } = useAppearanceStore();

  return (
    <div className="flex justify-between items-center w-full bg-torus-bg-card px-[.5vw] py-[1vh] border border-torus-border">
      <h1 style={{ fontSize: `${fontSize * 0.8}vw` }} className="font-semibold">
        {title}
      </h1>
      <div>
        {isSearchOpen === searchKey ? (
          <div className="flex gap-[.5vw] w-[8vw]">
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search..."
              onFocus={(e) => (e.target.style.borderColor = accentColor)}
              onBlur={(e) =>
                (e.target.style.borderColor = theme["textOpacity/15"])
              }
              className={`w-full focus:outline-none bg-torus-bg text-torus-text text-sm px-[.5vw] py-[.2vh] rounded-xl border border-torus-border`}
            />
            <Button
              className={"outline-none"}
              onPress={() => setIsSearchOpen("")}
            >
              <Multiply height=".7vw" width=".7vw" fill={theme["text"]} />
            </Button>
          </div>
        ) : (
          <div className="flex gap-[.5vw]">
            {showAddButton && addModalContent && (
              <DialogTrigger>
              {title !== "Organization" &&  <Button
                  style={{ backgroundColor: accentColor }}
                  className={
                    "outline-none rounded-sm px-[.20vw] py-[.3vh] disabled:opacity-50"
                  }
                  isDisabled={isAddDisabled}
                >
                  <BiPlus
                    height=".8vw"
                    width=".8vw"
                    fill={getTextColorForBackground(accentColor)}
                  />
                </Button>}
                <ModalOverlay
                  className={`fixed z-[100] top-0 left-0 w-screen h-screen bg-black/45 flex items-center justify-center outline-none`}
                >
                  <Modal isDismissable className={`outline-none`}>
                    <Dialog
                      className={`rounded-lg outline-none bg-torus-bg text-torus-text`}
                    >
                      {({ close }) => addModalContent(close)}
                    </Dialog>
                  </Modal>
                </ModalOverlay>
              </DialogTrigger>
            )}
            <Button
              onPress={() => setIsSearchOpen(searchKey)}
              className={"outline-none disabled:opacity-50"}
              isDisabled={isAddDisabled && searchKey !== "org"}
            >
              <BiSearch height=".8vw" width=".8vw" fill={theme["text"]} />
            </Button>
          </div>
        )}
      </div>
    </div>

   
  );
};

export default ColumnHeader;
