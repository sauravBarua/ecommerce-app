"use server";
import { FieldValues } from "react-hook-form";

export const registerCustomer = async (data: FieldValues) => {
  if (!data.password || !data.customer) {
    throw new Error("Invalid payload: Missing required fields.");
  }

  if (!data.customer.email || !data.customer.name) {
    throw new Error("Invalid payload: Email and name are required.");
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(data.customer.email)) {
    throw new Error("Invalid email format.");
  }

  // Restructure data to match backend API expectations
  const payload = {
    password: data.password,
    email: data.customer.email,
    customer: {
      name: data.customer.name,
    },
  };

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_API_URL}/api/v1/user/create-customer`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const errorData = await res.json();

      // Handle validation errors specifically
      if (errorData.errorSources && Array.isArray(errorData.errorSources)) {
        const validationErrors = errorData.errorSources
          .map((error: any) => error.message)
          .join(", ");
        throw new Error(validationErrors);
      }

      throw new Error(errorData.message || "Failed to register customer.");
    }

    return res.json();
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error("Network error. Please check your connection.");
    }
    throw error;
  }
};
