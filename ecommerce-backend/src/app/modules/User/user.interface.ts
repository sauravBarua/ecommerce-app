import { UserStatus } from "@prisma/client";

export type IUser = {
  id: string;
  email: string;
  role: string;
  needPasswordChange: boolean;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
};

export type IUserFilterRequest = {
  searchTerm?: string | undefined;
  email?: string | undefined;
  status?: UserStatus | undefined;
};

export interface IAdmin {
  name: string;
  contactNumber: string;
}

export interface ICreateAdmin {
  email: string;
  password: string;
  admin: {
    name: string;
    contactNumber: string;
    // Address fields
    street?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
}

export interface ICustomer {
  name: string;
  contactNumber: string;
}

export interface ICreateCustomer {
  customer: { [x: string]: any };
  // Required fields
  email: string;
  password: string;
  name: string;

  // Optional fields
  contactNumber?: string | null;
  addressId?: string | null;
  profilePhoto?: string | null;
}

export interface IUserProfile {
  name?: string;
  contactNumber?: string | null;
  profilePhoto?: string | null;
  // Address fields
  street?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export interface IChangeUserStatus {
  status: UserStatus;
}
