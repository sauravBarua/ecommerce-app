import { UserStatus, type Admin, type Prisma, type User } from "@prisma/client";
import prisma from "../../../shared/prisma";

const getAllFromDB = async () => {
  const result = await prisma.admin.findMany();
  return result;
};

const getByIdFromDB = async (id: string): Promise<Admin | null> => {
  const result = await prisma.admin.findUnique({
    where: {
      id,
      isDeleted: false,
    },
  });

  return result;
};

const updateIntoDB = async (
  id: string,
  body: Partial<Admin & User>
): Promise<Admin | User | null> => {
  const result = await prisma.$transaction(async (tx: any) => {
    const adminData = {
      name: body.name,
      email: body.email,
      addressId: body.addressId,
      profilePhoto: body.profileImg,
      contactNumber: body.contactNumber,
      isDeleted: body.isDeleted,
    };

    const userData = {
      email: body.email,
      needPasswordChange: body.needPasswordChange,
      status: body.status,
    };

    const updateAdmin = await tx.admin.update({
      where: { id },
      data: adminData,
    });
    await tx.user.update({
      where: { id: updateAdmin.userId },
      data: userData,
    });

    return updateAdmin;
  });

  return result;
};

const deleteFromDB = async (id: string): Promise<Admin | null> => {
  await prisma.admin.findUniqueOrThrow({
    where: {
      id,
    },
  });

  const result = await prisma.$transaction(async (tx: any) => {
    const adminDeletedData = await tx.admin.delete({
      where: {
        id,
      },
    });

    await tx.user.delete({
      where: {
        id: adminDeletedData.userId,
      },
    });

    return adminDeletedData;
  });

  return result;
};

const softDeleteFromDB = async (id: string): Promise<Admin | null> => {
  await prisma.admin.findUniqueOrThrow({
    where: {
      id,
      isDeleted: false,
    },
  });

  const result = await prisma.$transaction(async (tx: any) => {
    const adminDeletedData = await tx.admin.update({
      where: {
        id,
      },
      data: {
        isDeleted: true,
      },
    });

    await tx.user.update({
      where: {
        id: adminDeletedData.userId,
      },
      data: {
        status: UserStatus.DELETED,
      },
    });

    return adminDeletedData;
  });

  return result;
};

export const AdminService = {
  getAllFromDB,
  getByIdFromDB,
  updateIntoDB,
  deleteFromDB,
  softDeleteFromDB,
};
