import { NextFunction, Request, Response } from "express";
import catchAsync from "../../shared/catchAsync";
import AppError from "../../errors/ApiError";
import httpStatus from "http-status";

export const parseBody = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    // If data field exists, parse it as JSON
    if (req.body.data) {
      try {
        req.body = JSON.parse(req.body.data);
      } catch (error) {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          "Invalid JSON format in data field. Please check for special characters, proper quotes, and valid JSON syntax."
        );
      }
    }
    // If individual fields are provided directly (no data wrapper)
    else if (Object.keys(req.body).length > 0) {
      // Convert string numbers to actual numbers
      if (req.body.price) req.body.price = parseFloat(req.body.price);
      if (req.body.stockQuantity)
        req.body.stockQuantity = parseInt(req.body.stockQuantity);
      if (req.body.onStock) req.body.onStock = req.body.onStock === "true";
      // Body is already in the right format, continue
    } else {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please provide data either under 'data' key as JSON string, or as individual form fields"
      );
    }

    next();
  }
);

// Optional parseBody that doesn't throw errors if no data is provided
export const parseBodyOptional = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    // If data field exists, parse it as JSON
    if (req.body.data) {
      try {
        req.body = JSON.parse(req.body.data);
      } catch (error) {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          "Invalid JSON format in data field. Please check for special characters, proper quotes, and valid JSON syntax."
        );
      }
    }
    // If individual fields are provided directly (no data wrapper)
    else if (Object.keys(req.body).length > 0) {
      // Convert string numbers to actual numbers
      if (req.body.price) req.body.price = parseFloat(req.body.price);
      if (req.body.stockQuantity)
        req.body.stockQuantity = parseInt(req.body.stockQuantity);
      if (req.body.onStock) req.body.onStock = req.body.onStock === "true";
      // Body is already in the right format, continue
    }
    // If no body data provided, that's okay too (for update operations)

    next();
  }
);
