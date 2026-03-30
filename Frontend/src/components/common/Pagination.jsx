import React, { useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MoreHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const DEFAULT_PAGE_SIZE_OPTIONS = [5, 10, 20, 50, 100];

const Pagination = ({
  currentPage,
  totalPages,
  totalItems = 0,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  itemLabel = "items",
  showInfo = true,
  showPageSizeSelector = true,
  siblingCount = 1,
}) => {
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const handlePageSizeChange = (e) => {
    const newPageSize = parseInt(e.target.value, 10);
    onPageSizeChange?.(newPageSize);
  };

  const pageNumbers = useMemo(() => {
    if (totalItems === 0) return [];
    const pages = [];

    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - siblingCount &&
          i <= currentPage + siblingCount)
      ) {
        pages.push(i);
      } else if (
        i === currentPage - siblingCount - 1 ||
        i === currentPage + siblingCount + 1
      ) {
        pages.push("...");
      }
    }

    return pages.filter(
      (item, index, arr) =>
        !(item === "..." && arr[index - 1] === "...")
    );
  }, [currentPage, totalPages, siblingCount, totalItems]);

  if (totalItems === 0) return null;

  const handlePageClick = (pageNum) => {
    if (pageNum !== currentPage && pageNum !== "...") {
      onPageChange(pageNum);
    }
  };

  const baseButtonClass =
    "min-w-9 transition-colors duration-200";

  const hoverClass =
    "bg-card border-border text-muted-foreground " +
    "hover:border-primary hover:text-primary hover:bg-primary/10";

  return (
    <div className="flex flex-col md:flex-row justify-between items-center gap-4 p-4 border-t border-border bg-background w-full transition-colors">

      {/* Left side */}
      <div className="flex items-center gap-4">
        {showPageSizeSelector && onPageSizeChange && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-400 hidden sm:inline">Show</span>
            <select
              value={pageSize}
              onChange={handlePageSizeChange}
              className="bg-card border border-border text-foreground text-sm rounded-md px-2 py-1.5 focus:ring-primary focus:border-primary hover:border-primary transition-colors cursor-pointer"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
            <span className="text-sm text-slate-400 hidden sm:inline">per page</span>
          </div>
        )}

        {showInfo && (
          <div className="text-sm text-slate-400 hidden md:block">
            Showing{" "}
            <span className="font-semibold text-primary">
              {startItem}
            </span>{" "}
            -{" "}
            <span className="font-semibold text-primary">
              {endItem}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-primary">
              {totalItems}
            </span>{" "}
            {itemLabel}
          </div>
        )}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          className={`${baseButtonClass} ${hoverClass}`}
        >
          <ChevronsLeft size={16} />
        </Button>

        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`${baseButtonClass} ${hoverClass}`}
        >
          <ChevronLeft size={16} />
        </Button>

        {/* Page Numbers */}
        <div className="hidden sm:flex items-center gap-1 px-1">
          {pageNumbers.map((pageNum, index) =>
            pageNum === "..." ? (
              <span
                key={`dots-${index}`}
                className="flex items-center justify-center w-9 h-9 text-muted-foreground"
              >
                <MoreHorizontal size={16} />
              </span>
            ) : (
              <Button
                key={pageNum}
                variant="outline"
                size="sm"
                onClick={() => handlePageClick(pageNum)}
                className={
                  pageNum === currentPage
                    ? "min-w-9 font-bold border-primary text-primary bg-primary/10 shadow-md"
                    : `${baseButtonClass} ${hoverClass}`
                }
              >
                {pageNum}
              </Button>
            )
          )}
        </div>

        {/* Mobile Page Indicator */}
        <span className="flex sm:hidden items-center px-2 text-sm text-slate-400">
          <span className="text-blue-400 font-semibold">{currentPage}</span>
          <span className="mx-1">/</span>
          <span>{totalPages}</span>
        </span>

        {/* Next Page */}
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`${baseButtonClass} ${hoverClass}`}
        >
          <ChevronRight size={16} />
        </Button>

        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          className={`${baseButtonClass} ${hoverClass}`}
        >
          <ChevronsRight size={16} />
        </Button>
      </div>
    </div>
  );
};

export default Pagination;