import { z } from "zod";

const updateCustomer = z.object({
  body: z.object({
    name: z.string().optional(),
    email: z
      .string()
      .email({ message: "Invalid email format" })
      .optional(),
    profilePhoto: z.string().optional(),
    contactNumber: z.string().optional(),
    street: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    postalCode: z.string().optional(),
    country: z.string().optional(),
    isDeleted: z.boolean().optional(),
  }),
});

export const userValidationSchemas = {
  updateCustomer,
};
