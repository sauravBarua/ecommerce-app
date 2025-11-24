import prisma from "../../../shared/prisma";
import { IImageFile } from "../../../interfaces/IImageFile";
import ApiError from "../../../errors/ApiError";
import httpStatus from "http-status";
import { Category } from "@prisma/client";
import { IPaginationOptions } from "../../../interfaces/pagination";
import { paginationHelper } from "../../../helpers/paginationHelper";
import {
  categorySearchableFields,
  categoryFilterableFields,
} from "./category.constants";
import { generateSlug } from "../../../shared/utils";

const createCategory = async (
  categoryData: Partial<Category>,
  file?: IImageFile
) => {
  if (!categoryData.name) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Category name is required");
  }

  // Generate slug from name
  const slug = generateSlug(categoryData.name);

  // Check if category with same name already exists
  const existingCategory = await prisma.category.findFirst({
    where: {
      name: {
        equals: categoryData.name,
        mode: "insensitive",
      },
    },
  });

  if (existingCategory) {
    throw new ApiError(
      httpStatus.CONFLICT,
      "Category with this name already exists"
    );
  }

  // Check if slug already exists
  const existingSlug = await prisma.category.findFirst({
    where: {
      slug: slug,
    },
  });

  if (existingSlug) {
    throw new ApiError(
      httpStatus.CONFLICT,
      "Category with this slug already exists"
    );
  }

  const result = await prisma.category.create({
    data: {
      name: categoryData.name,
      slug: slug,
      description: categoryData.description,
      icon: file?.path || null,
    },
    include: {
      products: true,
    },
  });

  return result;
};

const getAllFromDB = async (
  filters: Record<string, any>,
  options: IPaginationOptions
) => {
  const { limit, page, skip } = paginationHelper.calculatePagination(options);
  const { searchTerm, ...filterData } = filters;

  const andConditions: any[] = [];

  // Search term condition
  if (searchTerm) {
    andConditions.push({
      OR: categorySearchableFields.map((field) => ({
        [field]: {
          contains: searchTerm,
          mode: "insensitive",
        },
      })),
    });
  }

  // Filter conditions
  if (Object.keys(filterData).length > 0) {
    andConditions.push({
      AND: Object.keys(filterData)
        .filter((key) => categoryFilterableFields.includes(key))
        .map((key) => {
          if (key === "name") {
            return {
              [key]: {
                contains: filterData[key],
                mode: "insensitive",
              },
            };
          }
          return {
            [key]: {
              equals: filterData[key],
            },
          };
        }),
    });
  }

  const whereConditions =
    andConditions.length > 0 ? { AND: andConditions } : {};

  const result = await prisma.category.findMany({
    where: whereConditions,
    skip,
    take: limit,
    orderBy:
      options.sortBy && options.sortOrder
        ? { [options.sortBy]: options.sortOrder }
        : { name: "asc" },
    include: {
      products: true,
    },
  });

  const total = await prisma.category.count({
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

const getByIdFromDB = async (id: string): Promise<Category> => {
  const result = await prisma.category.findUnique({
    where: {
      id,
    },
    include: {
      products: true,
    },
  });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "Category not found");
  }

  return result;
};

const updateCategory = async (
  id: string,
  payload: Partial<Category>,
  file?: IImageFile
): Promise<Category> => {
  // Check if category exists
  const existingCategory = await prisma.category.findUnique({
    where: { id },
  });

  if (!existingCategory) {
    throw new ApiError(httpStatus.NOT_FOUND, "Category not found");
  }

  let updateData: any = { ...payload };

  // If name is being updated, regenerate slug
  if (payload.name && payload.name !== existingCategory.name) {
    const newSlug = generateSlug(payload.name);

    // Check for duplicate name
    const duplicateName = await prisma.category.findFirst({
      where: {
        name: {
          equals: payload.name,
          mode: "insensitive",
        },
        id: {
          not: id,
        },
      },
    });

    if (duplicateName) {
      throw new ApiError(
        httpStatus.CONFLICT,
        "Category with this name already exists"
      );
    }

    // Check for duplicate slug
    const duplicateSlug = await prisma.category.findFirst({
      where: {
        slug: newSlug,
        id: {
          not: id,
        },
      },
    });

    if (duplicateSlug) {
      throw new ApiError(
        httpStatus.CONFLICT,
        "Category with this slug already exists"
      );
    }

    updateData.slug = newSlug;
  }

  // Update icon if provided
  if (file?.path) {
    updateData.icon = file.path;
  }

  const result = await prisma.category.update({
    where: { id },
    data: updateData,
    include: {
      products: true,
    },
  });

  return result;
};

const deleteFromDB = async (id: string): Promise<Category> => {
  // Check if category exists and has any products
  const existingCategory = await prisma.category.findUnique({
    where: { id },
    include: {
      products: true,
    },
  });

  if (!existingCategory) {
    throw new ApiError(httpStatus.NOT_FOUND, "Category not found");
  }

  if (existingCategory.products.length > 0) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Cannot delete category with associated products. Please remove or reassign products first."
    );
  }

  const result = await prisma.category.delete({
    where: { id },
    include: {
      products: true,
    },
  });

  return result;
};

export const CategoryService = {
  createCategory,
  getAllFromDB,
  getByIdFromDB,
  updateCategory,
  deleteFromDB,
};
