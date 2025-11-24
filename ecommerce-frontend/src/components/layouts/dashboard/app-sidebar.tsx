"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  Star,
  ShoppingBag,
  Folder,
  ClipboardList,
  User,
  KeyRound,
  LogOut,
  ChevronDown,
  CreditCard,
  Award,
} from "lucide-react";
import { USER_ROLE } from "@/contants/role";
import { getUserInfo } from "@/services/auth.services";
import { logoutUser } from "@/services/actions/logoutUser";
import assets from "@/assets";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// Helper function to get menu items based on user role
const getMenuItems = (userRole: string) => {
  const roleMenus: { title: string; path: string; icon: any }[] = [];

  const defaultMenus = [
    {
      title: "Profile",
      path: `${userRole}/profile`,
      icon: User,
    },
    {
      title: "Change Password",
      path: `change-password`,
      icon: KeyRound,
    },
  ];

  switch (userRole) {
    case USER_ROLE.SUPER_ADMIN:
      roleMenus.push(
        {
          title: "Dashboard",
          path: `${userRole}`,
          icon: LayoutDashboard,
        },
        {
          title: "Manage Users",
          path: `${userRole}/manage-users`,
          icon: Users,
        }
      );
      break;

    case USER_ROLE.ADMIN:
      roleMenus.push(
        {
          title: "Dashboard",
          path: `${userRole}`,
          icon: LayoutDashboard,
        },
        {
          title: "Category",
          path: `${userRole}/category`,
          icon: Folder,
        },
        {
          title: "Brand",
          path: `${userRole}/brand`,
          icon: Award,
        },
        {
          title: "Products",
          path: `${userRole}/products`,
          icon: ShoppingBag,
        },
        {
          title: "Orders",
          path: `${userRole}/orders`,
          icon: ClipboardList,
        },
        {
          title: "Reviews",
          path: `${userRole}/reviews`,
          icon: Star,
        }
      );
      break;

    case USER_ROLE.CUSTOMER:
      roleMenus.push(
        {
          title: "My Orders",
          path: `${userRole}/orders`,
          icon: LayoutDashboard,
        },
        {
          title: "Payment History",
          path: `${userRole}/payment-history`,
          icon: CreditCard,
        }
      );
      break;

    default:
      break;
  }

  return [...roleMenus, ...defaultMenus];
};

export function AppSidebar() {
  const [userRole, setUserRole] = useState("");
  const pathname = usePathname();
  const router = useRouter();
  const { openMobile, setOpenMobile, isMobile } = useSidebar();

  useEffect(() => {
    const userInfo = getUserInfo();
    if (userInfo) {
      setUserRole((userInfo as any).role || "");
    }
  }, []);

  const menuItems = getMenuItems(userRole);
  const handleLogout = () => {
    logoutUser(router);
  };

  // Close sidebar when route changes on mobile
  useEffect(() => {
    if (isMobile && openMobile) {
      setOpenMobile(false);
    }
  }, [pathname, setOpenMobile, isMobile, openMobile]);

  return (
    <Sidebar className="border-r">
      <SidebarContent className="flex h-full flex-col">
        {/* Logo and Brand */}
        <div className="flex items-center space-x-2 px-4 py-4">
          <Link
            href="/"
            className="flex items-center gap-2"
            onClick={() => isMobile && setOpenMobile(false)}
          >
            <Image src={assets.svgs.logo} width={40} height={40} alt="logo" />
            <span className="text-xl font-semibold">PARIS-E-COM</span>
          </Link>
        </div>

        {/* Main Menu */}
        <SidebarGroup>
          <SidebarGroupLabel>Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const isActive = pathname.includes(`/dashboard/${item.path}`);

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      className={
                        isActive ? "bg-accent text-accent-foreground" : ""
                      }
                    >
                      <Link
                        href={`/dashboard/${item.path}`}
                        className="flex items-center gap-3"
                        onClick={() => isMobile && setOpenMobile(false)}
                      >
                        <item.icon className="h-5 w-5" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Account Menu */}
        <div className="mt-auto px-4 py-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="w-full flex items-center justify-between px-2"
              >
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>
                      {userRole.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span>Account</span>
                </div>
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem asChild>
                <Link
                  href={`/dashboard/${userRole}/profile`}
                  className="cursor-pointer"
                  onClick={() => isMobile && setOpenMobile(false)}
                >
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  if (isMobile) setOpenMobile(false);
                  handleLogout();
                }}
                className="text-red-600 cursor-pointer"
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
