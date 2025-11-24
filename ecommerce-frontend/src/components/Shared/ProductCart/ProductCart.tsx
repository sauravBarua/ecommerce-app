"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import Image from "next/image";
import { IProduct } from "@/types/product";
import { AddToCartButton } from "@/components/Shared/Cart";
import { Heart, Eye, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ProductCartProps {
  product: IProduct;
  priority?: boolean;
  variant?: "default" | "compact" | "featured" | "minimal";
  showCategory?: boolean;
  showRating?: boolean;
  showWishlist?: boolean;
  showQuickView?: boolean;
  showBadges?: boolean;
  showDiscount?: boolean;
  className?: string;
  imageClassName?: string;
  contentClassName?: string;
}

const ProductCard: React.FC<ProductCartProps> = ({
  product,
  priority = false,
  variant = "default",
  showCategory = false,
  showRating = false,
  showWishlist = false,
  showQuickView = false,
  showBadges = true,
  className,
  imageClassName,
  contentClassName,
}) => {
  // Helper function to get product image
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

  // Helper function to get product name
  const getProductName = (product: IProduct) => {
    return product.title || product.name || "Product Name";
  };

  // Helper function to calculate discount percentage (placeholder for future use)
  const getDiscountPercentage = () => {
    // This can be implemented when originalPrice is added to the backend
    return 0;
  };

  // Variant-based styling
  const getCardStyles = () => {
    switch (variant) {
      case "compact":
        return "group overflow-hidden border-0 shadow-md hover:shadow-lg transition-all duration-300 bg-white rounded-lg";
      case "featured":
        return "group overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-500 bg-white rounded-2xl transform hover:-translate-y-3";
      case "minimal":
        return "group overflow-hidden border border-gray-200 hover:border-gray-300 transition-all duration-300 bg-white rounded-lg";
      default:
        return "group overflow-hidden border-0 p-0 shadow-lg hover:shadow-2xl transition-all duration-500 bg-white rounded-xl transform hover:-translate-y-2";
    }
  };

  const getImageContainerStyles = () => {
    switch (variant) {
      case "compact":
        return "relative aspect-square overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 rounded-t-lg";
      case "featured":
        return "relative aspect-square overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 rounded-t-2xl";
      case "minimal":
        return "relative aspect-square overflow-hidden bg-gray-50 rounded-t-lg";
      default:
        return "relative aspect-square overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 rounded-t-xl";
    }
  };

  const getContentPadding = () => {
    switch (variant) {
      case "compact":
        return "p-4";
      case "featured":
        return "p-8";
      case "minimal":
        return "p-4";
      default:
        return "p-6";
    }
  };

  const discountPercentage = getDiscountPercentage();

  return (
    <Card className={cn(getCardStyles(), className)}>
      <CardContent className="p-0">
        {/* Product Image Container */}
        <div className={cn(getImageContainerStyles(), imageClassName)}>
          <Image
            src={getProductImage(product)}
            alt={getProductName(product)}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-contain group-hover:scale-110 transition-transform duration-500"
          />

          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300" />

          {/* Badges */}
          {showBadges && (
            <div className="absolute top-3 left-3 flex flex-col gap-2">
              {discountPercentage > 0 && (
                <Badge variant="destructive" className="text-xs font-bold">
                  -{discountPercentage}%
                </Badge>
              )}
              {/* Future: Add featured and new badges when available in backend */}
            </div>
          )}

          {/* Action Buttons */}
          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
            {showWishlist && (
              <button
                className="p-2 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors"
                aria-label="Add to wishlist"
              >
                <Heart className="h-4 w-4 text-gray-600" />
              </button>
            )}
            {showQuickView && (
              <button
                className="p-2 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors"
                aria-label="Quick view"
              >
                <Eye className="h-4 w-4 text-gray-600" />
              </button>
            )}
          </div>

          {/* Add to Cart Button on Image */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
            <AddToCartButton
              product={product}
              variant="overlay"
              size={variant === "compact" ? "sm" : "default"}
              className="transform scale-90 group-hover:scale-100 rounded-lg"
            />
          </div>
        </div>

        {/* Product Info */}
        <div
          className={cn(
            "text-center space-y-3",
            getContentPadding(),
            contentClassName
          )}
        >
          {/* Category */}
          {showCategory && product.categories?.name && (
            <div className="text-xs text-gray-500 uppercase tracking-wider">
              {product.categories.name}
            </div>
          )}

          {/* Product Name */}
          <h3
            className={cn(
              "font-semibold text-gray-900 leading-tight group-hover:text-blue-600 transition-colors duration-300",
              variant === "compact"
                ? "text-sm"
                : variant === "featured"
                ? "text-lg"
                : "text-base"
            )}
          >
            <Link
              href={`/product/${product.id}`}
              className="block hover:underline"
            >
              {getProductName(product)}
            </Link>
          </h3>

          {/* Rating */}
          {showRating && product.averageRating && (
            <div className="flex items-center justify-center gap-1">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className={cn(
                    "h-3 w-3",
                    index < Math.floor(product.averageRating || 0)
                      ? "text-yellow-400 fill-current"
                      : "text-gray-300"
                  )}
                />
              ))}
              <span className="text-xs text-gray-500 ml-1">
                ({product.averageRating})
              </span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center justify-center space-x-2">
            <span
              className={cn(
                "font-bold tracking-tight",
                variant === "compact"
                  ? "text-lg"
                  : variant === "featured"
                  ? "text-3xl"
                  : "text-2xl"
              )}
              style={{ color: "#72AEC8" }}
            >
              ${product.price}
            </span>
            {/* Future: Add originalPrice when available in backend */}
          </div>

          {/* Product Description - Only for featured variant */}
          {variant === "featured" && product.description && (
            <p className="text-sm text-gray-600 line-clamp-2 mt-2">
              {product.description}
            </p>
          )}

          {/* Stock Status */}
          <div className="text-xs text-gray-500">
            {product.onStock ? (
              <span className="text-green-600">
                In Stock{" "}
                {product.stockQuantity > 0 &&
                  `(${product.stockQuantity} available)`}
              </span>
            ) : (
              <span className="text-red-600">Out of Stock</span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProductCard;
