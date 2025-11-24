import { IAuthUser } from "../../../interfaces/common";
import prisma from "../../../shared/prisma";
import ApiError from "../../../errors/ApiError";
import httpStatus from "http-status";
import { IPaginationOptions } from "../../../interfaces/pagination";
import { paginationHelper } from "../../../helpers/paginationHelper";
import { ICreateOrderPayload } from "./order.interface";
import { OrderStatus } from "@prisma/client";

const createOrder = async (user: IAuthUser, payload: ICreateOrderPayload) => {
  if (!user?.email) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "User is not authenticated");
  }

  if (!payload?.items?.length) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "No items provided in the order"
    );
  }

  const customer = await prisma.customer.findFirst({
    where: {
      user: {
        email: user.email,
      },
    },
  });

  if (!customer) {
    throw new ApiError(httpStatus.NOT_FOUND, "Customer not found");
  }

  // Validate all products and calculate total amount
  const orderItemsWithProducts = await Promise.all(
    payload.items.map(async (item: any) => {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        throw new ApiError(
          httpStatus.NOT_FOUND,
          `Product with ID ${item.productId} not found`
        );
      }

      if (!product.onStock || product.stockQuantity < item.quantity) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          `Insufficient stock for product ${product.name}. Available: ${product.stockQuantity}`
        );
      }

      return {
        product,
        quantity: item.quantity,
      };
    })
  );

  const totalAmount = orderItemsWithProducts.reduce(
    (sum, { product, quantity }) => sum + product.price * quantity,
    0
  );

  try {
    const result = await prisma.$transaction(async (tx: any) => {
      // Create order
      const order = await tx.order.create({
        data: {
          customerId: customer.id,
          status: OrderStatus.PENDING,
        },
      });

      // Create order items and update stock
      await Promise.all(
        orderItemsWithProducts.map(async ({ product, quantity }) => {
          await tx.orderItem.create({
            data: {
              orderId: order.id,
              productId: product.id,
              quantity: quantity,
            },
          });

          await tx.product.update({
            where: { id: product.id },
            data: {
              stockQuantity: {
                decrement: quantity,
              },
            },
          });
        })
      );

      // Create payment record
      const transactionId = `TXN-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`;
      await tx.payment.create({
        data: {
          orderId: order.id,
          amount: totalAmount,
          transactionId,
        },
      });

      return order.id;
    });
    const createdOrder = await prisma.order.findUnique({
      where: { id: result },
      include: {
        orderItems: {
          include: {
            product: {
              include: {
                categories: true,
              },
            },
          },
        },
        payment: true,
        customer: {
          select: {
            id: true,
            name: true,
            user: {
              select: {
                email: true,
              },
            },
            contactNumber: true,
            Address: {
              // Related Address model
              select: {
                id: true,
                street: true,
                city: true,
                state: true,
                postalCode: true,
                country: true,
              },
            },
          },
        },
        Address: {
          // Order's own address relation
          select: {
            id: true,
            street: true,
            city: true,
            state: true,
            postalCode: true,
            country: true,
          },
        },
      },
    });

    if (!createdOrder) {
      throw new ApiError(
        httpStatus.INTERNAL_SERVER_ERROR,
        "Failed to create order"
      );
    }

    return {
      ...createdOrder,
      totalAmount,
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Failed to process order"
    );
  }
};

