import prisma from "../../../shared/prisma";
import { IAuthUser } from "../../../interfaces/common";
import { hashedPassword } from "./user.utils";
import { IImageFile } from "../../../interfaces/IImageFile";
import {
  IChangeUserStatus,
  ICreateAdmin,
  ICreateCustomer,
  IUserProfile,
} from "./user.interface";
import ApiError from "../../../errors/ApiError";
import httpStatus from "http-status";
import {
  Admin,
  Customer,
  Prisma,
  User,
  UserRole,
  UserStatus,
} from "@prisma/client";

const createAdmin = async (data: ICreateAdmin): Promise<Admin> => {
  const { password, email } = data;
  const hashPassword: string = await hashedPassword(password);

  const result = await prisma.$transaction(async (tx: any) => {
    // Check if a user with the email exists
    let createdUser = await tx.user.findUnique({
      where: { email },
    });

    if (!createdUser) {
      // Create new user if none exists
      createdUser = await tx.user.create({
        data: {
          email,
          password: hashPassword,
          role: UserRole.ADMIN,
        },
      });
    } else {
      // Optionally update the existing user's role
      if (createdUser.role !== UserRole.ADMIN) {
        createdUser = await tx.user.update({
          where: { id: createdUser.id },
          data: { role: UserRole.ADMIN },
        });
      }
    }

    // Check if the user already has an admin record
    const existingAdmin = await tx.Admin.findUnique({
      where: { userId: createdUser.id },
    });

    if (existingAdmin) {
      throw new Error("An admin record already exists for this user");
    }

    const { street, city, state, postalCode, country, ...adminData } =
      data.admin;

    // Create address if address fields are provided
    let addressId: string | undefined = undefined;
    if (street && city && state && postalCode && country) {
      const newAddress = await tx.address.create({
        data: {
          street,
          city,
          state,
          postalCode,
          country,
        },
      });
      addressId = newAddress.id;
    }

    // Create the admin record
    const createdAdminData = await tx.Admin.create({
      data: {
        ...adminData,
        userId: createdUser.id,
        ...(addressId && { addressId }),
      },
      include: {
        Address: true,
      },
    });

    return createdAdminData;
  });

  return result;
};

const createCustomer = async (data: ICreateCustomer): Promise<Customer> => {
  const { password, email } = data;
  const hashPassword: string = await hashedPassword(password);

  const result = await prisma.$transaction(async (tx: any) => {
    // Check if a user with the email exists
    let createdUser = await tx.user.findUnique({
      where: { email },
    });

    if (!createdUser) {
      // Create new user if none exists
      createdUser = await tx.user.create({
        data: {
          email,
          password: hashPassword,
          role: UserRole.CUSTOMER,
        },
      });
    } else {
      // Optionally update the existing user's role
      if (createdUser.role !== UserRole.CUSTOMER) {
        createdUser = await tx.user.update({
          where: { id: createdUser.id },
          data: { role: UserRole.CUSTOMER },
        });
      }
    }

    // Check if the user already has an admin record
    const existingCustomer = await tx.Customer.findUnique({
      where: { userId: createdUser.id },
    });

    if (existingCustomer) {
      throw new Error("An customer record already exists for this user");
    }

    const { ...customerData } = data.customer;

    // Create the customer record
    const createdCustomerData = await tx.Customer.create({
      data: {
        ...customerData,
        name: data.customer.name, // Include required name field
        userId: createdUser.id,
      },
    });

    return createdCustomerData;
  });

  return result;
};

const changeProfileStatus = async (
  id: string,
  payload: IChangeUserStatus
): Promise<User> => {
  const user = await prisma.user.findUnique({
    where: { id },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  // Validate status transition
  if (!Object.values(UserStatus).includes(payload.status)) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `Invalid status. Must be one of: ${Object.values(UserStatus).join(", ")}`
    );
  }

  const updateUserStatus = await prisma.user.update({
    where: { id },
    data: { status: payload.status },
  });

  return updateUserStatus;
};

interface IProfileResponse {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  needPasswordChange: boolean;
  profileInfo?: Admin | Customer;
}

const getMyProfile = async (user: IAuthUser): Promise<IProfileResponse> => {
  if (!user?.email) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "User not authenticated");
  }

  const userInfo = await prisma.user.findUnique({
    where: {
      email: user.email,
      status: UserStatus.ACTIVE,
    },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
      needPasswordChange: true,
    },
  });

  if (!userInfo) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  let profileInfo: Admin | Customer | null = null;
  if (
    userInfo.role === UserRole.SUPER_ADMIN ||
    userInfo.role === UserRole.ADMIN
  ) {
    profileInfo = await prisma.admin.findUnique({
      where: { userId: userInfo.id },
      include: {
        Address: true, // Include address data for admins
      },
    });
  } else if (userInfo.role === UserRole.CUSTOMER) {
    profileInfo = await prisma.customer.findUnique({
      where: { userId: userInfo.id },
      include: {
        Address: true, // Include address data for customers
      },
    });
  }

  return {
    ...userInfo,
    ...(profileInfo && { profileInfo }),
  };
};

// const updateMyProfile = async (
//   user: IAuthUser,
//   payload: IUserProfile,
//   profileImg?: IImageFile
// ): Promise<Admin | Customer> => {
//   if (!user?.email) {
//     throw new ApiError(httpStatus.UNAUTHORIZED, "User not authenticated");
//   }

//   const userInfo = await prisma.user.findUnique({
//     where: {
//       email: user.email,
//       status: UserStatus.ACTIVE,
//     },
//   });

//   if (!userInfo) {
//     throw new ApiError(httpStatus.NOT_FOUND, "User not found");
//   }

