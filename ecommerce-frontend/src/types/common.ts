import { USER_ROLE } from "@/contants/role";
import { LucideIcon } from "lucide-react";

export type IMeta = {
  page: number;
  limit: number;
  total: number;
};

export type UserRole = keyof typeof USER_ROLE;

export interface DrawerItem {
  title: string;
  path: string;
  parentPath?: string;
  icon?: LucideIcon;
  child?: DrawerItem[];
}

export type ResponseSuccessType = {
  data: any;
  meta?: IMeta;
};

export type IGenericErrorResponse = {
  statusCode: number;
  message: string;
  errorMessages: IGenericErrorMessage[];
};

export type IGenericErrorMessage = {
  path: string | number;
  message: string;
};

export const getItems = (
  categories: { id: string; title: string }[] | null
): { label: string; value: string }[] => {
  if (!categories || !Array.isArray(categories)) {
    return [];
  }

  return categories.map((category) => ({
    label: category.title,
    value: category.id,
  }));
};