const getOrders = async (options: IPaginationOptions) => {
  const { page, limit, skip } = paginationHelper.calculatePagination(options);
  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      skip,
      take: limit,
      include: {
        customer: {
          include: {
            user: true,
            Address: {
              // Customer's related address
              select: {
                id: true,
                street: true,
                city: true,
                state: true,
                postalCode: true,
                country: true,
              },
            },
          },
        },
        orderItems: {
          include: {
            product: {
              include: {
                categories: true,
              },
            },
          },
        },
        payment: true,
        Address: {
          // Order's own address relation
          select: {
            id: true,
            street: true,
            city: true,
            state: true,
            postalCode: true,
            country: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.order.count(),
  ]);

  const ordersWithTotalAmount = orders.map((order: any) => {
    const totalAmount =
      order.payment?.amount ||
      order.orderItems.reduce(
        (sum: number, item: any) => sum + item.product.price * item.quantity,
        0
      );

    return {
      ...order,
      totalAmount,
      customerEmail: order.customer.user.email,
    };
  });

  return {
    meta: {
      page,
      limit,
      total,
    },
    data: ordersWithTotalAmount,
  };
};

const getMyOrders = async (user: IAuthUser, options: IPaginationOptions) => {
  if (!user?.email) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "User is not authenticated");
  }

  const customer = await prisma.customer.findFirst({
    where: {
      user: {
        email: user.email,
      },
    },
  });

  if (!customer) {
    throw new ApiError(httpStatus.NOT_FOUND, "Customer not found");
  }

  const { page, limit, skip } = paginationHelper.calculatePagination(options);
  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where: { customerId: customer.id },
      skip,
      take: limit,
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
                productImages: true,
                categories: true,
              },
            },
          },
        },
        payment: true,
        customer: {
          select: {
            id: true,
            name: true,
            Address: {
              // Related Address model
              select: {
                id: true,
                street: true,
                city: true,
                state: true,
                postalCode: true,
                country: true,
              },
            },
          },
        },
        Address: {
          // Order's own address relation
          select: {
            id: true,
            street: true,
            city: true,
            state: true,
            postalCode: true,
            country: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.order.count({
      where: { customerId: customer.id },
    }),
  ]);

  const ordersWithTotalAmount = orders.map((order: any) => ({
    ...order,
    totalAmount:
      order.payment?.amount ||
      order.orderItems.reduce(
        (sum: number, item: any) => sum + item.product.price * item.quantity,
        0
      ),
  }));

  return {
    meta: {
      page,
      limit,
      total,
    },
    data: ordersWithTotalAmount,
  };
};

const changeDeliveryStatus = async (
  user: IAuthUser,
  orderId: string,
  payload: { status: OrderStatus }
) => {
  if (!user?.role || !["ADMIN", "SUPER_ADMIN"].includes(user.role)) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "Only administrators can change order status"
    );
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payment: true },
  });

  if (!order) {
    throw new ApiError(httpStatus.NOT_FOUND, "Order not found");
  }

  // Validate status transition
  const validTransitions: Partial<Record<OrderStatus, OrderStatus[]>> = {
    [OrderStatus.PENDING]: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
    [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED, OrderStatus.CANCELLED],
    [OrderStatus.DELIVERED]: [],
    [OrderStatus.CANCELLED]: [],
  };

  if (
    !validTransitions[order.status as OrderStatus]?.includes(payload.status)
  ) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `Cannot change order status from ${order.status} to ${payload.status}`
    );
  }

  const result = await prisma.order.update({
    where: { id: orderId },
    data: { status: payload.status },
    include: {
      customer: {
        include: {
          user: true,
        },
      },
      orderItems: {
        include: {
          product: true,
        },
      },
      payment: true,
    },
  });

  return result;
};

const deleteOrder = async (user: IAuthUser, orderId: string) => {
  if (!user?.email) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "User is not authenticated");
  }

  const customer = await prisma.customer.findFirst({
    where: {
      user: {
        email: user.email,
      },
    },
  });

  if (!customer) {
    throw new ApiError(httpStatus.NOT_FOUND, "Customer not found");
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      orderItems: true,
      payment: true,
    },
  });

  if (!order) {
    throw new ApiError(httpStatus.NOT_FOUND, "Order not found");
  }

  if (order.customerId !== customer.id) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "You are not authorized to delete this order"
    );
  }

  if (order.status !== OrderStatus.PENDING) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Only pending orders can be deleted"
    );
  }

  try {
    await prisma.$transaction(async (tx: any) => {
      // Restore stock quantity for each order item
      await Promise.all(
        order.orderItems.map(async (item: any) => {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stockQuantity: {
                increment: item.quantity,
              },
            },
          });
        })
      );

      // Delete related records
      await tx.payment.deleteMany({
        where: { orderId },
      });

      await tx.orderItem.deleteMany({
        where: { orderId },
      });

      await tx.order.delete({
        where: { id: orderId },
      });
    });

    return {
      success: true,
      message: "Order cancelled and deleted successfully",
    };
  } catch (error) {
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Failed to delete order"
    );
  }
};

export const OrderService = {
  createOrder,
  getMyOrders,
  getOrders,
  changeDeliveryStatus,
  deleteOrder,
};
