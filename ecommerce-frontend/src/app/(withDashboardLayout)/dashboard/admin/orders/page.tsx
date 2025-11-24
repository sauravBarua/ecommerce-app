"use client";
import {
  useGetAllOrderQuery,
  useUpdateOrderStatusMutation,
} from "@/redux/api/orderApi";
import Image from "next/image";
import { useState, useEffect, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Package, AlertCircle } from "lucide-react";
import { toast } from "sonner";

type OrderItem = {
  id: string;
  quantity: number;
  product: {
    id: string;
    title: string;
    productImages: string[];
    price: number;
  };
};

type Order = {
  id: string;
  totalAmount: number;
  paymentStatus: string;
  status: string;
  createdAt: string;
  orderItems: OrderItem[];
  customer: {
    id: string;
    name: string;
    email: string;
  };
};

const AdminOrdersPage = () => {
  const { data, isLoading, error } = useGetAllOrderQuery({});
  const [updateOrderStatus] = useUpdateOrderStatusMutation();

  // Handle different possible data structures with useMemo
  const orders = useMemo(() => {
    return data?.data?.data || data?.data || data || [];
  }, [data]);

  // Track status updates for each row
  const [statuses, setStatuses] = useState<{ [key: string]: string }>({});
  const [loadingIds, setLoadingIds] = useState<string[]>([]);

  // Initialize statuses when orders are loaded
  useEffect(() => {
    if (orders.length > 0) {
      const initialStatuses = orders.reduce(
        (acc: any, order: Order) => ({ ...acc, [order.id]: order.status }),
        {}
      );
      setStatuses(initialStatuses);
    }
  }, [orders]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setStatuses((prev) => ({ ...prev, [orderId]: newStatus }));
    setLoadingIds((prev) => [...prev, orderId]);

    try {
      await updateOrderStatus({ id: orderId, data: { status: newStatus } });
      toast.success("Order status updated successfully");
    } catch (error) {
      console.error("Failed to update status:", error);
      toast.error("Failed to update order status");
      // Revert the status change
      setStatuses((prev) => ({
        ...prev,
        [orderId]:
          orders.find((o: Order) => o.id === orderId)?.status || "PENDING",
      }));
    } finally {
      setLoadingIds((prev) => prev.filter((id) => id !== orderId));
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading orders...</span>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Error Loading Orders</h3>
            <p className="text-gray-600">
              Unable to fetch orders. Please try again later.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Orders Found</h3>
            <p className="text-gray-600">There are no orders to display.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            All Orders ({orders.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">Order ID</TableHead>
                  <TableHead className="w-[40%]">Product Details</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>Payment Status</TableHead>
                  <TableHead>Delivery Status</TableHead>
                  <TableHead>Order Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order: Order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-xs">
                      #{order.id.slice(-8)}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-2">
                        {order?.orderItems?.map((item: OrderItem) => (
                          <div
                            key={item.id}
                            className="flex items-center space-x-3"
                          >
                            <Image
                              src={
                                Array.isArray(item.product?.productImages)
                                  ? item.product.productImages[0] ||
                                    "/placeholder.jpg"
                                  : item.product?.productImages ||
                                    "/placeholder.jpg"
                              }
                              alt={item.product?.title || "Product"}
                              width={50}
                              height={50}
                              className="rounded-md object-cover"
                            />
                            <div className="flex-1">
                              <p className="font-semibold text-sm">
                                {item.product?.title}
                              </p>
                              <div className="flex justify-between items-center text-sm text-muted-foreground">
                                <span>${item.product?.price}</span>
                                <span>Qty: {item.quantity}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">
                          {order?.customer?.name || "N/A"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {order?.customer?.email || "N/A"}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold">
                      ${order.totalAmount}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          order.paymentStatus === "PAID"
                            ? "default"
                            : "secondary"
                        }
                        className={
                          order.paymentStatus === "PAID"
                            ? "bg-green-100 text-green-800 hover:bg-green-200"
                            : "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                        }
                      >
                        {order.paymentStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {loadingIds.includes(order.id) ? (
                        <div className="flex items-center">
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          <span className="text-sm">Updating...</span>
                        </div>
                      ) : (
                        <Select
                          value={
                            statuses[order.id] || order.status || "PENDING"
                          }
                          onValueChange={(value) =>
                            handleStatusChange(order.id, value)
                          }
                        >
                          <SelectTrigger className="w-[130px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PENDING">PENDING</SelectItem>
                            <SelectItem value="SHIPPED">SHIPPED</SelectItem>
                            <SelectItem value="DELIVERED">DELIVERED</SelectItem>
                            <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminOrdersPage;
