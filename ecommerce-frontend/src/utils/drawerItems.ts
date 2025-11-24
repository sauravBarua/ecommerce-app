import { USER_ROLE } from "@/contants/role";
import { DrawerItem, UserRole } from "@/types";

import {
  LayoutDashboard,
  Users,
  MessageSquare,
  Package,
  FolderOpen,
  ShoppingCart,
  User,
  Key,
  CreditCard,
} from "lucide-react";

export const drawerItems = (role: UserRole): DrawerItem[] => {
  const roleMenus: DrawerItem[] = [];

  const defaultMenus = [
    {
      title: "Profile",
      path: `${role}/profile`,
      icon: User,
    },
    {
      title: "Change Password",
      path: `change-password`,
      icon: Key,
    },
  ];

  switch (role) {
    case USER_ROLE.SUPER_ADMIN:
      roleMenus.push(
        {
          title: "Dashboard",
          path: `${role}`,
          icon: LayoutDashboard,
        },
        {
          title: "Manage Users",
          path: `${role}/manage-users`,
          icon: Users,
        }
      );
      break;

    case USER_ROLE.ADMIN:
      roleMenus.push(
        {
          title: "Dashboard",
          path: `${role}`,
          icon: LayoutDashboard,
        },
        {
          title: "Category",
          path: `${role}/category`,
          icon: FolderOpen,
        },
        {
          title: "Products",
          path: `${role}/products`,
          icon: Package,
        },
        {
          title: "Orders",
          path: `${role}/orders`,
          icon: ShoppingCart,
        },
        {
          title: "Reviews",
          path: `${role}/reviews`,
          icon: MessageSquare,
        }
      );
      break;

    case USER_ROLE.CUSTOMER:
      roleMenus.push(
        {
          title: "My Orders",
          path: `${role}/orders`,
          icon: ShoppingCart,
        },
        {
          title: "Payment History",
          path: `${role}/payment-history`,
          icon: CreditCard,
        }
      );
      break;

    default:
      break;
  }

  return [...roleMenus, ...defaultMenus];
};
