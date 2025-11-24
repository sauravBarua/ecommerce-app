"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Heart,
  Share2,
  Truck,
  Shield,
  RotateCcw,
  Plus,
  Minus,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import {
  useGetProductByIdQuery,
  useGetAllProductsQuery,
} from "@/redux/api/productApi";
import {
  useCreateReviewMutation,
  useGetProductReviewsQuery,
} from "@/redux/api/reviewApi";
import { useGetMyOrderQuery } from "@/redux/api/orderApi";
import { IProduct } from "@/types/product";
import { useAppDispatch } from "@/redux/hooks";
import { addToCart } from "@/redux/features/products/cartSlice";
import { toast } from "sonner";
import { isLoggedIn } from "@/services/auth.services";

interface ProductDetailsPageProps {
  params: { id: string };
}

const ProductDetailsPage = ({ params }: ProductDetailsPageProps) => {
  const dispatch = useAppDispatch();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedTab, setSelectedTab] = useState("description");
  const [isClient, setIsClient] = useState(false);

  // Review states
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");

  // Check if user is logged in
  const userLoggedIn = isLoggedIn();

  // Fetch user's orders to get valid orderId for review
  const { data: userOrdersResponse } = useGetMyOrderQuery(
    {},
    {
      skip: !userLoggedIn || !isClient,
    }
  );

  // Handle hydration
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Fetch product by ID from API
  const {
    data: product,
    isLoading,
    error,
  } = useGetProductByIdQuery(params.id, {
    skip: !isClient, // Skip the query until client-side hydration is complete
  });

  // Review API hooks
  const [createReview, { isLoading: isCreatingReview }] =
    useCreateReviewMutation();
  const { data: reviewsResponse, refetch: refetchReviews } =
    useGetProductReviewsQuery(params.id, {
      skip: !isClient,
    });

  // Extract reviews array from API response
  const reviews = reviewsResponse?.data || [];

  // Fetch related products by category using ID
  const currentCategoryId =
    product?.categories?.id || product?.categoriesId || product?.categoryId;
  const shouldSkip = !isClient || !currentCategoryId;

  // Fetch all products first, then filter by category ID on the frontend
  const { data: relatedProductsResponse } = useGetAllProductsQuery(
    {
      limit: 20, // Get more products to have better selection after filtering
    },
    {
      skip: shouldSkip,
    }
  );

  // Filter products by same category ID and exclude current product
  const relatedProducts: IProduct[] =
    relatedProductsResponse?.products?.filter((relatedProduct: IProduct) => {
      const productCategoryId =
        relatedProduct.categories?.id ||
        relatedProduct.categoriesId ||
        relatedProduct.categoryId;
      const isSameCategory = productCategoryId === currentCategoryId;
      const isDifferentProduct = relatedProduct.id !== params.id;

      return isSameCategory && isDifferentProduct;
    }) || [];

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
    return "https://via.placeholder.com/400x400?text=No+Image"; // Fallback image
  };

  const getProductName = (product: IProduct) => {
    return product.title || product.name || "Product Name";
  };

  const getProductImages = (product: IProduct) => {
    if (Array.isArray(product.productImages)) {
      return product.productImages;
    }
    if (typeof product.productImages === "string") {
      return [product.productImages];
    }
    return ["https://via.placeholder.com/400x400?text=No+Image"]; // Fallback
  };

  // Loading state
  if (!isClient || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading product...</div>
      </div>
    );
  }

  // Error state
  if (error || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Product Not Found
          </h1>
          <p className="text-gray-600 mb-4">
            The product you&apos;re looking for doesn&apos;t exist.
          </p>
          <Link href="/products">
            <Button>Back to Products</Button>
          </Link>
        </div>
      </div>
    );
  }

  const productImages = getProductImages(product);

  const nextImage = () => {
    setCurrentImageIndex((prev) =>
      prev === productImages.length - 1 ? 0 : prev + 1
    );
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) =>
      prev === 0 ? productImages.length - 1 : prev - 1
    );
  };

  const handleQuantityChange = (change: number) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && newQuantity <= 50) {
      // Default max quantity since stockCount doesn't exist
      setQuantity(newQuantity);
    }
  };

  const handleAddToCart = () => {
    dispatch(addToCart(product));

    const showNotification = true; // You can make this configurable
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
  };

  const handleSubmitReview = async () => {
    if (!reviewText.trim()) {
      toast.error("Please write a review comment");
      return;
    }

    if (!userLoggedIn) {
      toast.error("Please login to write a review");
      return;
    }

    // Find an order that contains this product and is paid
    const userOrders = userOrdersResponse?.data?.data || [];
    const validOrder = userOrders.find(
      (order: any) =>
        order.paymentStatus === "PAID" &&
        order.orderItems?.some((item: any) => item.product.id === params.id)
    );

    if (!validOrder) {
      toast.error(
        "You can only review products you have purchased and received"
      );
      return;
    }

    try {
      const reviewData = {
        orderId: validOrder.id,
        productId: params.id,
        rating: reviewRating,
        comment: reviewText,
      };

      await createReview(reviewData).unwrap();
      toast.success("Review submitted successfully!");

      // Reset form
      setReviewText("");
      setReviewRating(5);
      setIsReviewModalOpen(false);

      // Refetch reviews to update the list
      refetchReviews();
    } catch (error: any) {
      console.error("Error submitting review:", error);

      // Handle different error response structures
      let errorMessage = "Failed to submit review. Please try again.";

      if (error?.data) {
        if (typeof error.data === "string") {
          // Direct string message like "You have already reviewed this product from this order"
          errorMessage = error.data;
        } else if (error.data?.message) {
          // Nested message object
          errorMessage = error.data.message;
        }
      } else if (error?.message) {
        errorMessage = error.message;
      }

      toast.error(errorMessage);
    }
  };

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
            <span className="text-gray-900">{product.name}</span>
          </nav>
        </div>
      </section>

      {/* Product Details */}
      <section className="py-12 w-full" style={{ backgroundColor: "#FFFFFF" }}>
        <div className="w-[80%] mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Product Images */}
            <div className="space-y-4">
              {/* Main Image */}
              <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl">
                <Image
                  src={productImages[currentImageIndex]}
                  alt={getProductName(product)}
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />

                {/* Badge */}
                {product.onStock && (
                  <div className="absolute top-4 left-4 z-10">
                    <Badge className="bg-green-500 text-white">In Stock</Badge>
                  </div>
                )}

                {/* Navigation Arrows */}
                {productImages.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full shadow-lg hover:bg-white transition-colors"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full shadow-lg hover:bg-white transition-colors"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnail Images */}
              {productImages.length > 1 && (
                <div className="flex space-x-2">
                  {productImages.map((image: string, index: number) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                        currentImageIndex === index
                          ? "border-gray-900"
                          : "border-gray-200"
                      }`}
                    >
                      <Image
                        src={image}
                        alt={`${getProductName(product)} ${index + 1}`}
                        fill
                        className="object-contain"
                        sizes="80px"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                  {getProductName(product)}
                </h1>

                {/* Rating */}
                <div className="flex items-center space-x-2 mb-4">
                  <div className="flex items-center">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.floor(product.averageRating || 0)
                            ? "text-yellow-400 fill-current"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-600">
                    {product.averageRating || 0} ({reviews?.length || 0}{" "}
                    reviews)
                  </span>
                </div>

                {/* Price */}
                <div className="flex items-center space-x-3 mb-6">
                  <span
                    className="text-3xl font-bold"
                    style={{ color: "#72AEC8" }}
                  >
                    ${product.price}
                  </span>
                  {/* Category Info */}
                  {product.categories?.name && (
                    <Badge variant="outline">{product.categories.name}</Badge>
                  )}
                </div>
              </div>

              {/* Description */}
              <div>
                <p className="text-gray-600 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Stock Status */}
              <div className="flex items-center space-x-2">
                <div
                  className={`w-3 h-3 rounded-full ${
                    product.onStock ? "bg-green-500" : "bg-red-500"
                  }`}
                />
                <span
                  className={`text-sm font-medium ${
                    product.onStock ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {product.onStock
                    ? `In Stock (${product.stockQuantity} available)`
                    : "Out of Stock"}
                </span>
              </div>

              {/* Quantity and Add to Cart */}
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <span className="text-sm font-medium">Quantity:</span>
                  <div className="flex items-center border rounded-lg">
                    <button
                      onClick={() => handleQuantityChange(-1)}
                      disabled={quantity <= 1}
                      className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="px-4 py-2 border-x">{quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(1)}
                      disabled={quantity >= product.stockQuantity}
                      className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex space-x-4">
                  <Button
                    onClick={handleAddToCart}
                    className="flex-1 bg-gray-900 hover:bg-blue-600 text-white font-medium py-3 text-base"
                    disabled={!product.onStock}
                  >
                    Add to Cart
                  </Button>
                  <Button variant="outline" size="lg" className="p-3">
                    <Heart className="h-5 w-5" />
                  </Button>
                  <Button variant="outline" size="lg" className="p-3">
                    <Share2 className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              {/* Features */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Truck className="h-5 w-5" />
                  <span>Free Shipping</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Shield className="h-5 w-5" />
                  <span>1 Year Warranty</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <RotateCcw className="h-5 w-5" />
                  <span>30 Day Returns</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Details Tabs */}
      <section className="py-12 w-full" style={{ backgroundColor: "#F3F3F3" }}>
        <div className="w-[80%] mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            {/* Tab Navigation */}
            <div className="flex border-b border-gray-200 mb-8">
              {["description", "specifications", "reviews"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setSelectedTab(tab)}
                  className={`px-6 py-3 font-medium text-sm uppercase transition-colors ${
                    selectedTab === tab
                      ? "text-gray-900 border-b-2 border-gray-900"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="space-y-6">
              {selectedTab === "description" && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-gray-900">
                    Product Information
                  </h3>
                  <div className="space-y-4">
                    <p className="text-gray-600 leading-relaxed">
                      {product.description}
                    </p>
                    {product.categories?.name && (
                      <div className="flex justify-between py-2 border-b border-gray-200">
                        <span className="font-medium text-gray-900">
                          Category:
                        </span>
                        <span className="text-gray-600">
                          {product.categories.name}
                        </span>
                      </div>
                    )}
                    {product.brand?.name && (
                      <div className="flex justify-between py-2 border-b border-gray-200">
                        <span className="font-medium text-gray-900">
                          Brand:
                        </span>
                        <span className="text-gray-600">
                          {product.brand.name}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between py-2 border-b border-gray-200">
                      <span className="font-medium text-gray-900">
                        Stock Quantity:
                      </span>
                      <span className="text-gray-600">
                        {product.stockQuantity}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {selectedTab === "specifications" && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-gray-900">
                    Product Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex justify-between py-2 border-b border-gray-200">
                      <span className="font-medium text-gray-900">Price:</span>
                      <span className="text-gray-600">${product.price}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-200">
                      <span className="font-medium text-gray-900">
                        Stock Status:
                      </span>
                      <span className="text-gray-600">
                        {product.onStock ? "In Stock" : "Out of Stock"}
                      </span>
                    </div>
                    {product.averageRating && (
                      <div className="flex justify-between py-2 border-b border-gray-200">
                        <span className="font-medium text-gray-900">
                          Rating:
                        </span>
                        <span className="text-gray-600">
                          {product.averageRating}/5
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {selectedTab === "reviews" && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        Customer Reviews
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <div className="flex items-center">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < Math.floor(product.averageRating || 0)
                                    ? "text-yellow-400 fill-current"
                                    : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="font-medium">
                            {product.averageRating || 0}
                          </span>
                        </div>
                        <span>•</span>
                        <span>{reviews?.length || 0} reviews</span>
                      </div>
                    </div>
                    {(() => {
                      if (!userLoggedIn) {
                        return (
                          <Button
                            variant="outline"
                            onClick={() =>
                              toast.info("Please login to write a review")
                            }
                            className="bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                          >
                            Login to Review
                          </Button>
                        );
                      }

                      const userOrders = userOrdersResponse?.data?.data || [];
                      const canReview = userOrders.some(
                        (order: any) =>
                          order.paymentStatus === "PAID" &&
                          order.orderItems?.some(
                            (item: any) => item.product.id === params.id
                          )
                      );

                      if (!canReview) {
                        return (
                          <Button
                            variant="outline"
                            disabled
                            className="bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed"
                            title="You can only review products you have purchased"
                          >
                            Purchase to Review
                          </Button>
                        );
                      }

                      return (
                        <Button
                          variant="outline"
                          onClick={() => setIsReviewModalOpen(true)}
                          className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                        >
                          Write a Review
                        </Button>
                      );
                    })()}
                  </div>

                  {/* Reviews from API */}
                  <div className="space-y-6">
                    {reviews && reviews.length > 0 ? (
                      reviews.map((review: any) => (
                        <Card
                          key={review.id}
                          className="p-6 bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-start space-x-4">
                            {/* User Avatar */}
                            <Avatar className="w-12 h-12 border-2 border-gray-100">
                              <AvatarImage
                                src={review.customer?.profileImg}
                                alt={review.customer?.name || "User"}
                              />
                              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold text-lg">
                                {review.customer?.name
                                  ?.charAt(0)
                                  ?.toUpperCase() || "U"}
                              </AvatarFallback>
                            </Avatar>

                            {/* Review Content */}
                            <div className="flex-1 min-w-0">
                              {/* User Info and Rating */}
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3">
                                <div className="flex items-center space-x-2 mb-2 sm:mb-0">
                                  <span className="font-semibold text-gray-900 text-lg">
                                    {review.customer?.name || "Anonymous User"}
                                  </span>
                                  {review.order?.paymentStatus === "PAID" && (
                                    <Badge
                                      variant="secondary"
                                      className="text-xs bg-green-100 text-green-700"
                                    >
                                      Verified Purchase
                                    </Badge>
                                  )}
                                </div>

                                {/* Rating Stars */}
                                <div className="flex items-center space-x-2">
                                  <div className="flex items-center">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                      <Star
                                        key={i}
                                        className={`h-5 w-5 ${
                                          i < review.rating
                                            ? "text-yellow-400 fill-current"
                                            : "text-gray-300"
                                        }`}
                                      />
                                    ))}
                                  </div>
                                  <span className="text-sm font-medium text-gray-700 bg-gray-100 px-2 py-1 rounded">
                                    {review.rating}/5
                                  </span>
                                </div>
                              </div>

                              {/* Review Text */}
                              <div className="space-y-3">
                                <p className="text-gray-700 leading-relaxed text-base">
                                  {review.comment}
                                </p>

                                {/* Review Meta Info */}
                                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 pt-2 border-t border-gray-100">
                                  {review.createdAt && (
                                    <span className="flex items-center gap-1">
                                      <span>📅</span>
                                      {new Date(
                                        review.createdAt
                                      ).toLocaleDateString("en-US", {
                                        year: "numeric",
                                        month: "long",
                                        day: "numeric",
                                      })}
                                    </span>
                                  )}
                                  {review.order?.status && (
                                    <span className="flex items-center gap-1">
                                      <span>�</span>
                                      Order {review.order.status.toLowerCase()}
                                    </span>
                                  )}
                                  {review.order?.paymentStatus === "PAID" && (
                                    <span className="flex items-center gap-1 text-green-600">
                                      <span>✅</span>
                                      Verified Purchase
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </Card>
                      ))
                    ) : (
                      <div className="text-center py-12">
                        <div className="max-w-sm mx-auto">
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Star className="h-8 w-8 text-gray-400" />
                          </div>
                          <h4 className="text-lg font-semibold text-gray-900 mb-2">
                            No reviews yet
                          </h4>
                          <p className="text-gray-500 mb-4">
                            Be the first to share your thoughts about this
                            product!
                          </p>
                          <Button
                            variant="outline"
                            onClick={() => setIsReviewModalOpen(true)}
                            className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                          >
                            Write the First Review
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      <section className="py-16 w-full" style={{ backgroundColor: "#FFFFFF" }}>
        <div className="w-[80%] mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 uppercase mb-2">
              Related Products
            </h2>
            {product?.categories?.name && (
              <p className="text-gray-600 text-lg">
                More products from{" "}
                <span className="font-semibold">{product.categories.name}</span>{" "}
                category
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {(() => {
              return null;
            })()}
            {relatedProducts.length > 0 ? (
              relatedProducts.slice(0, 4).map((relatedProduct, index) => {
                return (
                  <Card
                    key={index}
                    className="group overflow-hidden border-0 p-0 shadow-lg hover:shadow-2xl transition-all duration-500 bg-white rounded-xl transform hover:-translate-y-2"
                  >
                    <CardContent className="p-0">
                      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 rounded-t-xl">
                        <Image
                          src={getProductImage(relatedProduct)}
                          alt={relatedProduct.title}
                          fill
                          className="object-contain group-hover:scale-110 transition-transform duration-500"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                          <Link href={`/product/${relatedProduct.id}`}>
                            <Button
                              className="bg-gray-900 hover:bg-blue-600 text-white font-medium px-6 py-2 rounded-lg transition-all duration-300 transform scale-90 group-hover:scale-100"
                              size="sm"
                            >
                              View Product
                            </Button>
                          </Link>
                        </div>
                      </div>
                      <div className="p-6 text-center space-y-3">
                        <h3 className="font-semibold text-gray-900 text-base leading-tight">
                          {relatedProduct.title}
                        </h3>
                        <span
                          className="text-2xl font-bold tracking-tight block"
                          style={{ color: "#72AEC8" }}
                        >
                          ${relatedProduct.price}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-gray-500 text-lg">
                  No related products found in this category.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Review Modal */}
      <Dialog open={isReviewModalOpen} onOpenChange={setIsReviewModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Write a Review</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Rating Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rating
              </label>
              <div className="flex items-center space-x-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setReviewRating(i + 1)}
                    className="p-1"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        i < reviewRating
                          ? "text-yellow-400 fill-current"
                          : "text-gray-300"
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm text-gray-600">
                  ({reviewRating} star{reviewRating !== 1 ? "s" : ""})
                </span>
              </div>
            </div>

            {/* Review Text */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Review
              </label>
              <Textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Write your review here..."
                className="w-full min-h-[100px]"
                rows={4}
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsReviewModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleSubmitReview}
                disabled={isCreatingReview}
              >
                {isCreatingReview ? "Submitting..." : "Submit Review"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProductDetailsPage;
