import { z } from "zod";

const createReview = z.object({
  body: z.object({
    productId: z.string({
      required_error: "Product ID is required",
    }),
    orderId: z.string({
      required_error: "Order ID is required",
    }),
    rating: z
      .number({
        required_error: "Rating is required",
      })
      .min(1, "Rating must be at least 1")
      .max(5, "Rating must not exceed 5"),
    comment: z
      .string({
        required_error: "Comment is required",
      })
      .min(3, "Comment must be at least 3 characters long")
      .max(500, "Comment must not exceed 500 characters"),
  }),
});

export const reviewValidationSchemas = {
  createReview,
};
