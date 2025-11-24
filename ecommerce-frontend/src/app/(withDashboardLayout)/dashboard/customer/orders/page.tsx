"use client";

import { useState } from "react";
import {
  useGetMyOrderQuery,
  useDeleteOrderMutation,
} from "@/redux/api/orderApi";
import { useCreateReviewMutation } from "@/redux/api/reviewApi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Package,
  CreditCard,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  CalendarDays,
  DollarSign,
  Trash2,
  Star,
  Edit3,
  Download,
  FileText,
} from "lucide-react";
import Image from "next/image";
import { useInvoicePDFGenerator } from "@/components/features/PDFGenerator";
// Helper function to format date
const formatDateDistance = (date: string) => {
  const now = new Date();
  const orderDate = new Date(date);
  const diffInMs = now.getTime() - orderDate.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays === 0) return "Today";
  if (diffInDays === 1) return "1 day ago";
  if (diffInDays < 7) return `${diffInDays} days ago`;
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
  return `${Math.floor(diffInDays / 30)} months ago`;
};

type OrderItem = {
  id: string;
  quantity: number;
  product: {
    id: string;
    title: string;
    name?: string;
    productImages: string | string[];
    price: number;
  };
};

type Order = {
  id: string;
  status: "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  paymentStatus: "PAID" | "UNPAID" | "FAILED" | "REFUNDED";
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
  orderItems: OrderItem[];
  customer?: {
    id: string;
    name: string;
    Address?: any;
  };
  payment?: {
    id: string;
    amount: number;
    status: string;
    transactionId: string;
  };
};

