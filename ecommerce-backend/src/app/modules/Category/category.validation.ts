import { z } from "zod";

const createsValidtaionSchema = z.object({
  body: z.object({
    name: z
      .string()
      .nonempty("Category name is required")
      .max(100, "Category name should not exceed 100 characters"),
    description: z.string().optional(),
  }),
});

const updateValidationSchema = z.object({
  body: z.object({
    name: z
      .string()
      .min(1, "Category name cannot be empty")
      .max(100, "Category name must not exceed 100 characters")
      .trim()
      .refine(
        (value) => value.length > 0,
        "Category name cannot be only whitespace"
      )
      .optional(),
    description: z.string().optional(),
  }),
  params: z.object({
    id: z
      .string({
        required_error: "Category ID is required",
      })
      .uuid("Invalid category ID format"),
  }),
});

const getSingleCategoryValidationSchema = z.object({
  params: z.object({
    id: z
      .string({
        required_error: "Category ID is required",
      })
      .uuid("Invalid category ID format"),
  }),
});

export const CategoryValidtaion = {
  createsValidtaionSchema,
  updateValidationSchema,
  getSingleCategoryValidationSchema,
};
