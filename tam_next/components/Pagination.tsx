import { useAppearanceStore } from "@/lib/store/appearance";
import { hexWithOpacity } from "@/lib/utils/utility";
import { Button } from "react-aria-components";
import { BiLeftArrowAlt, BiRightArrowAlt } from "react-icons/bi";

export const Pagination = ({
  currentPage,
  totalPages,
  setCurrentPage,
}: {
  currentPage: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  totalPages: number;
}) => {
  const { accentColor, theme } = useAppearanceStore();

  const getPageNumbers = () => {
    const pageNumbers: (number | string)[] = [];
    const maxPagesAround = 1; // how many pages to show around currentPage

    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      const startPage = Math.max(currentPage - maxPagesAround, 2);
      const endPage = Math.min(currentPage + maxPagesAround, totalPages - 1);

      // Always show first page
      pageNumbers.push(1);

      // Add left ellipsis only if gap > 1
      if (startPage > 2) {
        pageNumbers.push("...");
      }

      // Add the middle range
      for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
      }

      // Add right ellipsis only if gap > 1
      if (endPage < totalPages - 1) {
        pageNumbers.push("...");
      }

      // Always show last page
      pageNumbers.push(totalPages);
    }

    return pageNumbers;
  };

  const handlePageChange = (page: any) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="w-full flex items-center justify-center gap-4 ">
      <Button
        className="px-[0.58vw] py-[0.29vw]  border rounded shadow flex items-center text-[0.72vw] gap-2 focus:outline-none text-torus-text border-torus-border cursor-pointer"
        onPress={() => handlePageChange(currentPage - 1)}
        isDisabled={currentPage === 1}
      >
        <BiLeftArrowAlt fill={theme["text"]} size={12} /> Previous
      </Button>
      <div className="flex gap-2">
        {getPageNumbers().map((page, index) => (
          <Button
            key={`${page}` + `${index}`}
            style={{
              color: page === currentPage ? accentColor : "#667085",
              backgroundColor:
                page === currentPage
                  ? hexWithOpacity(accentColor, 0.35)
                  : "transparent",
            }}
            className={`pagination-button text-[0.72vw] outline-none cursor-pointer ${
              page === currentPage && `px-[0.58vw] py-[0.29vw] rounded`
            }`}
            onPress={() => handlePageChange(page)}
          >
            {page}
          </Button>
        ))}
      </div>
      <Button
        className="px-[0.58vw] py-[0.29vw]  border rounded shadow flex items-center text-[0.72vw] gap-2 focus:outline-none aria-pressed:hidden text-torus-text border-torus-border cursor-pointer"
        onPress={() => handlePageChange(currentPage + 1)}
        isDisabled={currentPage === totalPages}
      >
        Next <BiRightArrowAlt fill={theme["text"]} size={12} />
      </Button>
    </div>
  );
};
