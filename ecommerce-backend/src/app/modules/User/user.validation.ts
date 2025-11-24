import { UserStatus } from "@prisma/client";
import { z } from "zod";

const createAdmin = z.object({
  body: z.object({
    email: z.string({
      required_error: "Email is required!",
    }),
    password: z.string({
      required_error: "Password is required",
    }),
    admin: z.object({
      name: z.string({
        required_error: "Name is required!",
      }),
      contactNumber: z.string({
        required_error: "Contact Number is required!",
      }),
      // Address fields
      street: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      postalCode: z.string().optional(),
      country: z.string().optional(),
    }),
  }),
});

const createCustomer = z.object({
  body: z.object({
    email: z.string({
      required_error: "Email is required!",
    }),
    password: z.string({
      required_error: "Password is required!",
    }),
    customer: z.object({
      name: z.string({
        required_error: "Name is required!",
      }),
      addressId: z
        .string()
        .uuid()
        .optional(),
      contactNumber: z.string().optional(),
    }),
  }),
});

const updateStatus = z.object({
  body: z.object({
    status: z.enum([UserStatus.ACTIVE, UserStatus.BLOCKED, UserStatus.DELETED]),
  }),
});

const updateMyProfile = z.object({
  body: z.object({
    name: z.string().optional(),
    email: z
      .string()
      .email()
      .optional(),
    contactNumber: z.string().optional(),
    profileImg: z.string().optional(),
    // Address fields
    street: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    postalCode: z.string().optional(),
    country: z.string().optional(),
  }),
});
export const userValidationSchemas = {
  createAdmin,
  createCustomer,
  updateStatus,
  updateMyProfile,
};
