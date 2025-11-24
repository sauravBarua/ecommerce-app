import { IAuthUser } from "../../../interfaces/common";
import prisma from "../../../shared/prisma";
import ApiError from "../../../errors/ApiError";
import httpStatus from "http-status";
import { IDashboardMetrics } from "./meta.interface";
import { UserRole } from "@prisma/client";

export const MetaService = {
  fetchDashboardMetaData: async (
    user: IAuthUser
  ): Promise<IDashboardMetrics> => {
    if (!user?.email || !user?.role) {
      throw new ApiError(httpStatus.UNAUTHORIZED, "User not authenticated");
    }

    switch (user.role) {
      case UserRole.SUPER_ADMIN:
        return getSuperAdminMetaData();
      case UserRole.ADMIN:
        return getAdminMetaData();
      case UserRole.CUSTOMER:
        return getCustomerMetaData(user);
      default:
        throw new ApiError(httpStatus.FORBIDDEN, "Invalid user role");
    }
  },
};

const getSuperAdminMetaData = async (): Promise<IDashboardMetrics> => {
  const [
    adminCount,
    customerCount,
    orderCount,
    productCount,
    totalRevenue,
    recentOrders,
    topProducts,
    reviewMetrics,
  ] = await prisma.$transaction([
    prisma.admin.count(),
    prisma.customer.count(),
    prisma.order.count(),
    prisma.product.count(),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { status: "PAID" },
    }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        customer: true,
        orderItems: {
          include: {
            product: true,
          },
        },
      },
    }),
    prisma.product.findMany({
      take: 5,
      orderBy: { averageRating: "desc" },
      include: {
        categories: true,
      },
    }),
    prisma.review.aggregate({
      _count: true,
      _avg: {
        rating: true,
      },
    }),
  ]);

  return {
    adminCount,
    customerCount,
    orderCount,
    productCount,
    totalRevenue: totalRevenue._sum.amount || 0,
    recentOrders,
    topProducts,
    totalReviews: reviewMetrics._count,
    averageRating: Number(reviewMetrics._avg.rating?.toFixed(1)) || 0,
  };
};

const getAdminMetaData = async (): Promise<IDashboardMetrics> => {
  const [
    orderCount,
    productCount,
    totalRevenue,
    recentOrders,
    topProducts,
    reviewMetrics,
  ] = await prisma.$transaction([
    prisma.order.count(),
    prisma.product.count(),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { status: "PAID" },
    }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        customer: true,
        orderItems: {
          include: {
            product: true,
          },
        },
      },
    }),
    prisma.product.findMany({
      take: 5,
      orderBy: { averageRating: "desc" },
      include: {
        categories: true,
      },
    }),
    prisma.review.aggregate({
      _count: true,
      _avg: {
        rating: true,
      },
    }),
  ]);

  return {
    orderCount,
    productCount,
    totalRevenue: totalRevenue._sum.amount || 0,
    recentOrders,
    topProducts,
    totalReviews: reviewMetrics._count,
    averageRating: Number(reviewMetrics._avg.rating?.toFixed(1)) || 0,
  };
};

const getCustomerMetaData = async (
  user: IAuthUser
): Promise<IDashboardMetrics> => {
  if (!user?.email) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "User email is required");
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

  const [
    orderCount,
    orders,
    reviewMetrics,
    totalSpent,
  ] = await prisma.$transaction([
    prisma.order.count({
      where: { customerId: customer.id },
    }),
    prisma.order.findMany({
      where: { customerId: customer.id },
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        orderItems: {
          include: {
            product: true,
          },
        },
      },
    }),
    prisma.review.aggregate({
      where: { customerId: customer.id },
      _count: true,
      _avg: {
        rating: true,
      },
    }),
    prisma.payment.aggregate({
      where: {
        order: {
          customerId: customer.id,
        },
        status: "PAID",
      },
      _sum: {
        amount: true,
      },
    }),
  ]);

  return {
    orderCount,
    totalRevenue: totalSpent._sum.amount || 0,
    recentOrders: orders,
    totalReviews: reviewMetrics._count,
    averageRating: Number(reviewMetrics._avg.rating?.toFixed(1)) || 0,
  };
};
