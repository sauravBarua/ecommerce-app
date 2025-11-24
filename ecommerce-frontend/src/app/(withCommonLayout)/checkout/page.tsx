"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  CreditCard,
  Truck,
  Shield,
  ChevronRight,
  Check,
  Lock,
  MapPin,
  User,
  Tag,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useAppSelector, useAppDispatch } from "@/redux/hooks";
import { IProduct } from "@/types/product";
import { useGetSingleUserQuery } from "@/redux/api/userApi";
import { useCreteOrderMutation } from "@/redux/api/orderApi";
import { useInitialPaymentMutation } from "@/redux/api/paymentApi";
import { isLoggedIn } from "@/services/auth.services";
import { clearCart } from "@/redux/features/products/cartSlice";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const CheckoutPage = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState("stripe");
  const [shippingMethod, setShippingMethod] = useState("standard");
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);

  // Get cart items from Redux
  const cartItems: IProduct[] = useAppSelector(
    (state) => state.cart.products || []
  );
  const cartTotal = useAppSelector((state) => state.cart.total || 0);

  // Get user data from API
  const { data: userData, isLoading: userLoading } = useGetSingleUserQuery(
    undefined,
    {
      skip: !isLoggedIn(),
    }
  );

  // Order API mutation
  const [createOrder] = useCreteOrderMutation();

  // Payment API mutation
  const [initializePayment] = useInitialPaymentMutation();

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

  const applyPromoCode = () => {
    if (promoCode.toLowerCase() === "save10") {
      setAppliedPromo("SAVE10");
      setPromoCode("");
    }
  };

  // Handle order creation
  const handleCompleteOrder = async (e: React.MouseEvent) => {
    e.preventDefault();

    if (!isLoggedIn()) {
      toast.error("Please log in to complete your order");
      router.push("/login?redirect=/checkout");
      return;
    }

    if (cartItems.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    if (!userData?.data?.profileInfo?.Address) {
      toast.error("Please add your shipping address first");
      router.push("/profile?section=address");
      return;
    }

    try {
      setIsCreatingOrder(true);

      // Prepare order data
      const orderData = {
        items: cartItems.map((item) => ({
          productId: item.id,
          quantity: item.quantity || 1,
        })),
        addressId: userData.data.profileInfo.addressId,
        paymentMethod,
        shippingMethod,
        ...(appliedPromo && { promoCode: appliedPromo }),
      };

      const result = await createOrder(orderData).unwrap();

      // Get order ID for payment initialization
      const orderId = result.id || result.data?.id || "";

      if (!orderId) {
        throw new Error("Order ID not found in response");
      }

      // Initialize payment after order creation
      const paymentResult = await initializePayment(orderId).unwrap();

      toast.success("Order placed successfully! Redirecting to payment...");

      // Clear cart after successful order and payment initialization
      dispatch(clearCart());

      // Check if payment result contains redirect URL
      if (paymentResult?.paymentUrl || paymentResult?.data?.paymentUrl) {
        const paymentUrl =
          paymentResult.paymentUrl || paymentResult.data.paymentUrl;
        window.location.href = paymentUrl; // Redirect to external payment gateway
      } else {
        // Fallback to order confirmation page
        router.push(`/orders/${orderId}`);
      }
    } catch (error: any) {
      // Determine error type and show appropriate message
      let errorMessage = "Failed to process order. Please try again.";

      if (error?.message?.includes("Order ID not found")) {
        errorMessage =
          "Order was created but payment initialization failed. Please contact support.";
      } else if (error?.data?.message) {
        errorMessage = error.data.message;
      }

      toast.error(errorMessage);
    } finally {
      setIsCreatingOrder(false);
    }
  };

  const subtotal = cartTotal;
  const promoDiscount =
    appliedPromo === "SAVE10" ? Math.round(subtotal * 0.1) : 0;
  const shipping = shippingMethod === "express" ? 15 : subtotal > 1000 ? 0 : 0;
  const tax = Math.round((subtotal - promoDiscount) * 0.08); // 8% tax
  const total = subtotal - promoDiscount + shipping + tax;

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
            <Link href="/products" className="hover:text-blue-600">
              Products
            </Link>
            <span className="mx-2">/</span>
            <span className="text-gray-900">Checkout</span>
          </nav>
        </div>
      </section>

      {/* Checkout Header */}
      <section className="py-8 w-full" style={{ backgroundColor: "#FFFFFF" }}>
        <div className="w-[80%] mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 uppercase mb-2">
              Checkout
            </h1>
            <p className="text-gray-600">Complete your purchase securely</p>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center space-x-4 mb-8">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                <Check className="h-4 w-4" />
              </div>
              <span className="ml-2 text-sm font-medium text-gray-900">
                Cart
              </span>
            </div>
            <ChevronRight className="h-4 w-4 text-gray-400" />
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                2
              </div>
              <span className="ml-2 text-sm font-medium text-gray-900">
                Checkout
              </span>
            </div>
            <ChevronRight className="h-4 w-4 text-gray-400" />
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gray-200 text-gray-500 rounded-full flex items-center justify-center text-sm font-medium">
                3
              </div>
              <span className="ml-2 text-sm font-medium text-gray-500">
                Complete
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Checkout Content */}
      <section className="py-12 w-full" style={{ backgroundColor: "#F3F3F3" }}>
        <div className="w-[80%] mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2 space-y-8">
              {/* Contact Information */}
              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2 mb-6">
                    <User className="h-5 w-5 text-gray-600" />
                    <h2 className="text-xl font-semibold text-gray-900">
                      Contact Information
                    </h2>
                  </div>

                  {userLoading ? (
                    <div className="space-y-4">
                      <div className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                        <div className="h-10 bg-gray-200 rounded"></div>
                      </div>
                      <div className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                        <div className="h-10 bg-gray-200 rounded"></div>
                      </div>
                    </div>
                  ) : userData ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          First Name *
                        </label>
                        <Input
                          value={
                            userData?.data?.profileInfo?.name?.split(" ")[0] ||
                            ""
                          }
                          readOnly
                          className="w-full bg-gray-50"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Last Name *
                        </label>
                        <Input
                          value={
                            userData?.data?.profileInfo?.name
                              ?.split(" ")
                              .slice(1)
                              .join(" ") || ""
                          }
                          readOnly
                          className="w-full bg-gray-50"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Email Address *
                        </label>
                        <Input
                          type="email"
                          value={userData?.data?.email || ""}
                          readOnly
                          className="w-full bg-gray-50"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Phone Number
                        </label>
                        <Input
                          type="tel"
                          value={
                            userData?.data?.profileInfo?.contactNumber || ""
                          }
                          placeholder="Phone number not provided"
                          readOnly
                          className="w-full bg-gray-50"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-600 mb-4">
                        Please log in to view your contact information
                      </p>
                      <Link href="/login?redirect=/checkout">
                        <Button variant="outline">Log In</Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Shipping Address */}
              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2 mb-6">
                    <MapPin className="h-5 w-5 text-gray-600" />
                    <h2 className="text-xl font-semibold text-gray-900">
                      Shipping Address
                    </h2>
                  </div>

                  {userLoading ? (
                    <div className="space-y-4">
                      <div className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                        <div className="h-10 bg-gray-200 rounded"></div>
                      </div>
                      <div className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                        <div className="h-10 bg-gray-200 rounded"></div>
                      </div>
                    </div>
                  ) : userData ? (
                    <div className="space-y-4">
                      {userData?.data?.profileInfo?.Address ? (
                        <div className="grid grid-cols-1 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Street Address *
                            </label>
                            <Input
                              value={
                                userData?.data?.profileInfo?.Address?.street ||
                                ""
                              }
                              readOnly
                              className="w-full bg-gray-50"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                City *
                              </label>
                              <Input
                                value={
                                  userData?.data?.profileInfo?.Address?.city ||
                                  ""
                                }
                                readOnly
                                className="w-full bg-gray-50"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                State *
                              </label>
                              <Input
                                value={
                                  userData?.data?.profileInfo?.Address?.state ||
                                  ""
                                }
                                readOnly
                                className="w-full bg-gray-50"
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Postal Code *
                              </label>
                              <Input
                                value={
                                  userData?.data?.profileInfo?.Address
                                    ?.postalCode || ""
                                }
                                readOnly
                                className="w-full bg-gray-50"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Country *
                              </label>
                              <Input
                                value={
                                  userData?.data?.profileInfo?.Address
                                    ?.country || ""
                                }
                                readOnly
                                className="w-full bg-gray-50"
                              />
                            </div>
                          </div>
                          {/* {userData?.data?.profileInfo?.addressId && (
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Address ID
                              </label>
                              <Input
                                value={userData?.data?.profileInfo?.addressId}
                                readOnly
                                className="w-full bg-gray-50 text-xs"
                              />
                            </div>
                          )} */}
                        </div>
                      ) : (
                        <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                          <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                          <p className="text-gray-600 mb-4">
                            No shipping address found. Please add your address
                            to continue.
                          </p>
                          <Link href="/profile?section=address">
                            <Button variant="outline">
                              <MapPin className="h-4 w-4 mr-2" />
                              Add Shipping Address
                            </Button>
                          </Link>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-600 mb-4">
                        Please log in to view your shipping address
                      </p>
                      <Link href="/login?redirect=/checkout">
                        <Button variant="outline">Log In</Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Shipping Method */}
              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2 mb-6">
                    <Truck className="h-5 w-5 text-gray-600" />
                    <h2 className="text-xl font-semibold text-gray-900">
                      Shipping Method
                    </h2>
                  </div>

                  <div className="space-y-3">
                    <label className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                      <input
                        type="radio"
                        name="shipping"
                        value="standard"
                        checked={shippingMethod === "standard"}
                        onChange={(e) => setShippingMethod(e.target.value)}
                        className="text-blue-600"
                      />
                      <div className="flex-1 flex justify-between items-center">
                        <div>
                          <div className="font-medium text-gray-900">
                            Standard Shipping
                          </div>
                          <div className="text-sm text-gray-600">
                            5-7 business days
                          </div>
                        </div>
                        <div className="font-medium text-gray-900">Free</div>
                      </div>
                    </label>

                    <label className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                      <input
                        type="radio"
                        name="shipping"
                        value="express"
                        checked={shippingMethod === "express"}
                        onChange={(e) => setShippingMethod(e.target.value)}
                        className="text-blue-600"
                      />
                      <div className="flex-1 flex justify-between items-center">
                        <div>
                          <div className="font-medium text-gray-900">
                            Express Shipping
                          </div>
                          <div className="text-sm text-gray-600">
                            2-3 business days
                          </div>
                        </div>
                        <div className="font-medium text-gray-900">$15.00</div>
                      </div>
                    </label>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2 mb-6">
                    <CreditCard className="h-5 w-5 text-gray-600" />
                    <h2 className="text-xl font-semibold text-gray-900">
                      Payment Method
                    </h2>
                  </div>

                  <div className="space-y-4">
                    {/* Payment Options */}
                    <div className="space-y-3">
                      <label className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                          type="radio"
                          name="payment"
                          value="stripe"
                          checked={paymentMethod === "stripe"}
                          onChange={(e) => {
                            setPaymentMethod(e.target.value);
                          }}
                          className="text-blue-600"
                        />
                        <CreditCard className="h-5 w-5 text-gray-600" />
                        <span className="font-medium text-gray-900">
                          Stripe
                        </span>
                        <div className="ml-auto flex space-x-2">
                          <div className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded">
                            Secure Payment
                          </div>
                        </div>
                      </label>
                    </div>

                    {/* Stripe Payment Information */}
                    {paymentMethod === "stripe" && (
                      <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="flex items-center space-x-2 mb-3">
                          <Shield className="h-5 w-5 text-blue-600" />
                          <span className="font-medium text-blue-900">
                            Secure Payment with Stripe
                          </span>
                        </div>
                        <p className="text-sm text-blue-700">
                          Your payment will be securely processed through
                          Stripe. You&apos;ll be redirected to Stripe&apos;s
                          secure checkout to enter your card details.
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-blue-600">
                          <span className="flex items-center space-x-1">
                            <Lock className="h-3 w-3" />
                            <span>256-bit SSL</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Shield className="h-3 w-3" />
                            <span>PCI Compliant</span>
                          </span>
                          <span>Visa, Mastercard, Amex</span>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <div className="space-y-6">
              {/* Cart Items */}
              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">
                    Order Summary
                  </h2>

                  {cartItems.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-600 mb-4">
                        Your cart is empty. Add some items to proceed with
                        checkout.
                      </p>
                      <Link href="/products">
                        <Button
                          variant="outline"
                          className="uppercase font-medium"
                        >
                          <ArrowRight className="h-4 w-4 mr-2" />
                          Continue Shopping
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cartItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex space-x-4 pb-4 border-b border-gray-200 last:border-b-0 last:pb-0"
                        >
                          <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100">
                            <Image
                              src={getProductImage(item)}
                              alt={getProductName(item)}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-medium text-gray-900 text-sm">
                              {getProductName(item)}
                            </h3>
                            <p className="text-sm text-gray-600">
                              Qty: {item.quantity || 1}
                            </p>
                            <div className="flex items-center space-x-2 mt-1">
                              <span
                                className="font-medium"
                                style={{ color: "#72AEC8" }}
                              >
                                ${item.price}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Enhanced Order Summary - From Cart Page */}
              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">
                    Price Summary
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
                        placeholder="Enter code (try: SAVE10)"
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
                </CardContent>
              </Card>

              {/* Security Features */}
              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-gray-900 mb-4">
                    Secure Checkout
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Lock className="h-4 w-4 text-green-600" />
                      <span>SSL Encrypted Payment</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Shield className="h-4 w-4 text-green-600" />
                      <span>100% Secure Transaction</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Truck className="h-4 w-4 text-green-600" />
                      <span>Free Returns within 30 days</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Place Order Button */}
              <Button
                onClick={handleCompleteOrder}
                className="w-full bg-gray-900 hover:bg-blue-600 text-white font-medium py-4 text-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                size="lg"
                disabled={
                  cartItems.length === 0 ||
                  !isLoggedIn() ||
                  !userData?.data?.profileInfo?.Address ||
                  userLoading ||
                  isCreatingOrder
                }
              >
                {isCreatingOrder ? (
                  <>
                    <div className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Processing Order & Payment...
                  </>
                ) : (
                  <>
                    <Lock className="h-5 w-5 mr-2" />
                    {!isLoggedIn()
                      ? "Please Log In to Continue"
                      : cartItems.length === 0
                      ? "Your Cart is Empty"
                      : !userData?.data?.profileInfo?.Address
                      ? "Add Shipping Address to Continue"
                      : userLoading
                      ? "Loading..."
                      : `Complete Order - $${total.toFixed(0)}`}
                  </>
                )}
              </Button>

              {/* Status Messages */}
              <div className="text-center space-y-4">
                {!isLoggedIn() ? (
                  <div className="text-center">
                    <p className="text-gray-600 mb-4">
                      Please log in to complete your purchase.
                    </p>
                    <Link href="/login?redirect=/checkout">
                      <Button
                        variant="outline"
                        className="uppercase font-medium"
                      >
                        <ArrowRight className="h-4 w-4 mr-2" />
                        Log In Now
                      </Button>
                    </Link>
                  </div>
                ) : cartItems.length === 0 ? (
                  <div className="text-center">
                    <p className="text-gray-600 mb-4">
                      Add some products to proceed with checkout.
                    </p>
                    <Link href="/products">
                      <Button
                        variant="outline"
                        className="uppercase font-medium"
                      >
                        <ArrowRight className="h-4 w-4 mr-2" />
                        Browse Products
                      </Button>
                    </Link>
                  </div>
                ) : !userData?.data?.profileInfo?.Address ? (
                  <div className="text-center">
                    <p className="text-gray-600 mb-4">
                      Please add your shipping address to complete checkout.
                    </p>
                    <Link href="/profile?section=address">
                      <Button
                        variant="outline"
                        className="uppercase font-medium"
                      >
                        <MapPin className="h-4 w-4 mr-2" />
                        Add Address
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <p className="text-xs text-gray-500 text-center">
                    By placing your order, you agree to our{" "}
                    <Link href="#" className="text-blue-600 hover:underline">
                      Terms & Conditions
                    </Link>{" "}
                    and{" "}
                    <Link href="#" className="text-blue-600 hover:underline">
                      Privacy Policy
                    </Link>
                    .
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CheckoutPage;
