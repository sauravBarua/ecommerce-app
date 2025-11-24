"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  showFirstLast?: boolean;
  maxVisiblePages?: number;
  size?: "sm" | "default" | "lg";
  variant?: "default" | "outline" | "ghost";
  className?: string;
  disabled?: boolean;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  showFirstLast = false,
  maxVisiblePages = 5,
  size = "sm",
  variant = "outline",
  className = "",
  disabled = false,
}) => {
  // Don't render pagination if there's only one page or no pages
  if (totalPages <= 1) {
    return null;
  }

  // Calculate visible page range
  const getVisiblePages = () => {
    const pages: (number | string)[] = [];

    // If total pages is less than or equal to maxVisiblePages, show all
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
      return pages;
    }

    // Calculate start and end of visible range
    const halfVisible = Math.floor(maxVisiblePages / 2);
    let start = Math.max(1, currentPage - halfVisible);
    let end = Math.min(totalPages, start + maxVisiblePages - 1);

    // Adjust start if we're near the end
    if (end - start + 1 < maxVisiblePages) {
      start = Math.max(1, end - maxVisiblePages + 1);
    }

    // Add first page and ellipsis if needed
    if (start > 1) {
      pages.push(1);
      if (start > 2) {
        pages.push("...");
      }
    }

    // Add visible pages
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    // Add ellipsis and last page if needed
    if (end < totalPages) {
      if (end < totalPages - 1) {
        pages.push("...");
      }
      pages.push(totalPages);
    }

    return pages;
  };

  const visiblePages = getVisiblePages();

  const handlePageClick = (page: number) => {
    if (disabled || page === currentPage || page < 1 || page > totalPages) {
      return;
    }
    onPageChange(page);
  };

  const getPreviousPage = () => Math.max(1, currentPage - 1);
  const getNextPage = () => Math.min(totalPages, currentPage + 1);

  return (
    <div className={`flex justify-center items-center space-x-1 ${className}`}>
      {/* First Page Button */}
      {showFirstLast && currentPage > 1 && (
        <Button
          variant={variant}
          size={size}
          onClick={() => handlePageClick(1)}
          disabled={disabled || currentPage === 1}
          className="disabled:opacity-50"
          aria-label="Go to first page"
        >
          First
        </Button>
      )}

      {/* Previous Button */}
      <Button
        variant={variant}
        size={size}
        onClick={() => handlePageClick(getPreviousPage())}
        disabled={disabled || currentPage === 1}
        className="disabled:opacity-50"
        aria-label="Go to previous page"
      >
        <ChevronLeft className="h-4 w-4" />
        <span className="hidden sm:inline ml-1">Previous</span>
      </Button>

      {/* Page Numbers */}
      <div className="flex space-x-1">
        {visiblePages.map((page, index) => {
          if (page === "...") {
            return (
              <span
                key={`ellipsis-${index}`}
                className="px-3 py-2 text-gray-500 select-none"
                aria-label="More pages"
              >
                ...
              </span>
            );
          }

          const pageNumber = page as number;
          const isCurrentPage = pageNumber === currentPage;

          return (
            <Button
              key={pageNumber}
              variant={isCurrentPage ? "default" : variant}
              size={size}
              onClick={() => handlePageClick(pageNumber)}
              disabled={disabled}
              className={`min-w-[2.5rem] ${
                isCurrentPage
                  ? "bg-gray-900 text-white hover:bg-gray-800"
                  : "hover:bg-gray-900 hover:text-white"
              } ${disabled ? "opacity-50" : ""}`}
              aria-label={`Go to page ${pageNumber}`}
              aria-current={isCurrentPage ? "page" : undefined}
            >
              {pageNumber}
            </Button>
          );
        })}
      </div>

      {/* Next Button */}
      <Button
        variant={variant}
        size={size}
        onClick={() => handlePageClick(getNextPage())}
        disabled={disabled || currentPage === totalPages}
        className="disabled:opacity-50"
        aria-label="Go to next page"
      >
        <span className="hidden sm:inline mr-1">Next</span>
        <ChevronRight className="h-4 w-4" />
      </Button>

      {/* Last Page Button */}
      {showFirstLast && currentPage < totalPages && (
        <Button
          variant={variant}
          size={size}
          onClick={() => handlePageClick(totalPages)}
          disabled={disabled || currentPage === totalPages}
          className="disabled:opacity-50"
          aria-label="Go to last page"
        >
          Last
        </Button>
      )}
    </div>
  );
};

// Hook for pagination logic
export const usePagination = (
  totalItems: number,
  itemsPerPage: number = 10,
  initialPage: number = 1
) => {
  const [currentPage, setCurrentPage] = React.useState(initialPage);

  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Reset to first page when totalItems changes
  React.useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [totalItems, totalPages, currentPage]);

  return {
    currentPage,
    totalPages,
    startIndex,
    endIndex,
    handlePageChange,
    setCurrentPage,
    hasNextPage: currentPage < totalPages,
    hasPrevPage: currentPage > 1,
  };
};

export default Pagination;
