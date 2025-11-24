"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useGetAllProductsQuery } from "@/redux/api/productApi";
import { IProduct } from "@/types/product";
import { ProductCart } from "@/components/Shared/ProductCart";

const LaptopSection = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isClient, setIsClient] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Handle hydration and mounting
  useEffect(() => {
    setIsClient(true);
    setIsMounted(true);
  }, []);

  // Fetch products - get all products and filter on client side
  const {
    data: productData,
    isLoading,
    error,
  } = useGetAllProductsQuery(
    {
      limit: 20, // Get more products to increase chance of finding laptops
    },
    {
      skip: !isClient || !isMounted, // Skip the query until client-side hydration is complete
    }
  );

  // Don't render anything until component is properly mounted
  if (!isMounted) {
    return (
      <section
        id="laptop-products"
        className="py-16 lg:py-24 w-full"
        style={{ backgroundColor: "#F3F3F3" }}
      >
        <div className="w-[80%] mx-auto px-4">
          <div className="flex justify-center items-center py-12">
            <div className="text-lg text-gray-600">
              Loading Laptop products...
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Get products from API response or use empty array with safe fallbacks
  const allProducts = productData?.products || [];

  // Add console log for LaptopSection data
  console.log("LaptopSection - API Response:", {
    isLoading,
    error,
    totalProducts: allProducts.length,
    productData,
    allProducts,
  });

  // Filter products for Laptop category on the client side with error handling
  const products = allProducts.filter((product) => {
    try {
      // Ensure product exists and has required properties
      if (!product || typeof product !== "object") {
        return false;
      }

      // Check category using the actual API structure
      const categorySlug = product.categories?.slug?.toLowerCase();
      const categoryName = product.categories?.name?.toLowerCase();

      // Match Laptop category
      return (
        categorySlug === "laptop" ||
        categoryName === "laptop" ||
        categoryName?.includes("macbook") ||
        categoryName?.includes("computer")
      );
    } catch (error) {
      console.error("LaptopSection - Filter error:", error);
      return false;
    }
  });

  // Add console log for filtered products
  console.log("LaptopSection - Filtered Products:", {
    filteredCount: products.length,
    products: products.map((p) => ({
      id: p.id,
      name: p.name,
      categorySlug: p.categories?.slug,
      categoryName: p.categories?.name,
    })),
  });

  const productsPerPage = 4; // Match with grid-cols-4
  const maxIndex = Math.max(0, products.length - productsPerPage);

  const nextProducts = () => {
    setCurrentIndex((prev) => {
      const newIndex = Math.min(prev + productsPerPage, maxIndex);
      return newIndex;
    });
  };

  const prevProducts = () => {
    setCurrentIndex((prev) => {
      const newIndex = Math.max(prev - productsPerPage, 0);
      return newIndex;
    });
  };

  const visibleProducts = products.slice(
    currentIndex,
    currentIndex + productsPerPage
  );

  // Debug info
  console.log("Laptop Navigation Debug:", {
    totalProducts: products.length,
    productsPerPage,
    currentIndex,
    maxIndex,
    visibleProductsCount: visibleProducts.length,
    showArrows: products.length > productsPerPage,
  });

  // Note: Product rendering is now handled by the reusable ProductCard component
  return (
    <section
      id="laptop-products"
      className="py-16 lg:py-24 w-full"
      style={{ backgroundColor: "#F3F3F3" }}
    >
      <div className="w-[80%] mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 uppercase mb-4 sm:mb-0">
            Laptop Products
          </h2>{" "}
          <Link href="/products?category=laptop">
            <Button variant="outline" className="uppercase font-medium">
              View All Laptops
            </Button>
          </Link>
        </div>

        {/* Products Grid */}
        <div className="relative overflow-hidden">
          {!isClient || isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="text-lg text-gray-600">
                Loading Laptop products...
              </div>
            </div>
          ) : products.length === 0 ? (
            <div className="flex justify-center items-center py-12">
              <div className="text-lg text-gray-600">
                No Laptop products available.
                {allProducts.length > 0 && (
                  <div className="text-sm text-gray-500 mt-2">
                    Found {allProducts.length} total products, but none match
                    &quot;Laptop&quot; category.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {visibleProducts.map((product, index) => (
                <ProductCart
                  key={product.id}
                  product={product}
                  priority={currentIndex + index < 3} // Add priority for first few images
                  variant="default"
                  showCategory={false}
                  showRating={true}
                  showBadges={true}
                  className="h-full"
                />
              ))}
            </div>
          )}

          {/* Navigation Arrows */}
          {isClient && products.length > productsPerPage && (
            <>
              <button
                onClick={prevProducts}
                disabled={currentIndex === 0}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 p-3 bg-white shadow-xl rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-all duration-200 border border-gray-200"
                aria-label="Previous products"
                type="button"
              >
                <ChevronLeft className="h-6 w-6 text-gray-700" />
              </button>

              <button
                onClick={nextProducts}
                disabled={currentIndex >= maxIndex}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 p-3 bg-white shadow-xl rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-all duration-200 border border-gray-200"
                aria-label="Next products"
                type="button"
              >
                <ChevronRight className="h-6 w-6 text-gray-700" />
              </button>
            </>
          )}
        </div>

        {/* Pagination Dots */}
        {isClient && products.length > productsPerPage && (
          <div className="flex justify-center mt-8 space-x-2">
            {Array.from({
              length: Math.ceil(products.length / productsPerPage),
            }).map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index * productsPerPage)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  Math.floor(currentIndex / productsPerPage) === index
                    ? "bg-gray-900"
                    : "bg-gray-300"
                }`}
                aria-label={`Go to page ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default LaptopSection;
