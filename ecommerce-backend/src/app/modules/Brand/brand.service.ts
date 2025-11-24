import httpStatus from "http-status";
import { IImageFile } from "../../../interfaces/IImageFile";
import { IPaginationOptions } from "../../../interfaces";
import prisma from "../../../shared/prisma";
import ApiError from "../../../errors/ApiError";
import { Brand } from "@prisma/client";
import { paginationHelper } from "../../../helpers/paginationHelper";
import {
  brandSearchableFields,
  brandFilterableFields,
} from "./brand.constants";
import { ErrorUtils } from "../../../errors/errorUtils";
import { generateSlug } from "../../../shared/utils";

const createBrand = async (brandData: Partial<Brand>, file: IImageFile) => {
  try {
    // Ensure required fields are present
    if (!brandData.name) {
      ErrorUtils.throwValidationError("Brand name is required");
    }

    // Generate slug from name
    const slug = generateSlug(brandData.name!);

    // Check if brand with same name already exists
    const existingBrand = await prisma.brand.findFirst({
      where: {
        name: {
          equals: brandData.name,
          mode: "insensitive",
        },
      },
    });

    if (existingBrand) {
      ErrorUtils.throwConflictError("Brand with this name already exists");
    }

    // Check if slug already exists
    const existingSlug = await prisma.brand.findFirst({
      where: {
        slug: slug,
      },
    });

    if (existingSlug) {
      ErrorUtils.throwConflictError("Brand with this slug already exists");
    }

    // Assign logo path if provided
    const logoPath = file?.path || "";

    // Create new brand
    const result = await prisma.brand.create({
      data: {
        name: brandData.name!,
        slug: slug,
        logo: logoPath,
        isActive: brandData.isActive ?? true, // Default to true if not provided
      },
    });

    return result;
  } catch (error) {
    ErrorUtils.handleUnknownError(error, "Brand creation");
  }
};

const getAllBrands = async (
  filters: Record<string, any>,
  options: IPaginationOptions
) => {
  try {
    const { limit, page, skip } = paginationHelper.calculatePagination(options);
    const { searchTerm, ...filterData } = filters;

    const andConditions: any[] = [];

    // Search term condition
    if (searchTerm) {
      andConditions.push({
        OR: brandSearchableFields.map((field: string) => ({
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
          .filter((key) => brandFilterableFields.includes(key))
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

    // Only get active brands
    andConditions.push({
      isActive: true,
    });

    const whereConditions =
      andConditions.length > 0 ? { AND: andConditions } : {};

    const result = await prisma.brand.findMany({
      where: whereConditions,
      skip,
      take: limit,
      orderBy:
        options.sortBy && options.sortOrder
          ? { [options.sortBy]: options.sortOrder }
          : {
              createdAt: "desc",
            },
    });

    const total = await prisma.brand.count({
      where: whereConditions,
    });

    return {
      meta: {
        total,
        page,
        limit,
      },
      data: result,
    };
  } catch (error) {
    ErrorUtils.handleUnknownError(error, "Fetching brands");
  }
};

const getSingleBrand = async (id: string) => {
  try {
    if (!id) {
      ErrorUtils.throwValidationError("Brand ID is required");
    }

    const result = await prisma.brand.findUnique({
      where: {
        id,
        isActive: true,
      },
    });

    if (!result) {
      ErrorUtils.throwNotFoundError("Brand", id);
    }

    return result;
  } catch (error) {
    ErrorUtils.handleUnknownError(error, "Fetching brand");
  }
};

const updateBrand = async (
  id: string,
  brandData: Partial<Brand>,
  file?: IImageFile
) => {
  try {
    if (!id) {
      ErrorUtils.throwValidationError("Brand ID is required");
    }

    // Check if brand exists
    await prisma.brand.findUniqueOrThrow({
      where: {
        id,
        isActive: true,
      },
    });

    // Prepare update data
    let updateData: any = { ...brandData };

    // If name is being updated, regenerate slug
    if (brandData.name) {
      const newSlug = generateSlug(brandData.name);

      // Check if brand name already exists (excluding current brand)
      const existingBrand = await prisma.brand.findFirst({
        where: {
          name: {
            equals: brandData.name,
            mode: "insensitive",
          },
          NOT: {
            id: id,
          },
        },
      });

      if (existingBrand) {
        ErrorUtils.throwConflictError("Brand with this name already exists");
      }

      // Check if slug already exists (excluding current brand)
      const existingSlug = await prisma.brand.findFirst({
        where: {
          slug: newSlug,
          NOT: {
            id: id,
          },
        },
      });

      if (existingSlug) {
        ErrorUtils.throwConflictError("Brand with this slug already exists");
      }

      updateData.slug = newSlug;
    }

    // Update logo if provided
    if (file?.path) {
      updateData.logo = file.path;
    }

    const result = await prisma.brand.update({
      where: { id },
      data: updateData,
    });

    return result;
  } catch (error) {
    ErrorUtils.handleUnknownError(error, "Updating brand");
  }
};

const deleteBrand = async (id: string) => {
  try {
    if (!id) {
      ErrorUtils.throwValidationError("Brand ID is required");
    }

    // Check if brand exists
    await prisma.brand.findUniqueOrThrow({
      where: {
        id,
        isActive: true,
      },
    });

    // Hard delete the brand
    const result = await prisma.brand.delete({
      where: { id },
    });

    return result;
  } catch (error) {
    ErrorUtils.handleUnknownError(error, "Deleting brand");
  }
};

export const BrandService = {
  createBrand,
  getAllBrands,
  getSingleBrand,
  updateBrand,
  deleteBrand,
};
