import Stripe from "stripe";
import config from "../../../config";
import prisma from "../../../shared/prisma";
import { PaymentStatus, Prisma } from "@prisma/client";
import ApiError from "../../../errors/ApiError";
import httpStatus from "http-status";
import { ErrorUtils } from "../../../errors/errorUtils";

const stripe = new Stripe(config.stripe.secretKey!, {
  apiVersion: "2025-02-24.acacia",
});

const initPayment = async (orderId: string) => {
  try {
    // Validate input
    if (!orderId || typeof orderId !== "string") {
      throw new ApiError(httpStatus.BAD_REQUEST, "Valid order ID is required");
    }
    const order = await prisma.order.findUniqueOrThrow({
      where: { id: orderId },
      include: {
        customer: {
          include: {
            user: true,
            Address: {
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
        orderItems: { include: { product: true } },
        payment: true,
        Address: {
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

    if (!order.payment) {
      throw new ApiError(
        httpStatus.NOT_FOUND,
        "Payment record not found for this order"
      );
    }

    if (!order.orderItems || order.orderItems.length === 0) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Order has no items");
    }
    const lineItems = order.orderItems.map((item: any) => {
      // Validate and properly format product images for Stripe
      let productImages: string[] = [];

      if (item.product.productImages) {
        if (Array.isArray(item.product.productImages)) {
          // If it's already an array, filter and validate URLs
          productImages = item.product.productImages
            .filter(Boolean)
            .filter(
              (img: any) => typeof img === "string" && img.trim().length > 0
            )
            .slice(0, 8); // Stripe limits to 8 images
        } else if (typeof item.product.productImages === "string") {
          // If it's a single string, wrap in array
          productImages = [item.product.productImages].filter(Boolean);
        }
      }

      return {
        price_data: {
          currency: "usd",
          product_data: {
            images: productImages,
            name: item.product.name || "Product",
          },
          unit_amount: Math.round(Math.max(item.product.price * 100, 1)), // Minimum 1 cent
        },
        quantity: Math.max(item.quantity, 1), // Minimum quantity 1
      };
    });
    const totalAmount = order.orderItems.reduce(
      (sum: number, item: any) => sum + item.product.price * item.quantity,
      0
    );

    if (totalAmount <= 0) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Order total must be greater than 0"
      );
    } // Construct address from either customer's Address relation or order's Address relation
    const customerAddress = order.customer.Address || order.Address;
    const addressString = customerAddress
      ? `${customerAddress.street}, ${customerAddress.city}, ${customerAddress.state} ${customerAddress.postalCode}, ${customerAddress.country}`
      : null;

    const initPaymentData = {
      amount: totalAmount,
      transactionId: order.payment.transactionId,
      name: order.customer.name,
      email: order.customer.user.email,
      address: addressString,
      phoneNumber: order.customer.contactNumber,
    };

    const encodedData = encodeURIComponent(JSON.stringify(initPaymentData));

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      success_url: `${config.frontendUrl}/payment?status=success&session_id={CHECKOUT_SESSION_ID}&data=${encodedData}`,
      cancel_url: `${config.frontendUrl}/payment?status=cancelled`,
      metadata: {
        orderId: orderId,
        transactionId: order.payment.transactionId,
      },
    });

    if (!session.url) {
      throw new ApiError(
        httpStatus.INTERNAL_SERVER_ERROR,
        "Failed to create payment session"
      );
    }
    return {
      paymentUrl: session.url,
      transactionId: order.payment.transactionId,
    };
  } catch (error) {
    ErrorUtils.handleUnknownError(error, "Payment initialization");
  }
};

const validatePayment = async (payload: any) => {
  try {
    if (!payload.session_id) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Session ID is required for validation"
      );
    }

    // Parse the `data` field if it's a string
    let parsedData;
    if (typeof payload.data === "string") {
      try {
        parsedData = JSON.parse(payload.data);
      } catch (error) {
        throw new ApiError(httpStatus.BAD_REQUEST, "Invalid data format");
      }
    } else {
      parsedData = payload.data;
    }

    const transactionId = parsedData.transactionId;

    if (!transactionId) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Transaction ID is required");
    }

    // Retrieve the Stripe session
    const session = await stripe.checkout.sessions.retrieve(payload.session_id);

    if (!session || session.payment_status !== "paid") {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Invalid or incomplete payment session"
      );
    }

    // Check if payment exists in the database
    const paymentExists = await prisma.payment.findUnique({
      where: { transactionId },
    });

    if (!paymentExists) {
      throw new ApiError(httpStatus.NOT_FOUND, "Payment record not found");
    } // Fetch related order details
    const order = await prisma.order.findUnique({
      where: { id: paymentExists.orderId },
      include: {
        customer: {
          include: {
            user: true,
            Address: true,
          },
        },
        Address: true,
      },
    });

    if (!order || !order.customer) {
      throw new ApiError(
        httpStatus.NOT_FOUND,
        "Order or customer information not found"
      );
    }

    const amount =
      session.amount_total !== null ? session.amount_total / 100 : 0;

    // Construct address from either customer's Address relation or order's Address relation
    const customerAddress = order.customer.Address || order.Address;
    const addressString = customerAddress
      ? `${customerAddress.street}, ${customerAddress.city}, ${customerAddress.state} ${customerAddress.postalCode}, ${customerAddress.country}`
      : null;

    const initPaymentData = {
      amount,
      transactionId: transactionId,
      name: order.customer.name,
      email: order.customer.user.email,
      address: addressString,
      phoneNumber: order.customer.contactNumber,
    };

    const updatedPaymentData = await prisma.$transaction(async (tx: any) => {
      const updatedPayment = await tx.payment.update({
        where: {
          transactionId,
        },
        data: {
          status: PaymentStatus.PAID,
          paymentGatewayData: JSON.stringify(session),
        },
      });

      await tx.order.update({
        where: {
          id: updatedPayment.orderId,
        },
        data: {
          paymentStatus: PaymentStatus.PAID,
        },
      });

      return updatedPayment;
    });

    return {
      message: "Payment success!",
      initPaymentData,
      updatedPayment: updatedPaymentData,
    };
  } catch (error) {
    ErrorUtils.handleUnknownError(error, "Payment validation");
  }
};

export const PaymentService = {
  initPayment,
  validatePayment,
};
