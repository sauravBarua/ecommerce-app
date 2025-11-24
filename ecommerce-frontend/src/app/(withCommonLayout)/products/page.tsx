"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Grid, List, Loader2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useGetAllProductsQuery } from "@/redux/api/productApi";
import { IProduct } from "@/types/product";
import ProductCard from "@/components/Shared/ProductCart/ProductCart";
import { AddToCartButton } from "@/components/Shared/Cart";
import { Pagination, usePagination } from "@/components/Shared/Pagination";

const ProductsContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryFromUrl = searchParams.get("category");
  const searchFromUrl = searchParams.get("search");

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isClient, setIsClient] = useState(false);

  // Build API query parameters
  const queryParams = {
    limit: 50, // Get more products for pagination
    searchTerm: searchQuery.trim() || undefined, // Use searchTerm parameter for API
    // Note: Backend doesn't support categorySlug filtering yet, using client-side filtering instead
  };

  // Fetch products from API with search and category parameters
  const {
    data: productData,
    isLoading,
    error,
  } = useGetAllProductsQuery(queryParams, {
    skip: !isClient, // Skip until client-side hydration is complete
  });

  // Get products from API or use empty array
  const allProducts = useMemo(
    () => productData?.products || [],
    [productData?.products]
  );

  // Enhanced debugging for API response data
  useEffect(() => {
    if (selectedCategory !== "all") {
      if (allProducts.length > 0) {
      }
    }
  }, [productData, allProducts, selectedCategory]);

  // Handle hydration and URL params
  useEffect(() => {
    setIsClient(true);

    // Set search query from URL parameter if it exists
    if (searchFromUrl) {
      const decodedSearch = decodeURIComponent(searchFromUrl);
      setSearchQuery(decodedSearch);
    }

    // Set category from URL parameter if it exists
    if (categoryFromUrl) {
      const decodedCategory = decodeURIComponent(categoryFromUrl);
      // Set selected category to the slug from URL
      setSelectedCategory(decodedCategory);
    }
  }, [categoryFromUrl, searchFromUrl, allProducts]);

  // Helper functions for list view
  const getProductImage = (product: IProduct) => {
    if (
      Array.isArray(product.productImages) &&
      product.productImages.length > 0
    ) {
      return product.productImages[0];
    }
    if (typeof product.productImages === "string") {
      return product.productImages;
    }
    return "/images/placeholder.jpg"; // Fallback image
  };

  const getProductName = (product: IProduct) => {
    return product.title || product.name || "Product Name";
  };

  // Note: Grid view uses the reusable ProductCard component

  // Get unique categories from products data (using database slugs)
  const categoriesFromDb = allProducts.reduce((acc: any[], product) => {
    if (
      product.categories?.slug &&
      !acc.find((cat) => cat.value === product.categories?.slug)
    ) {
      acc.push({
        value: product.categories.slug, // Use category slug for filtering
        label: product.categories.name || product.categories.slug,
        slug: product.categories.slug, // Keep slug for reference
      });
    }
    return acc;
  }, []);

  const categories = [
    { value: "all", label: "All Products" },
    ...categoriesFromDb,
  ];

  const productsPerPage = 12;

  // Filter products by selected category slug (client-side filtering as fallback)
  const filteredProducts = useMemo(() => {
    if (selectedCategory === "all") {
      return allProducts;
    }

    // Filter products that match the selected category slug
    const filtered = allProducts.filter((product) => {
      const productSlug = product.categories?.slug?.toLowerCase();
      return productSlug === selectedCategory.toLowerCase();
    });

    return filtered;
  }, [allProducts, selectedCategory]);

  // Pagination using the reusable hook
  const {
    currentPage,
    totalPages,
    startIndex,
    endIndex,
    handlePageChange,
    setCurrentPage,
  } = usePagination(filteredProducts.length, productsPerPage);

  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  // Enhanced page change handler with scroll to top
  const handlePageChangeWithScroll = (page: number) => {
    handlePageChange(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F3F3F3" }}>
      {/* Hero Banner */}
      <section
        className="py-16 lg:py-20 w-full"
        style={{ backgroundColor: "#FFFFFF" }}
      >
        <div className="w-[80%] mx-auto px-4 text-center">
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 uppercase mb-4">
            All Products
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Discover our complete collection of premium mobile phones, laptops,
            and smart watches
          </p>
        </div>
      </section>

      {/* Filters and View Options */}
      <section className="py-8 w-full" style={{ backgroundColor: "#F3F3F3" }}>
        <div className="w-[80%] mx-auto px-4">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Button
                  key={category.value}
                  variant={
                    selectedCategory === category.value ? "default" : "outline"
                  }
                  className={`font-medium transition-all duration-300 ${
                    selectedCategory === category.value
                      ? "bg-gray-900 text-white hover:bg-gray-800"
                      : "hover:bg-gray-900 hover:text-white"
                  }`}
                  onClick={() => {
                    // Determine the category slug to use for filtering
                    let categorySlug = category.slug || category.label;

                    if (
                      category.label === "Smart phone" ||
                      category.label === "Smart Phone"
                    ) {
                      categorySlug = "smart-phone";
                    } else if (
                      category.label === "Smart Watches" ||
                      category.label === "Smart Watch"
                    ) {
                      categorySlug = "smart-watch";
                    }

                    // Set selected category to slug for API filtering
                    if (category.value === "all") {
                      setSelectedCategory("all");
                    } else {
                      setSelectedCategory(categorySlug);
                    }

                    // Clear search query when selecting category
                    setSearchQuery("");

                    // Navigate to URL with proper category parameter
                    const urlParams = new URLSearchParams();

                    if (category.value !== "all") {
                      urlParams.set("category", categorySlug);
                    }

                    const newUrl = urlParams.toString()
                      ? `/products?${urlParams.toString()}`
                      : "/products";

                    router.push(newUrl);
                  }}
                >
                  {category.label}
                </Button>
              ))}
            </div>

            {/* View Mode and Results Count */}
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                Showing {Math.min(startIndex + 1, filteredProducts.length)}-
                {Math.min(endIndex, filteredProducts.length)} of{" "}
                {filteredProducts.length} products
              </span>

              <div className="flex border rounded-lg overflow-hidden">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  className="rounded-none border-0"
                  onClick={() => setViewMode("grid")}
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  className="rounded-none border-0"
                  onClick={() => setViewMode("list")}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Loading State */}
          {!isClient || isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="flex items-center space-x-2">
                <Loader2 className="h-8 w-8 animate-spin text-gray-600" />
                <div className="text-lg text-gray-600">Loading products...</div>
              </div>
            </div>
          ) : error ? (
            <div className="flex justify-center items-center py-12">
              <div className="text-lg text-red-600">
                Error loading products. Please try again.
              </div>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex justify-center items-center py-12">
              <div className="text-lg text-gray-600">
                No products found for the selected category.
              </div>
            </div>
          ) : (
            /* Products Grid/List */
            <>
              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                  {currentProducts.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      priority={index < 4} // Add priority for first few images
                      variant="default"
                      showCategory={true}
                      showRating={true}
                      showBadges={true}
                      className="h-full"
                    />
                  ))}
                </div>
              ) : (
                /* List View */
                <div className="space-y-6">
                  {currentProducts.map((product) => (
                    <Card
                      key={product.id}
                      className="group overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white rounded-xl"
                    >
                      <CardContent className="p-0">
                        <div className="flex flex-col sm:flex-row">
                          {/* Product Image */}
                          <div className="relative w-full sm:w-48 h-48 overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 rounded-l-xl">
                            <Image
                              src={getProductImage(product)}
                              alt={getProductName(product)}
                              fill
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                              className="object-contain group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>

                          {/* Product Info */}
                          <div className="flex-1 p-6 flex flex-col justify-between">
                            <div>
                              <h3 className="font-semibold text-gray-900 text-lg mb-2 group-hover:text-blue-600 transition-colors duration-300">
                                <Link href={`/product/${product.id}`}>
                                  {getProductName(product)}
                                </Link>
                              </h3>
                              <p className="text-gray-600 text-sm mb-4">
                                Premium quality{" "}
                                {product.categories?.name || "product"} with
                                latest features and specifications.
                              </p>
                            </div>

                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <span
                                  className="text-2xl font-bold tracking-tight"
                                  style={{ color: "#72AEC8" }}
                                >
                                  ${product.price}
                                </span>
                              </div>

                              <AddToCartButton
                                product={product}
                                variant="default"
                                size="sm"
                                className="rounded-lg"
                              />
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Pagination */}
          {!isLoading && !error && (
            <div className="mt-12">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChangeWithScroll}
                showFirstLast={totalPages > 7}
                maxVisiblePages={5}
                size="sm"
                className="justify-center"
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

const AllProductsPage = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProductsContent />
    </Suspense>
  );
};

export default AllProductsPage;
