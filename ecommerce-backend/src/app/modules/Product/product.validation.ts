import { z } from "zod";

const createProductSchema = z.object({
  body: z.object({
    name: z
      .string({
        required_error: "Product name is required",
      })
      .min(1, "Product name cannot be empty")
      .max(200, "Product name must not exceed 200 characters")
      .trim()
      .refine(
        (value) => value.length > 0,
        "Product name cannot be only whitespace"
      ),
    description: z
      .string({
        required_error: "Product description is required",
      })
      .min(10, "Product description must be at least 10 characters")
      .max(2000, "Product description must not exceed 2000 characters")
      .trim(),
    price: z
      .number({
        required_error: "Product price is required",
      })
      .positive("Price must be a positive number")
      .min(0.01, "Price must be at least 0.01"),
    stockQuantity: z
      .number({
        required_error: "Stock quantity is required",
      })
      .int("Stock quantity must be an integer")
      .nonnegative("Stock quantity must be non-negative"),
    onStock: z.boolean({
      required_error: "Stock status is required",
    }),
    averageRating: z
      .number()
      .min(0, "Rating must be at least 0")
      .max(5, "Rating must not exceed 5")
      .optional(),
    brandId: z
      .string({
        required_error: "Brand ID is required",
      })
      .uuid("Invalid brand ID format"),
    categoryId: z
      .string({
        required_error: "Category ID is required",
      })
      .uuid("Invalid category ID format"),
  }),
});

const updateProductSchema = z.object({
  body: z.object({
    name: z
      .string()
      .min(1, "Product name cannot be empty")
      .max(200, "Product name must not exceed 200 characters")
      .trim()
      .refine(
        (value) => value.length > 0,
        "Product name cannot be only whitespace"
      )
      .optional(),
    description: z
      .string()
      .min(10, "Product description must be at least 10 characters")
      .max(2000, "Product description must not exceed 2000 characters")
      .trim()
      .optional(),
    price: z
      .number()
      .positive("Price must be a positive number")
      .min(0.01, "Price must be at least 0.01")
      .optional(),
    stockQuantity: z
      .number()
      .int("Stock quantity must be an integer")
      .nonnegative("Stock quantity must be non-negative")
      .optional(),
    onStock: z.boolean().optional(),
    averageRating: z
      .number()
      .min(0, "Rating must be at least 0")
      .max(5, "Rating must not exceed 5")
      .optional(),
    brandId: z
      .string()
      .uuid("Invalid brand ID format")
      .optional(),
    categoryId: z
      .string()
      .uuid("Invalid category ID format")
      .optional(),
  }),
  params: z.object({
    id: z
      .string({
        required_error: "Product ID is required",
      })
      .uuid("Invalid product ID format"),
  }),
});

const getSingleProductSchema = z.object({
  params: z.object({
    id: z
      .string({
        required_error: "Product ID is required",
      })
      .uuid("Invalid product ID format"),
  }),
});

const deleteProductSchema = z.object({
  params: z.object({
    id: z
      .string({
        required_error: "Product ID is required",
      })
      .uuid("Invalid product ID format"),
  }),
});

export const productValidationSchemas = {
  createProductSchema,
  updateProductSchema,
  getSingleProductSchema,
  deleteProductSchema,
};
