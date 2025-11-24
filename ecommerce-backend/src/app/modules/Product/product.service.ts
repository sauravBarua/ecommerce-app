import prisma from "../../../shared/prisma";
import { paginationHelper } from "../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../interfaces/pagination";
import {
  productFilterableFields,
  productSearchableFields,
} from "./product.constant";
import {
  ICreateProductInput,
  IProductFilterRequest,
} from "./product.interface";
import { fileUploader } from "../../../helpers/fileUploader";
import ApiError from "../../../errors/ApiError";
import httpStatus from "http-status";
import { IImageFiles } from "../../../interfaces/IImageFile";
import { Prisma, Product } from "@prisma/client";
import { generateUniqueSlug } from "../../../shared/utils";

const getProducts = async (
  filters: IProductFilterRequest,
  options: IPaginationOptions
) => {
  const { page, limit, skip } = paginationHelper.calculatePagination(options);
  const { searchTerm, categories, category, name, ...filterData } = filters;

  const andConditions: Prisma.ProductWhereInput[] = [];

  if (searchTerm) {
    andConditions.push({
      OR: [
        // Search in product fields
        ...productSearchableFields.map((field) => ({
          [field]: {
            contains: searchTerm,
            mode: "insensitive",
          },
        })),
        // Search in category name
        {
          categories: {
            name: {
              contains: searchTerm,
              mode: "insensitive",
            },
          },
        },
        // Search in category slug
        {
          categories: {
            slug: {
              contains: searchTerm,
              mode: "insensitive",
            },
          },
        },
        // Search in brand name
        {
          brands: {
            name: {
              contains: searchTerm,
              mode: "insensitive",
            },
          },
        },
        // Search in brand slug
        {
          brands: {
            slug: {
              contains: searchTerm,
              mode: "insensitive",
            },
          },
        },
      ],
    });
  }

  // Handle both 'category' and 'categories' parameters
  const categoryFilter = category || categories;
  if (categoryFilter) {
    const categoryArray = Array.isArray(categoryFilter)
      ? categoryFilter
      : [categoryFilter];
    andConditions.push({
      categories: {
        name: {
          in: categoryArray,
          mode: "insensitive",
        },
      },
    });
  }

  // Handle name filter
  if (name) {
    andConditions.push({
      name: {
        contains: name,
        mode: "insensitive",
      },
    });
  }

  if (Object.keys(filterData).length > 0) {
    const filterConditions = Object.keys(filterData).map((key) => {
      let value = (filterData as Record<string, any>)[key];

      // Convert numeric fields to numbers
      if (key === "price" || key === "stockQuantity") {
        value = Number(value);
      }

      // Convert boolean fields
      if (key === "onStock") {
        value = value === "true" || value === true;
      }

      return {
        [key]: {
          equals: value,
        },
      };
    });
    andConditions.push(...filterConditions);
  }

  const whereConditions: Prisma.ProductWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};

  const result = await prisma.product.findMany({
    where: whereConditions,
    skip,
    take: limit,
    orderBy:
      options.sortBy && options.sortOrder
        ? { [options.sortBy]: options.sortOrder }
        : { createdAt: "desc" },
    include: {
      categories: true,
      brands: true,
    },
  });

  const total = await prisma.product.count({
    where: whereConditions,
  });

  return {
    meta: {
      page,
      limit,
      total,
    },
    data: result,
  };
};

const createProduct = async (
  productData: ICreateProductInput,
  files: IImageFiles
): Promise<Product> => {
  // Validate category exists
  const categoryExists = await prisma.category.findUnique({
    where: { id: productData.categoryId },
  });

  if (!categoryExists) {
    throw new ApiError(
      httpStatus.NOT_FOUND,
      "Invalid categoryId: Category does not exist"
    );
  }

  // Validate brand exists
  const brandExists = await prisma.brand.findUnique({
    where: { id: productData.brandId },
  });

  if (!brandExists) {
    throw new ApiError(
      httpStatus.NOT_FOUND,
      "Invalid brandId: Brand does not exist"
    );
  }

  // Validate images
  if (!files?.file?.length) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Product images are required");
  }

  try {
    // Upload all images to Cloudinary
    const uploadPromises = files.file.map((image) =>
      fileUploader.uploadToCloudinary(image)
    );
    const uploadedImages = await Promise.all(uploadPromises);
    const imageUrls = uploadedImages
      .filter((result) => result !== null)
      .map((result) => result!.secure_url);

    if (imageUrls.length === 0) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Failed to upload product images"
      );
    }

    // Generate unique slug
    const checkSlugExists = async (slug: string): Promise<boolean> => {
      const existingProduct = await prisma.product.findUnique({
        where: { slug },
      });
      return !!existingProduct;
    };

    const slug = await generateUniqueSlug(productData.name, checkSlugExists);

    // Create product with images
    const result = await prisma.product.create({
      data: {
        name: productData.name,
        slug: slug,
        description: productData.description,
        brandId: productData.brandId, // Use brandId from request
        onStock: productData.onStock,
        categoryId: productData.categoryId,
        productImages: imageUrls, // Store URLs as array of strings
        price: Number(productData.price),
        stockQuantity: Number(productData.stockQuantity),
      },
      include: {
        categories: true,
        brands: true,
      },
    });

    return result;
  } catch (error) {
    // Handle any Cloudinary or database errors
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Failed to create product"
    );
  }
};

