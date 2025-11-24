"use client";

import { useEffect, useState } from "react";
import { Menu, Search } from "lucide-react";

import { getUserInfo } from "@/services/auth.services";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@radix-ui/react-avatar";

export function DashboardHeader() {
  const [userRole, setUserRole] = useState("");
  const [userName, setUserName] = useState("");
  const { toggleSidebar } = useSidebar();

  useEffect(() => {
    const userInfo = getUserInfo();
    if (userInfo) {
      setUserRole((userInfo as any).role || "");
      setUserName((userInfo as any).name || "User");
    }
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-6">
      {/* Mobile sidebar toggle */}{" "}
      <Button
        variant="outline"
        size="icon"
        className="mr-2 md:hidden"
        onClick={toggleSidebar}
      >
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle Menu</span>
      </Button>
      <div className="w-full flex-1">
        <form className="hidden md:block">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search for products, orders or customers..."
              className="w-full bg-background pl-8 md:w-2/3 lg:w-1/3"
            />
          </div>
        </form>
      </div>
      <div className="flex items-center gap-2">
        {/* <Avatar className="h-8 w-8">
          <AvatarFallback>
            {userName.charAt(0).toUpperCase() ||
              userRole.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar> */}
      </div>
    </header>
  );
}
