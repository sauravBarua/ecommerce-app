import {
  UserStatus,
  type Customer,
  type Prisma,
  type User,
} from "@prisma/client";
import prisma from "../../../shared/prisma";

const getAllFromDB = async () => {
  const result = await prisma.customer.findMany({
    include: {
      Address: true,
    },
  });
  return result;
};

const getByIdFromDB = async (id: string): Promise<Customer | null> => {
  const result = await prisma.customer.findUnique({
    where: {
      id,
      isDeleted: false,
    },
    include: {
      Address: true,
    },
  });

  return result;
};

const updateIntoDB = async (
  id: string,
  body: Partial<
    Customer &
      User & {
        street?: string;
        city?: string;
        state?: string;
        postalCode?: string;
        country?: string;
        address?: string;
      }
  >
): Promise<Customer | User | null> => {
  const result = await prisma.$transaction(async (tx: any) => {
    // Handle address update if address fields are provided
    let addressId = undefined;
    if (
      body.street ||
      body.city ||
      body.state ||
      body.postalCode ||
      body.country ||
      body.address
    ) {
      // Get current customer to check for existing address
      const existingCustomer = await tx.customer.findUnique({
        where: { id },
        include: { Address: true },
      });

      if (existingCustomer?.addressId) {
        // Update existing address
        await tx.address.update({
          where: { id: existingCustomer.addressId },
          data: {
            street: body.street || body.address,
            city: body.city,
            state: body.state,
            postalCode: body.postalCode,
            country: body.country,
          },
        });
        addressId = existingCustomer.addressId;
      } else {
        // Create new address
        const newAddress = await tx.address.create({
          data: {
            street: body.street || body.address || "",
            city: body.city || "",
            state: body.state || "",
            postalCode: body.postalCode || "",
            country: body.country || "",
          },
        });
        addressId = newAddress.id;
      }
    }

    const customerData = {
      name: body.name,
      email: body.email,
      profilePhoto: body.profileImg,
      contactNumber: body.contactNumber,
      ...(addressId && { addressId }),
      isDeleted: body.isDeleted,
    };

    const userData = {
      email: body.email,
      needPasswordChange: body.needPasswordChange,
      status: body.status,
    };

    const updatecustomer = await tx.customer.update({
      where: { id },
      data: customerData,
      include: {
        Address: true,
      },
    });
    await tx.user.update({
      where: { id: updatecustomer.userId },
      data: userData,
    });

    return updatecustomer;
  });

  return result;
};
const deleteFromDB = async (id: string): Promise<Customer | null> => {
  await prisma.customer.findUniqueOrThrow({
    where: {
      id,
    },
  });

  const result = await prisma.$transaction(async (tx: any) => {
    const customerDeletedData = await tx.customer.delete({
      where: {
        id,
      },
    });

    await tx.user.delete({
      where: {
        id: customerDeletedData.userId,
      },
    });

    return customerDeletedData;
  });

  return result;
};

const softDeleteFromDB = async (id: string): Promise<Customer | null> => {
  await prisma.customer.findUniqueOrThrow({
    where: {
      id,
      isDeleted: false,
    },
  });

  const result = await prisma.$transaction(async (tx: any) => {
    const customerDeletedData = await tx.customer.update({
      where: {
        id,
      },
      data: {
        isDeleted: true,
      },
    });

    await tx.user.update({
      where: {
        id: customerDeletedData.userId,
      },
      data: {
        status: UserStatus.DELETED,
      },
    });

    return customerDeletedData;
  });

  return result;
};

export const CustomerService = {
  getAllFromDB,
  getByIdFromDB,
  updateIntoDB,
  deleteFromDB,
  softDeleteFromDB,
};