//   try {
//     if (
//       userInfo.role === UserRole.SUPER_ADMIN ||
//       userInfo.role === UserRole.ADMIN
//     ) {
//       // For Admin, we can't set null values for required fields
//       const adminUpdateData: Prisma.AdminUpdateInput = {
//         ...(payload.name && { name: payload.name }),
//         ...(payload.contactNumber && { contactNumber: payload.contactNumber }),
//         ...(payload.address !== undefined && {
//           address: payload.address || undefined,
//         }),
//         ...(profileImg && {
//           profilePhoto: profileImg.path,
//         }),
//       };

//       return await prisma.admin.update({
//         where: { userId: userInfo.id },
//         data: adminUpdateData,
//       });
//     } else if (userInfo.role === UserRole.CUSTOMER) {
//       // For Customer, we can set null values
//       const customerUpdateData: Prisma.CustomerUpdateInput = {
//         ...(payload.name && { name: payload.name }),
//         ...(payload.contactNumber !== undefined && {
//           contactNumber: { set: payload.contactNumber },
//         }),
//         ...(payload.address !== undefined && {
//           address: { set: payload.address },
//         }),
//         ...(profileImg && {
//           profilePhoto: { set: profileImg.path },
//         }),
//       };

//       return await prisma.customer.update({
//         where: { userId: userInfo.id },
//         data: customerUpdateData,
//       });
//     }

//     throw new ApiError(httpStatus.BAD_REQUEST, "Invalid user role");
//   } catch (error) {
//     if (error instanceof Prisma.PrismaClientKnownRequestError) {
//       if (error.code === "P2025") {
//         throw new ApiError(httpStatus.NOT_FOUND, "Profile not found");
//       }
//     }
//     throw new ApiError(
//       httpStatus.INTERNAL_SERVER_ERROR,
//       "Failed to update profile"
//     );
//   }
// };

const updateMyProfile = async (
  user: IAuthUser,
  req: any,
  profileImg?: IImageFile
): Promise<Admin | Customer> => {
  const userInfo = await prisma.user.findUniqueOrThrow({
    where: {
      email: user?.email,
      status: UserStatus.ACTIVE,
    },
  });

  // Extract address fields from request body
  const { street, city, state, postalCode, country, ...profileData } = req.body;

  // Check if address fields are provided
  const hasAddressFields = street || city || state || postalCode || country;

  let addressId: string | undefined = undefined;
  // Handle address creation/update for customers and admins
  if (
    hasAddressFields &&
    (userInfo.role === UserRole.CUSTOMER ||
      userInfo.role === UserRole.ADMIN ||
      userInfo.role === UserRole.SUPER_ADMIN)
  ) {
    if (userInfo.role === UserRole.CUSTOMER) {
      // Get current customer info to check if they have an existing address
      const currentCustomer = await prisma.customer.findUnique({
        where: { userId: userInfo.id },
        select: { addressId: true },
      });

      if (currentCustomer?.addressId) {
        // Update existing address
        await prisma.address.update({
          where: { id: currentCustomer.addressId },
          data: {
            ...(street && { street }),
            ...(city && { city }),
            ...(state && { state }),
            ...(postalCode && { postalCode }),
            ...(country && { country }),
          },
        });
        addressId = currentCustomer.addressId;
      } else {
        // Create new address only if all required fields are provided
        if (street && city && state && postalCode && country) {
          const newAddress = await prisma.address.create({
            data: {
              street,
              city,
              state,
              postalCode,
              country,
            },
          });
          addressId = newAddress.id;
        }
      }
    } else if (
      userInfo.role === UserRole.ADMIN ||
      userInfo.role === UserRole.SUPER_ADMIN
    ) {
      // Get current admin info to check if they have an existing address
      const currentAdmin = await prisma.admin.findUnique({
        where: { userId: userInfo.id },
        select: { addressId: true },
      });

      if (currentAdmin?.addressId) {
        // Update existing address
        await prisma.address.update({
          where: { id: currentAdmin.addressId },
          data: {
            ...(street && { street }),
            ...(city && { city }),
            ...(state && { state }),
            ...(postalCode && { postalCode }),
            ...(country && { country }),
          },
        });
        addressId = currentAdmin.addressId;
      } else {
        // Create new address only if all required fields are provided
        if (street && city && state && postalCode && country) {
          const newAddress = await prisma.address.create({
            data: {
              street,
              city,
              state,
              postalCode,
              country,
            },
          });
          addressId = newAddress.id;
        }
      }
    }
  }

  let profileInfo: Admin | Customer;
  if (userInfo.role === UserRole.SUPER_ADMIN) {
    profileInfo = await prisma.admin.update({
      where: {
        userId: userInfo.id,
      },
      data: {
        ...profileData,
        ...(profileImg && { profileImg: profileImg.path }),
        ...(addressId && { addressId }),
      },
      include: {
        Address: true, // Include the address data in the response
      },
    });
  } else if (userInfo.role === UserRole.ADMIN) {
    profileInfo = await prisma.admin.update({
      where: {
        userId: userInfo.id,
      },
      data: {
        ...profileData,
        ...(profileImg && { profileImg: profileImg.path }),
        ...(addressId && { addressId }),
      },
      include: {
        Address: true, // Include the address data in the response
      },
    });
  } else if (userInfo.role === UserRole.CUSTOMER) {
    profileInfo = await prisma.customer.update({
      where: {
        userId: userInfo.id,
      },
      data: {
        ...profileData,
        ...(profileImg && { profileImg: profileImg.path }),
        ...(addressId && { addressId }),
      },
      include: {
        Address: true, // Include the address data in the response
      },
    });
  } else {
    throw new Error("Invalid user role");
  }

  return profileInfo;
};

export const UserService = {
  createAdmin,
  createCustomer,
  changeProfileStatus,
  getMyProfile,
  updateMyProfile,
};
