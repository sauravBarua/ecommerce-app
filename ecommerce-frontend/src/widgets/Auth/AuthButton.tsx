import { getUserInfo } from "@/services/auth.services";
import { useRouter } from "next/navigation";
import { User, LogOut } from "lucide-react";
import Link from "next/link";
import { logoutUser } from "@/services/actions/logoutUser";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const AuthButton = () => {
  const userInfo = getUserInfo();
  const router = useRouter();

  // Logout handler - redirects to home page
  const handleLogOut = () => {
    logoutUser(router); // Clears user data and redirects to "/"
  };

  return userInfo?.userId ? (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarFallback>
              <User className="h-4 w-4" />
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuItem asChild>
          <Link href="/dashboard/customer/profile" className="cursor-pointer">
            <User className="mr-2 h-4 w-4" />
            <span>My Account</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogOut} className="cursor-pointer">
          <LogOut className="mr-2 h-4 w-4" />
          <span>Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ) : (
    // Login Button
    <Button asChild>
      <Link href="/login">Login</Link>
    </Button>
  );
};

export default AuthButton;
