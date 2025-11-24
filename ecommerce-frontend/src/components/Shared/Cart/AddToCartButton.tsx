"use client";

import React, { useState } from "react";
import { ShoppingCart, Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppDispatch } from "@/redux/hooks";
import { IProduct } from "@/types/product";
import { addToCart } from "@/redux/features/products/cartSlice";

interface AddToCartButtonProps {
  product: IProduct;
  variant?: "default" | "overlay" | "outline" | "compact";
  size?: "sm" | "default" | "lg";
  className?: string;
  showNotification?: boolean;
  onAddToCart?: (product: IProduct) => void;
}

const AddToCartButton: React.FC<AddToCartButtonProps> = ({
  product,
  variant = "default",
  size = "default",
  className = "",
  showNotification = true,
  onAddToCart,
}) => {
  const dispatch = useAppDispatch();
  const [isAdded, setIsAdded] = useState(false);

  const getProductName = (product: IProduct) => {
    return product.title || product.name || "Product";
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent any parent link navigation
    e.stopPropagation();

    dispatch(addToCart(product));

    // Show success state
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);

    // Show notification if enabled
    if (showNotification) {
      // You can replace this with a toast library later
      const event = new CustomEvent("cart-notification", {
        detail: {
          message: `${getProductName(product)} added to cart!`,
          type: "success",
        },
      });
      window.dispatchEvent(event);
    }

    // Call custom callback if provided
    if (onAddToCart) {
      onAddToCart(product);
    }
  };

  const getButtonClasses = () => {
    const baseClasses = "transition-all duration-300 font-medium";

    const variantClasses = {
      default: "bg-gray-900 hover:bg-blue-600 text-white",
      overlay: "bg-gray-900/80 hover:bg-blue-600 text-white backdrop-blur-sm",
      outline:
        "border-2 border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white",
      compact: "bg-gray-900 hover:bg-blue-600 text-white rounded-full",
    };

    const sizeClasses = {
      sm: "px-3 py-1.5 text-sm",
      default: "px-6 py-2",
      lg: "px-8 py-3 text-lg",
    };

    return `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;
  };

  const getButtonContent = () => {
    if (isAdded) {
      return (
        <>
          <Check className="h-4 w-4 mr-2" />
          Added!
        </>
      );
    }

    switch (variant) {
      case "compact":
        return <Plus className="h-4 w-4" />;
      default:
        return (
          <>
            <ShoppingCart className="h-4 w-4 mr-2" />
            Add to Cart
          </>
        );
    }
  };

  return (
    <Button
      onClick={handleAddToCart}
      className={getButtonClasses()}
      size={size}
      disabled={!product.onStock || isAdded}
    >
      {getButtonContent()}
    </Button>
  );
};

export default AddToCartButton;
