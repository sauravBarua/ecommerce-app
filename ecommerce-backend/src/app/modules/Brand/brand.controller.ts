import { Request, Response } from "express";
import httpStatus from "http-status";
import { BrandService } from "./brand.service";
import catchAsync from "../../../shared/catchAsync";
import { IImageFile } from "../../../interfaces/IImageFile";
import sendResponse from "../../../shared/sendResponse";
import pick from "../../../shared/pick";
import { brandFilterableFields } from "./brand.constants";

const createBrand = catchAsync(async (req: Request, res: Response) => {
  const result = await BrandService.createBrand(
    req.body,
    req.file as IImageFile
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Brand created successfully",
    data: result,
  });
});

const getAllBrands = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, brandFilterableFields);
  const options = pick(req.query, ["limit", "page", "sortBy", "sortOrder"]);
  const result = await BrandService.getAllBrands(filters, options);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Brands retrieved successfully",
    meta: result.meta,
    data: result.data,
  });
});

const getSingleBrand = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await BrandService.getSingleBrand(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Brand retrieved successfully",
    data: result,
  });
});

const updateBrand = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await BrandService.updateBrand(
    id,
    req.body,
    req.file as IImageFile
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Brand updated successfully",
    data: result,
  });
});

const deleteBrand = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await BrandService.deleteBrand(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Brand deleted successfully",
    data: result,
  });
});

export const BrandController = {
  createBrand,
  getAllBrands,
  getSingleBrand,
  updateBrand,
  deleteBrand,
};
