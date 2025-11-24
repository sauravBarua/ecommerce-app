import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
// import { ProductService } from "./product.service";
import pick from "../../../shared/pick";
import { productFilterableFields } from "./product.constant";
import { ProductService } from "./product.service";
import { IImageFiles } from "../../../interfaces/IImageFile";

const getProducts = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, productFilterableFields);
  const options = pick(req.query, ["limit", "page", "sortBy", "sortOrder"]);

  const result = await ProductService.getProducts(filters, options);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Product data fetched!",
    meta: result.meta,
    data: result.data,
  });
});
const createProduct = catchAsync(async (req: Request, res: Response) => {
  const result = await ProductService.createProduct(
    req.body,
    req.files as IImageFiles
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Product created successfully",
    data: result,
  });
});

// const createProduct = catchAsync(async (req: Request, res: Response) => {
//   const result = await ProductService.createProduct(
//     req.body,
//     req.files as IImageFiles
//   );

//   sendResponse(res, {
//     statusCode: httpStatus.OK,
//     success: true,
//     message: "Product created successfully",
//     data: result,
//   });
// });

const getProduct = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await ProductService.getProduct(id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Product data fetched by id!",
    data: result,
  });
});

const updateProduct = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await ProductService.updateProduct(
    id,
    req.body,
    req.files as IImageFiles
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Product updated successfully",
    data: result,
  });
});

// const updateProduct = catchAsync(async (req: Request, res: Response) => {
//   const { id } = req.params;
//   const result = await ProductService.updateProduct(
//     id,
//     req.body,
//     req.files as IImageFiles
//   );

//   sendResponse(res, {
//     statusCode: httpStatus.OK,
//     success: true,
//     message: "Product updated successfully",
//     data: result,
//   });
// });

const getProductBySlug = catchAsync(async (req: Request, res: Response) => {
  const { slug } = req.params;

  const result = await ProductService.getProductBySlug(slug);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Product data fetched by slug!",
    data: result,
  });
});

const generateSlugs = catchAsync(async (req: Request, res: Response) => {
  await ProductService.generateSlugsForExistingProducts();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Slugs generated for existing products!",
    data: null,
  });
});

const deleteProduct = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await ProductService.deleteProduct(id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Product data deleted!",
    data: result,
  });
});

export const ProductController = {
  createProduct,
  getProducts,
  getProduct,
  getProductBySlug,
  generateSlugs,
  updateProduct,
  deleteProduct,
};
