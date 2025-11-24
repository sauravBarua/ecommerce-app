"use client";

import { useGetMyOrderQuery } from "@/redux/api/orderApi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  CreditCard,
  CheckCircle,
  Clock,
  XCircle,
  CalendarDays,
  DollarSign,
  Receipt,
  Hash,
} from "lucide-react";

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

// Helper function to format full date
const formatFullDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

type Payment = {
  id: string;
  amount: number;
  status: "PAID" | "UNPAID" | "FAILED" | "REFUNDED";
  transactionId: string;
  createdAt: string;
  updatedAt: string;
  orderId: string;
  paymentGatewayData?: string;
};

type Order = {
  id: string;
  status: "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  paymentStatus: "PAID" | "UNPAID" | "FAILED" | "REFUNDED";
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
  orderItems: Array<{
    id: string;
    quantity: number;
    product: {
      id: string;
      name: string;
      price: number;
    };
  }>;
  payment?: Payment;
};

const PaymentHistoryPage = () => {
  const { data, isLoading, error } = useGetMyOrderQuery({});

  // Helper function to get payment status details
  const getPaymentStatusDetails = (status: Payment["status"]) => {
    switch (status) {
      case "PAID":
        return {
          color: "bg-green-100 text-green-800 border-green-200",
          icon: CheckCircle,
          label: "Paid",
        };
      case "UNPAID":
        return {
          color: "bg-yellow-100 text-yellow-800 border-yellow-200",
          icon: Clock,
          label: "Unpaid",
        };
      case "FAILED":
        return {
          color: "bg-red-100 text-red-800 border-red-200",
          icon: XCircle,
          label: "Failed",
        };
      case "REFUNDED":
        return {
          color: "bg-gray-100 text-gray-800 border-gray-200",
          icon: Receipt,
          label: "Refunded",
        };
      default:
        return {
          color: "bg-gray-100 text-gray-800 border-gray-200",
          icon: Clock,
          label: status,
        };
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Payment History</h1>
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
                Failed to Load Payment History
              </h3>
              <p className="text-gray-600">
                There was an error loading your payment history. Please try
                again later.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Extract orders and filter for payments
  const orders: Order[] = data?.data?.data || [];
  const paymentsWithOrders = orders
    .filter((order) => order.payment) // Only orders with payment data
    .map((order) => ({
      ...order.payment!,
      order: {
        id: order.id,
        status: order.status,
        totalAmount: order.totalAmount,
        itemCount: order.orderItems?.length || 0,
        createdAt: order.createdAt,
      },
    }))
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ); // Sort by newest first

  if (paymentsWithOrders.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Payment History</h1>
        </div>
        <div className="flex items-center justify-center min-h-[400px]">
          <Card className="w-full max-w-md">
            <CardContent className="pt-6">
              <div className="text-center">
                <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No Payment History
                </h3>
                <p className="text-gray-600 mb-4">
                  You haven&apos;t made any payments yet. Your payment history
                  will appear here once you complete orders.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Calculate totals
  const totalPaid = paymentsWithOrders
    .filter((payment) => payment.status === "PAID")
    .reduce((sum, payment) => sum + payment.amount, 0);

  const totalPending = paymentsWithOrders
    .filter((payment) => payment.status === "UNPAID")
    .reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Payment History</h1>
        <div className="text-sm text-gray-500">
          {paymentsWithOrders.length} payment
          {paymentsWithOrders.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Paid</p>
                <p className="text-2xl font-bold text-gray-900">${totalPaid}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${totalPending}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Receipt className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Total Transactions
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {paymentsWithOrders.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment History List */}
      <div className="space-y-4">
        {paymentsWithOrders.map((payment) => {
          const statusDetails = getPaymentStatusDetails(payment.status);
          const StatusIcon = statusDetails.icon;

          return (
            <Card key={payment.id} className="overflow-hidden">
              <CardHeader className="bg-gray-50 border-b">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg flex items-center space-x-2">
                      <Receipt className="h-5 w-5 text-gray-600" />
                      <span>Payment #{payment.transactionId.slice(-8)}</span>
                    </CardTitle>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <CalendarDays className="h-4 w-4" />
                        <span>{formatDateDistance(payment.createdAt)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Hash className="h-4 w-4" />
                        <span>Order #{payment.orderId.slice(-8)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900">
                        ${payment.amount}
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatFullDate(payment.createdAt)}
                      </div>
                    </div>
                    <Badge className={`${statusDetails.color} border`}>
                      <StatusIcon className="h-3 w-3 mr-1" />
                      {statusDetails.label}
                    </Badge>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Payment Details */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">
                      Payment Details
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Transaction ID:</span>
                        <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                          {payment.transactionId}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Payment Method:</span>
                        <span className="flex items-center">
                          <CreditCard className="h-4 w-4 mr-1" />
                          Stripe
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Amount:</span>
                        <span className="font-medium">${payment.amount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <Badge
                          className={`${statusDetails.color} border text-xs`}
                        >
                          {statusDetails.label}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Order Details */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">
                      Order Details
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Order ID:</span>
                        <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                          {payment.orderId.slice(-12)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Items:</span>
                        <span>
                          {payment.order.itemCount} item
                          {payment.order.itemCount !== 1 ? "s" : ""}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total:</span>
                        <span className="font-medium">
                          ${payment.order.totalAmount}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Order Status:</span>
                        <span className="capitalize text-gray-900">
                          {payment.order.status.toLowerCase()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {payment.status === "PAID" && payment.paymentGatewayData && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center text-sm text-green-600">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      <span>Payment processed successfully via Stripe</span>
                    </div>
                  </div>
                )}

                {payment.status === "FAILED" && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center text-sm text-red-600">
                      <XCircle className="h-4 w-4 mr-2" />
                      <span>
                        Payment failed - please try again or contact support
                      </span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default PaymentHistoryPage;
