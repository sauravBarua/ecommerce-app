import httpStatus from "http-status";
import ApiError from "../../../errors/ApiError";
import { IAuthUser } from "../../../interfaces/common";
import prisma from "../../../shared/prisma";
import { IPaginationOptions } from "../../../interfaces/pagination";
import { paginationHelper } from "../../../helpers/paginationHelper";

interface IReviewPayload {
  productId: string;
  orderId: string;
  rating: number;
  comment: string;
}

const createReview = async (user: IAuthUser, payload: IReviewPayload) => {
  if (!user?.email) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "User is not authenticated");
  }

  if (!payload.productId) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Product ID is required");
  }

  if (!payload.rating || payload.rating < 1 || payload.rating > 5) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Rating must be between 1 and 5"
    );
  }

  try {
    // Get customer through user relation
    const customerData = await prisma.customer.findFirst({
      where: {
        user: {
          email: user.email,
        },
      },
    });

    if (!customerData) {
      throw new ApiError(httpStatus.NOT_FOUND, "Customer not found");
    }

    const orderData = await prisma.order.findUnique({
      where: {
        id: payload.orderId,
      },
      include: {
        orderItems: true,
      },
    });

    if (!orderData) {
      throw new ApiError(httpStatus.NOT_FOUND, "Order not found");
    }

    if (customerData.id !== orderData.customerId) {
      throw new ApiError(
        httpStatus.FORBIDDEN,
        "You can only review products from your own orders"
      );
    }

    const orderItem = orderData.orderItems.find(
      (item: any) => item.productId === payload.productId
    );

    if (!orderItem) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "The product is not part of the order"
      );
    }

    // Check if review already exists
    const existingReview = await prisma.review.findFirst({
      where: {
        orderId: orderData.id,
        productId: payload.productId,
        customerId: customerData.id,
      },
    });

    if (existingReview) {
      throw new ApiError(
        httpStatus.CONFLICT,
        "You have already reviewed this product from this order"
      );
    }

    return await prisma.$transaction(async (tx: any) => {
      const result = await tx.review.create({
        data: {
          orderId: orderData.id,
          productId: orderItem.productId,
          customerId: customerData.id,
          rating: payload.rating,
          comment: payload.comment || "", // Provide default empty string if comment is undefined
        },
        include: {
          product: true,
          customer: true,
        },
      });

      const averageRating = await tx.review.aggregate({
        where: { productId: payload.productId },
        _avg: {
          rating: true,
        },
      });

      await tx.product.update({
        where: {
          id: payload.productId,
        },
        data: {
          averageRating: Number(averageRating._avg.rating?.toFixed(1)) || 0,
        },
      });

      return result;
    });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Failed to create review"
    );
  }
};

const getAllFromDB = async (options: IPaginationOptions) => {
  const { page, limit, skip } = paginationHelper.calculatePagination(options);

  const [reviews, total] = await prisma.$transaction([
    prisma.review.findMany({
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        product: true,
        customer: true,
        order: true,
      },
    }),
    prisma.review.count(),
  ]);

  return {
    meta: {
      page,
      limit,
      total,
    },
    data: reviews,
  };
};

const getProductReviews = async (
  productId: string,
  options: IPaginationOptions
) => {
  const { page, limit, skip } = paginationHelper.calculatePagination(options);

  const [reviews, total] = await prisma.$transaction([
    prisma.review.findMany({
      where: {
        productId,
      },
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        customer: true,
        order: true,
      },
    }),
    prisma.review.count({
      where: {
        productId,
      },
    }),
  ]);

  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  return {
    meta: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage,
      hasPrevPage,
      nextPage: hasNextPage ? page + 1 : null,
      prevPage: hasPrevPage ? page - 1 : null,
    },
    data: reviews,
  };
};

export const ReviewService = {
  createReview,
  getAllFromDB,
  getProductReviews,
};