const getProduct = async (id: string): Promise<Product | null> => {
  const result = await prisma.product.findUnique({
    where: {
      id,
    },
    include: {
      categories: true,
      brands: true,
    },
  });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
  }

  return result;
};

const getProductBySlug = async (slug: string): Promise<Product | null> => {
  const result = await prisma.product.findUnique({
    where: {
      slug,
    },
    include: {
      categories: true,
      brands: true,
    },
  });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
  }

  return result;
};

const generateSlugsForExistingProducts = async (): Promise<void> => {
  const productsWithoutSlugs = await prisma.product.findMany({
    where: {
      slug: null,
    },
  });

  for (const product of productsWithoutSlugs) {
    const checkSlugExists = async (slug: string): Promise<boolean> => {
      const existingProduct = await prisma.product.findUnique({
        where: { slug },
      });
      return !!existingProduct;
    };

    const slug = await generateUniqueSlug(product.name, checkSlugExists);

    await prisma.product.update({
      where: { id: product.id },
      data: { slug },
    });
  }
};

const updateProduct = async (
  id: string,
  updateData: Partial<ICreateProductInput>,
  files?: IImageFiles
): Promise<Product> => {
  // Check if product exists
  const existingProduct = await prisma.product.findUnique({
    where: { id },
    include: {
      categories: true,
      brands: true,
    },
  });

  if (!existingProduct) {
    throw new ApiError(httpStatus.NOT_FOUND, `Product with id ${id} not found`);
  }

  // If categoryId is being updated, validate it exists
  if (updateData.categoryId) {
    const categoryExists = await prisma.category.findUnique({
      where: { id: updateData.categoryId },
    });

    if (!categoryExists) {
      throw new ApiError(
        httpStatus.NOT_FOUND,
        "Invalid categoryId: Category does not exist"
      );
    }
  }

  let imageUrls: string[] = [];

  // Handle both 'file' and 'images' field names
  const filesToUpload = files?.file || (files as any)?.images || [];

  if (filesToUpload?.length) {
    try {
      // Upload new images to Cloudinary
      const uploadPromises = filesToUpload.map((image: any) =>
        fileUploader.uploadToCloudinary(image)
      );
      const uploadedImages = await Promise.all(uploadPromises);
      imageUrls = uploadedImages
        .filter((result) => result !== null)
        .map((result) => result!.secure_url);
    } catch (error) {
      throw new ApiError(
        httpStatus.INTERNAL_SERVER_ERROR,
        "Failed to upload product images"
      );
    }
  }
  const result = await prisma.product.update({
    where: { id },
    data: {
      ...updateData,
      ...(imageUrls.length > 0 && { productImages: imageUrls }), // Store as array directly
      ...(updateData.price && { price: Number(updateData.price) }),
      ...(updateData.stockQuantity && {
        stockQuantity: Number(updateData.stockQuantity),
      }),
    },
    include: {
      categories: true,
      brands: true,
    },
  });

  return result;
};

const deleteProduct = async (id: string): Promise<Product | null> => {
  const existingProduct = await prisma.product.findUnique({
    where: { id },
  });

  if (!existingProduct) {
    throw new ApiError(httpStatus.NOT_FOUND, `Product with id ${id} not found`);
  }

  const result = await prisma.product.delete({
    where: { id },
    include: {
      categories: true,
      brands: true,
    },
  });

  return result;
};

export const ProductService = {
  createProduct,
  getProducts,
  getProduct,
  getProductBySlug,
  generateSlugsForExistingProducts,
  updateProduct,
  deleteProduct,
};
