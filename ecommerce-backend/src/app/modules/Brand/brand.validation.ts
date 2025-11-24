import { z } from "zod";

const createBrand = z.object({
  body: z.object({
    name: z
      .string({
        required_error: "Brand name is required",
      })
      .min(1, "Brand name cannot be empty")
      .max(100, "Brand name must not exceed 100 characters")
      .trim()
      .refine(
        (value) => value.length > 0,
        "Brand name cannot be only whitespace"
      )
      .refine(
        (value) => /^[a-zA-Z0-9\s\-&.]+$/.test(value),
        "Brand name can only contain letters, numbers, spaces, hyphens, ampersands, and periods"
      ),
    isActive: z
      .boolean()
      .optional()
      .default(true),
  }),
});

const updateBrand = z.object({
  body: z.object({
    name: z
      .string()
      .min(1, "Brand name cannot be empty")
      .max(100, "Brand name must not exceed 100 characters")
      .trim()
      .refine(
        (value) => value.length > 0,
        "Brand name cannot be only whitespace"
      )
      .refine(
        (value) => /^[a-zA-Z0-9\s\-&.]+$/.test(value),
        "Brand name can only contain letters, numbers, spaces, hyphens, ampersands, and periods"
      )
      .optional(),
    isActive: z.boolean().optional(),
  }),
  params: z.object({
    id: z
      .string({
        required_error: "Brand ID is required",
      })
      .uuid("Invalid brand ID format"),
  }),
});

const getSingleBrand = z.object({
  params: z.object({
    id: z
      .string({
        required_error: "Brand ID is required",
      })
      .uuid("Invalid brand ID format"),
  }),
});

const deleteBrand = z.object({
  params: z.object({
    id: z
      .string({
        required_error: "Brand ID is required",
      })
      .uuid("Invalid brand ID format"),
  }),
});

export const brandValidationSchemas = {
  createBrand,
  updateBrand,
  getSingleBrand,
  deleteBrand,
};
