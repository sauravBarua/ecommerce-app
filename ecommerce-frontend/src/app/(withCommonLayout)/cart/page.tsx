"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  Truck,
  Shield,
  ArrowRight,
  Tag,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useAppSelector, useAppDispatch } from "@/redux/hooks";
import { IProduct } from "@/types/product";
import {
  removeFromCart,
  updateQuantity,
  clearCart,
} from "@/redux/features/products/cartSlice";
import { isLoggedIn } from "@/services/auth.services";

const CartPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const cartItems: IProduct[] = useAppSelector(
    (state) => state.cart.products || []
  );
  const cartTotal = useAppSelector((state) => state.cart.total || 0);

  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");

  const handleUpdateQuantity = (
    id: string,
    type: "increment" | "decrement"
  ) => {
    dispatch(updateQuantity({ id, type }));
  };

  const handleRemoveItem = (id: string) => {
    dispatch(removeFromCart({ id }));
  };

  const applyPromoCode = () => {
    if (promoCode.toLowerCase() === "save10") {
      setAppliedPromo("SAVE10");
      setPromoCode("");
    }
  };

  const handleProceedToCheckout = () => {
    if (isLoggedIn()) {
      router.push("/checkout");
    } else {
      // Redirect to login page with checkout as redirect destination
      router.push("/login?redirect=/checkout");
    }
  };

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

  const subtotal = cartTotal;
  const promoDiscount =
    appliedPromo === "SAVE10" ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal > 1000 ? 0 : 15;
  const tax = Math.round((subtotal - promoDiscount) * 0.08);
  const total = subtotal - promoDiscount + shipping + tax;

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen">
        {/* Breadcrumb */}
        <section className="py-4 w-full" style={{ backgroundColor: "#F3F3F3" }}>
          <div className="w-[80%] mx-auto px-4">
            <nav className="text-sm text-gray-600">
              <Link href="/" className="hover:text-blue-600">
                Home
              </Link>
              <span className="mx-2">/</span>
              <span className="text-gray-900">Shopping Cart</span>
            </nav>
          </div>
        </section>

        {/* Empty Cart */}
        <section
          className="py-16 lg:py-24 w-full"
          style={{ backgroundColor: "#FFFFFF" }}
        >
          <div className="w-[80%] mx-auto px-4">
            <div className="text-center max-w-md mx-auto">
              <div className="mb-8">
                <ShoppingBag className="h-24 w-24 text-gray-300 mx-auto mb-4" />
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Your Cart is Empty
                </h1>
                <p className="text-gray-600">
                  Looks like you haven&apos;t added anything to your cart yet.
                </p>
              </div>
              <Link href="/products">
                <Button
                  className="px-8 py-3 text-sm font-medium uppercase tracking-wider text-white"
                  style={{ backgroundColor: "#212529" }}
                >
                  Continue Shopping
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Breadcrumb */}
      <section className="py-4 w-full" style={{ backgroundColor: "#F3F3F3" }}>
        <div className="w-[80%] mx-auto px-4">
          <nav className="text-sm text-gray-600">
            <Link href="/" className="hover:text-blue-600">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-gray-900">Shopping Cart</span>
          </nav>
        </div>
      </section>

      {/* Cart Header */}
      <section className="py-8 w-full" style={{ backgroundColor: "#FFFFFF" }}>
        <div className="w-[80%] mx-auto px-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 uppercase mb-2">
                Shopping Cart
              </h1>
              <p className="text-gray-600">
                {cartItems.length} item{cartItems.length !== 1 ? "s" : ""} in
                your cart
              </p>
            </div>
            <div className="flex space-x-2">
              <Link href="/products">
                <Button variant="outline" className="uppercase font-medium">
                  Continue Shopping
                </Button>
              </Link>
              {cartItems.length > 0 && (
                <Button
                  variant="destructive"
                  onClick={() => dispatch(clearCart())}
                  className="uppercase font-medium"
                >
                  Clear Cart
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Cart Content */}
      <section className="py-8 w-full" style={{ backgroundColor: "#F3F3F3" }}>
        <div className="w-[80%] mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-6">
              {cartItems.map((item) => (
                <Card
                  key={item.id}
                  className="overflow-hidden bg-white border-0 shadow-md hover:shadow-lg transition-all duration-300"
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row gap-6">
                      {/* Product Image */}
                      <div className="flex-shrink-0">
                        <Link href={`/product/${item.id}`}>
                          <Image
                            src={getProductImage(item)}
                            alt={getProductName(item)}
                            width={90}
                            height={90}
                            className="rounded object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </Link>
                      </div>

                      {/* Product Details */}
                      <div className="flex-1 space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <Link href={`/product/${item.id}`}>
                              <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors">
                                {getProductName(item)}
                              </h3>
                            </Link>
                            <p className="text-sm text-gray-500">
                              {item.categories?.name || "Electronics"}
                            </p>
                            <span className="inline-flex items-center text-sm text-green-600 mt-1">
                              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                              In Stock
                            </span>
                          </div>
                          <button
                            onClick={() => handleRemoveItem(item.id)}
                            className="text-gray-400 hover:text-red-500 transition-colors p-1"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Price and Quantity */}
                        <div className="flex justify-between items-center">
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <span
                                className="text-xl font-bold"
                                style={{ color: "#72AEC8" }}
                              >
                                ${item.price}
                              </span>
                            </div>
                          </div>

                          {/* Quantity Controls */}
                          <div className="flex items-center space-x-3">
                            <div className="flex items-center border border-gray-200 rounded-lg">
                              <button
                                onClick={() =>
                                  handleUpdateQuantity(item.id, "decrement")
                                }
                                className="p-2 hover:bg-gray-50 transition-colors"
                                disabled={item.quantity <= 1}
                              >
                                <Minus className="h-4 w-4" />
                              </button>
                              <span className="px-4 py-2 text-center min-w-[3rem]">
                                {item.quantity || 1}
                              </span>
                              <button
                                onClick={() =>
                                  handleUpdateQuantity(item.id, "increment")
                                }
                                className="p-2 hover:bg-gray-50 transition-colors"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-semibold text-gray-900">
                                $
                                {(item.price * (item.quantity || 1)).toFixed(0)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Order Summary */}
            <div className="space-y-6">
              <Card className="bg-white border-0 shadow-md">
                <CardContent className="p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">
                    Order Summary
                  </h2>

                  <div className="space-y-4">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal ({cartItems.length} items)</span>
                      <span>${subtotal.toFixed(0)}</span>
                    </div>

                    {appliedPromo && (
                      <div className="flex justify-between text-green-600">
                        <span>Promo Code ({appliedPromo})</span>
                        <span>-${promoDiscount.toFixed(0)}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-gray-600">
                      <span>Shipping</span>
                      <span>{shipping === 0 ? "Free" : `$${shipping}`}</span>
                    </div>

                    <div className="flex justify-between text-gray-600">
                      <span>Tax</span>
                      <span>${tax.toFixed(0)}</span>
                    </div>

                    <div className="border-t pt-4">
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-bold text-gray-900">
                          Total
                        </span>
                        <span
                          className="text-2xl font-bold"
                          style={{ color: "#72AEC8" }}
                        >
                          ${total.toFixed(0)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Promo Code */}
                  <div className="mt-6 pt-6 border-t">
                    <div className="flex items-center space-x-2 mb-3">
                      <Tag className="h-4 w-4 text-gray-500" />
                      <span className="text-sm font-medium text-gray-700">
                        Promo Code
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <Input
                        placeholder="Enter code"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        className="flex-1"
                      />
                      <Button
                        onClick={applyPromoCode}
                        variant="outline"
                        className="px-4"
                      >
                        Apply
                      </Button>
                    </div>
                    {appliedPromo && (
                      <p className="text-sm text-green-600 mt-2">
                        ✓ Promo code applied successfully!
                      </p>
                    )}
                  </div>

                  {/* Checkout Button */}
                  <div className="mt-6">
                    <Button
                      onClick={handleProceedToCheckout}
                      className="w-full py-3 text-sm font-medium uppercase tracking-wider text-white"
                      style={{ backgroundColor: "#212529" }}
                    >
                      Proceed to Checkout
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>

                  {/* Security Features */}
                  <div className="mt-6 pt-6 border-t space-y-3">
                    <div className="flex items-center space-x-3 text-sm text-gray-600">
                      <Shield className="h-4 w-4 text-green-500" />
                      <span>Secure checkout</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm text-gray-600">
                      <Truck className="h-4 w-4 text-blue-500" />
                      <span>Free shipping on orders over $1000</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CartPage;
