"use client";

import React, { useState } from "react";
import { ShoppingCart, Plus, Minus, Trash2, X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { IProduct } from "@/types/product";
import {
  addToCart,
  removeFromCart,
  removeOne,
  updateQuantity,
  clearCart,
} from "@/redux/features/products/cartSlice";

interface FloatingCartProps {
  position?: "bottom-right" | "bottom-left" | "top-right" | "top-left";
  className?: string;
}

const FloatingCart: React.FC<FloatingCartProps> = ({
  position = "bottom-right",
  className = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dispatch = useAppDispatch();

  const { products, total } = useAppSelector((state) => state.cart);
  const totalItems = products.reduce(
    (acc, product) => acc + product.quantity,
    0
  );

  // Helper functions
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
    return "/images/placeholder.jpg";
  };

  const getProductName = (product: IProduct) => {
    return product.title || product.name || "Product Name";
  };

  const handleQuantityUpdate = (
    id: string,
    type: "increment" | "decrement"
  ) => {
    dispatch(updateQuantity({ id, type }));
  };

  const handleRemoveItem = (id: string) => {
    dispatch(removeFromCart({ id }));
  };

  const handleClearCart = () => {
    dispatch(clearCart());
  };

  const positionClasses = {
    "bottom-right": "bottom-4 right-4",
    "bottom-left": "bottom-4 left-4",
    "top-right": "top-4 right-4",
    "top-left": "top-4 left-4",
  };

  return (
    <div className={`fixed ${positionClasses[position]} z-50 ${className}`}>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button
            className="relative bg-gray-900 hover:bg-blue-600 text-white rounded-full p-4 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            size="lg"
          >
            <ShoppingCart className="h-6 w-6" />
            {totalItems > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 flex items-center justify-center text-xs"
              >
                {totalItems}
              </Badge>
            )}
          </Button>
        </SheetTrigger>

        <SheetContent className="w-full sm:w-[400px] flex flex-col">
          <SheetHeader>
            <SheetTitle className="flex items-center justify-between">
              <span>Shopping Cart</span>
              {products.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearCart}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Clear All
                </Button>
              )}
            </SheetTitle>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto py-4">
            {products.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full space-y-4">
                <ShoppingCart className="h-16 w-16 text-gray-300" />
                <p className="text-gray-500 text-center">Your cart is empty</p>
                <Button
                  onClick={() => setIsOpen(false)}
                  className="bg-gray-900 hover:bg-blue-600"
                >
                  Continue Shopping
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {products.map((product) => (
                  <Card key={product.id} className="overflow-hidden">
                    <CardContent className="p-4">
                      <div className="flex space-x-3">
                        {/* Product Image */}
                        <div className="flex-shrink-0">
                          <Link
                            href={`/product/${product.id}`}
                            onClick={() => setIsOpen(false)}
                          >
                            <div className="relative w-16 h-16 bg-gray-50 rounded-lg overflow-hidden group">
                              <Image
                                src={getProductImage(product)}
                                alt={getProductName(product)}
                                fill
                                className="object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>
                          </Link>
                        </div>

                        {/* Product Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-2">
                            <Link
                              href={`/product/${product.id}`}
                              onClick={() => setIsOpen(false)}
                              className="block"
                            >
                              <h4 className="text-sm font-medium text-gray-900 truncate hover:text-blue-600 transition-colors">
                                {getProductName(product)}
                              </h4>
                            </Link>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveItem(product.id)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>

                          {/* Category */}
                          {product.categories?.name && (
                            <p className="text-xs text-gray-500 mb-2">
                              {product.categories.name}
                            </p>
                          )}

                          {/* Price and Quantity Controls */}
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-blue-600">
                              ${product.price}
                            </span>

                            <div className="flex items-center space-x-1">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  handleQuantityUpdate(product.id, "decrement")
                                }
                                disabled={product.quantity <= 1}
                                className="h-7 w-7 p-0"
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="text-sm font-medium w-8 text-center">
                                {product.quantity}
                              </span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  handleQuantityUpdate(product.id, "increment")
                                }
                                className="h-7 w-7 p-0"
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>

                          {/* Subtotal */}
                          <div className="text-right mt-2">
                            <span className="text-xs text-gray-500">
                              Subtotal: $
                              {(product.price * product.quantity).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Cart Footer */}
          {products.length > 0 && (
            <div className="border-t pt-4 space-y-4">
              {/* Total */}
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold">Total:</span>
                <span className="text-2xl font-bold text-blue-600">
                  ${total.toFixed(2)}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <Link href="/cart" onClick={() => setIsOpen(false)}>
                  <Button variant="outline" className="w-full">
                    View Cart Details
                  </Button>
                </Link>
                <Link href="/checkout" onClick={() => setIsOpen(false)}>
                  <Button className="w-full bg-gray-900 hover:bg-blue-600">
                    Proceed to Checkout
                  </Button>
                </Link>
              </div>

              {/* Additional Info */}
              <div className="text-center">
                <p className="text-xs text-gray-500">
                  {totalItems} item{totalItems !== 1 ? "s" : ""} in cart
                </p>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default FloatingCart;
