import { Request, Response } from "express";
import httpStatus from "http-status";
import sendResponse from "../../../shared/sendResponse";
import { IAuthUser } from "../../../interfaces/common";
import catchAsync from "../../../shared/catchAsync";
import { OrderService } from "./order.service";
import pick from "../../../shared/pick";

const createOrder = catchAsync(
  async (req: Request & { user?: IAuthUser }, res: Response) => {
    const user = req.user;

    const result = await OrderService.createOrder(user as IAuthUser, req.body);

    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: "Order created successfully!",
      data: result,
    });
  }
);

const getOrders = catchAsync(async (req: Request, res: Response) => {
  const options = pick(req.query, ["limit", "page", "sortBy", "sortOrder"]);
  const result = await OrderService.getOrders(options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Order retrieval successfully",
    data: result,
  });
});

const getMyOrders = catchAsync(
  async (req: Request & { user?: IAuthUser }, res: Response) => {
    const user = req.user;

    if (!user) {
      return res.status(httpStatus.UNAUTHORIZED).json({
        success: false,
        message: "User not authenticated.",
      });
    }

    const options = pick(req.query, ["limit", "page", "sortBy", "sortOrder"]);
    const orders = await OrderService.getMyOrders(user, options);

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Orders retrieved successfully!",
      data: orders,
    });
  }
);

const changeDeliveryStatus = catchAsync(
  async (req: Request & { user?: IAuthUser }, res: Response) => {
    const { id } = req.params;
    const payload = req.body; // Ensure body matches expected type
    const user = req.user;

    const result = await OrderService.changeDeliveryStatus(
      user as IAuthUser,
      id,
      payload
    );

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Order delivery status changed!",
      data: result,
    });
  }
);

const deleteOrder = catchAsync(
  async (req: Request & { user?: IAuthUser }, res: Response) => {
    const user = req.user;
    const { orderId } = req.params;

    const result = await OrderService.deleteOrder(user as IAuthUser, orderId);

    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: "Order deleted successfully!",
      data: result,
    });
  }
);

export const OrderController = {
  createOrder,
  getMyOrders,
  getOrders,
  changeDeliveryStatus,
  deleteOrder,
};