const CustomerOrdersPage = () => {
  const [deletingOrderId, setDeletingOrderId] = useState<string | null>(null);
  const { data, isLoading, error } = useGetMyOrderQuery({});
  const [deleteOrder] = useDeleteOrderMutation();
  const [createReview, { isLoading: isCreatingReview }] =
    useCreateReviewMutation();

  // Initialize PDF generator with custom branding
  const { generatePDF } = useInvoicePDFGenerator({
    companyName: "Paris E-Commerce",
    companyEmail: "support@parisecommerce.com",
    companyPhone: "+1 (555) 123-4567",
    brandColor: "#72AEC8",
  });

  // Review modal state
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string>("");
  const [selectedProductId, setSelectedProductId] = useState<string>("");

  // Handle order deletion
  const handleDeleteOrder = async (orderId: string) => {
    try {
      setDeletingOrderId(orderId);
      await deleteOrder(orderId).unwrap();
      toast.success("Order deleted successfully");
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete order");
    } finally {
      setDeletingOrderId(null);
    }
  };

  // Handle opening review modal
  const handleOpenReviewModal = (orderId: string, productId: string) => {
    setSelectedOrderId(orderId);
    setSelectedProductId(productId);
    setIsReviewModalOpen(true);
  };

  // Handle review submission
  const handleSubmitReview = async () => {
    if (!reviewText.trim()) {
      toast.error("Please write a review comment");
      return;
    }

    try {
      const reviewData = {
        orderId: selectedOrderId,
        productId: selectedProductId,
        rating: reviewRating,
        comment: reviewText,
      };

      await createReview(reviewData).unwrap();
      toast.success("Review submitted successfully!");

      // Reset form
      setReviewText("");
      setReviewRating(5);
      setIsReviewModalOpen(false);
      setSelectedOrderId("");
      setSelectedProductId("");
    } catch (error: any) {
      console.error("Error submitting review:", error);
      toast.error(
        error?.data?.message || "Failed to submit review. Please try again."
      );
    }
  };

  // Helper function to get product image
  const getProductImage = (productImages: string | string[]) => {
    if (Array.isArray(productImages) && productImages.length > 0) {
      return productImages[0];
    }
    if (typeof productImages === "string") {
      return productImages;
    }
    return "/images/placeholder.jpg";
  };

  // Helper function to get product name
  const getProductName = (product: OrderItem["product"]) => {
    return product.name || product.title || "Product Name";
  };

  // Helper function to get status color and icon
  const getStatusDetails = (status: Order["status"]) => {
    switch (status) {
      case "PENDING":
        return {
          color: "bg-yellow-100 text-yellow-800 border-yellow-200",
          icon: Clock,
          label: "Pending",
        };
      case "SHIPPED":
        return {
          color: "bg-purple-100 text-purple-800 border-purple-200",
          icon: Truck,
          label: "Shipped",
        };
      case "DELIVERED":
        return {
          color: "bg-green-100 text-green-800 border-green-200",
          icon: CheckCircle,
          label: "Delivered",
        };
      case "CANCELLED":
        return {
          color: "bg-red-100 text-red-800 border-red-200",
          icon: XCircle,
          label: "Cancelled",
        };
      default:
        return {
          color: "bg-gray-100 text-gray-800 border-gray-200",
          icon: Clock,
          label: status,
        };
    }
  };

  // Helper function to get payment status color
  const getPaymentStatusDetails = (status: Order["paymentStatus"]) => {
    switch (status) {
      case "PAID":
        return {
          color: "bg-green-100 text-green-800 border-green-200",
          label: "Paid",
        };
      case "UNPAID":
        return {
          color: "bg-yellow-100 text-yellow-800 border-yellow-200",
          label: "Unpaid",
        };
      default:
        return {
          color: "bg-gray-100 text-gray-800 border-gray-200",
          label: status,
        };
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Failed to Load Orders
              </h3>
              <p className="text-gray-600">
                There was an error loading your orders. Please try again later.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Extract orders from the API response structure
  // Based on your API: { success, message, data: { meta, data: [] } }
  const orders: Order[] = data?.data?.data || [];

  if (!Array.isArray(orders) || orders.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
        </div>
        <div className="flex items-center justify-center min-h-[400px]">
          <Card className="w-full max-w-md">
            <CardContent className="pt-6">
              <div className="text-center">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No Orders Yet
                </h3>
                <p className="text-gray-600 mb-4">
                  You haven&apos;t placed any orders yet. Start shopping to see
                  your orders here.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
        <div className="text-sm text-gray-500">
          {orders.length} order{orders.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {orders.map((order) => {
          const statusDetails = getStatusDetails(order.status);
          const paymentDetails = getPaymentStatusDetails(order.paymentStatus);
          const StatusIcon = statusDetails.icon;

          return (
            <Card key={order.id} className="overflow-hidden">
              <CardHeader className="bg-gray-50 border-b">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">
                      Order #{order.id.slice(-8)}
                    </CardTitle>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <CalendarDays className="h-4 w-4" />
                        <span>{formatDateDistance(order.createdAt)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <DollarSign className="h-4 w-4" />
                        <span className="font-medium">
                          ${order.totalAmount}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={`${paymentDetails.color} border`}>
                      <CreditCard className="h-3 w-3 mr-1" />
                      {paymentDetails.label}
                    </Badge>
                    <Badge className={`${statusDetails.color} border`}>
                      <StatusIcon className="h-3 w-3 mr-1" />
                      {statusDetails.label}
                    </Badge>

                    {/* Download Invoice Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => generatePDF(order)}
                      className="ml-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200 hover:border-blue-300"
                      title="Download Invoice"
                    >
                      <Download className="h-3 w-3 mr-1" />
                      Invoice
                    </Button>

                    {(order.status === "CANCELLED" ||
                      order.status === "PENDING") &&
                      order.paymentStatus !== "PAID" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteOrder(order.id)}
                          disabled={deletingOrderId === order.id}
                          className="ml-2 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 hover:border-red-300"
                        >
                          {deletingOrderId === order.id ? (
                            <>
                              <div className="mr-1 h-3 w-3 animate-spin rounded-full border-2 border-red-600 border-t-transparent" />
                              Deleting...
                            </>
                          ) : (
                            <>
                              <Trash2 className="h-3 w-3 mr-1" />
                              Delete
                            </>
                          )}
                        </Button>
                      )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-6">
                <div className="space-y-4">
                  {order.orderItems && order.orderItems.length > 0 ? (
                    order.orderItems.map((item, index) => (
                      <div key={item.id || index}>
                        <div className="flex items-center space-x-4">
                          <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                            <Image
                              src={getProductImage(item.product.productImages)}
                              alt={getProductName(item.product)}
                              fill
                              className="object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = "/images/placeholder.jpg";
                              }}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-gray-900 truncate">
                              {getProductName(item.product)}
                            </h4>
                            <div className="flex items-center space-x-4 text-sm text-gray-600">
                              <span>Quantity: {item.quantity}</span>
                              <span className="font-medium text-gray-900">
                                ${item.product.price}
                              </span>
                            </div>
                          </div>
                          <div className="text-right space-y-2">
                            <div className="font-medium text-gray-900">
                              ${(item.product.price * item.quantity).toFixed(2)}
                            </div>
                            {order.paymentStatus === "PAID" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  handleOpenReviewModal(
                                    order.id,
                                    item.product.id
                                  )
                                }
                                className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-300"
                              >
                                <Edit3 className="h-3 w-3 mr-1" />
                                Write Review
                              </Button>
                            )}
                          </div>
                        </div>
                        {index < order.orderItems.length - 1 && (
                          <Separator className="mt-4" />
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Package className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                      <p>No items in this order</p>
                    </div>
                  )}
                </div>

                {/* Order Summary */}
                <div className="mt-6 pt-4 border-t">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">
                      {order.orderItems?.length || 0} item
                      {(order.orderItems?.length || 0) !== 1 ? "s" : ""}
                    </span>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-gray-900">
                        Total: ${order.totalAmount}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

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
                onClick={() => {
                  setIsReviewModalOpen(false);
                  setReviewText("");
                  setReviewRating(5);
                }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleSubmitReview}
                disabled={isCreatingReview}
                className="bg-blue-600 hover:bg-blue-700 text-white"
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

export default CustomerOrdersPage;
