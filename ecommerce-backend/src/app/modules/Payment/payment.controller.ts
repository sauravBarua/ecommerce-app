import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { PaymentService } from "./payment.service";

const initPayment = catchAsync(async (req: Request, res: Response) => {
  const { orderId } = req.params;
  if (!orderId) {
    return res.status(httpStatus.BAD_REQUEST).send({
      success: false,
      message: "Order ID is required",
    });
  }
  const result = await PaymentService.initPayment(orderId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Payment initialized successfully",
    data: result,
  });
});

const validatePayment = catchAsync(async (req: Request, res: Response) => {
  try {
    const result = await PaymentService.validatePayment(req.query);

    // Redirect on success
    return res.redirect(`${process.env.FRONTEND_URL}/payment?status=success`);
  } catch (error) {
    console.error("Payment validation failed:", error);

    // Type assertion to properly access `message`
    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred";

    // Redirect to failure page with an error message
    return res.redirect(
      `${
        process.env.FRONTEND_URL
      }/payment?status=failed&message=${encodeURIComponent(errorMessage)}`
    );
  }
});

// const validatePayment = catchAsync(async (req: Request, res: Response) => {
//   const result = await PaymentService.validatePayment(req.query);
//   sendResponse(res, {
//     statusCode: httpStatus.OK,
//     success: true,
//     message: "Payment validated successfully",
//     data: result,
//   });
// });

export const PaymentController = {
  initPayment,
  validatePayment,
};
