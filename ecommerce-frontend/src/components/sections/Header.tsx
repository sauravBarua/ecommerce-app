"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Search, User, ShoppingCart, Menu } from "lucide-react";
import dynamic from "next/dynamic";
import { useAppSelector } from "@/redux/hooks";

const AuthButton = dynamic(() => import("@/widgets/Auth/AuthButton"), {
  ssr: false,
});

const Header = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const cartItems = useAppSelector((state) => state.cart.products || []);
  const cartItemCount = cartItems.reduce(
    (total, item) => total + (item.quantity || 1),
    0
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Navigate to products page with search query
      window.location.href = `/products?search=${encodeURIComponent(
        searchQuery.trim()
      )}`;
    }
  };

  const navigationItems = [
    { href: "#billboard", label: "Home" },
    { href: "#company-services", label: "Services" },
    { href: "#mobile-products", label: "Products" },
    { href: "#smart-watches", label: "Watches" },
    { href: "#yearly-sale", label: "Sale" },
    { href: "#latest-blog", label: "Blog" },
  ];
  const pageItems = [
    { href: "/about", label: "About" },
    { href: "/blog", label: "Blog" },
    { href: "/shop", label: "Shop" },
    { href: "/products", label: "All Products" },
    { href: "/cart", label: "Cart" },
    { href: "/checkout", label: "Checkout" },
    { href: "/single-post", label: "Single Post" },
    { href: "/single-product", label: "Single Product" },
    { href: "/contact", label: "Contact" },
  ];

  const categories = [
    "Mobile Phones",
    "Smart Watches",
    "Headphones",
    "Accessories",
    "Monitors",
    "Speakers",
    "Memory Cards",
  ];

  return (
    <>
      {/* Header */}
      <header
        className="fixed top-0 left-0 right-0 z-40 border-b w-full"
        style={{ backgroundColor: "#fff" }}
      >
        <nav className="w-[80%] mx-auto px-4 py-2">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex-shrink-0">
              {/* <Image
                src="/images/main-logo.png"
                alt="MiniStore Logo"
                width={100}
                height={32}
                className="h-6 w-auto"
              /> */}
              <h3 className="text-xl font-semibold mb-4 text-gray-800">
                Paris E Com
              </h3>
            </Link>
            {/* Search Bar */}
            <div className="hidden md:flex flex-1 max-w-md mx-8">
              <form onSubmit={handleSearchSubmit} className="relative w-full">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full px-4 py-2 pr-10 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#72AEC8] focus:border-transparent"
                  style={{
                    borderColor: "#D8D8D8",
                  }}
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded"
                >
                  <Search className="h-4 w-4 text-gray-500" />
                </button>
              </form>
            </div>
            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-6">
              <NavigationMenu>
                {" "}
                <NavigationMenuList>
                  {navigationItems.map((item) => (
                    <NavigationMenuItem key={item.href}>
                      {" "}
                      <NavigationMenuLink asChild>
                        <Link
                          href={item.href}
                          className="px-2 py-1 text-sm font-medium transition-colors uppercase block hover:text-[#72AEC8]"
                          style={{
                            color: "#717171",
                          }}
                        >
                          {item.label}
                        </Link>
                      </NavigationMenuLink>
                    </NavigationMenuItem>
                  ))}

                  {/* Pages Dropdown */}
                  <NavigationMenuItem>
                    <NavigationMenuTrigger
                      className="text-sm font-medium transition-colors uppercase"
                      style={{ color: "#717171" }}
                    >
                      Pages
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      {" "}
                      <div className="grid gap-1 p-4 w-48">
                        {pageItems.map((item) => (
                          <NavigationMenuLink key={item.href} asChild>
                            {" "}
                            <Link
                              href={item.href}
                              className="block px-3 py-2 text-sm rounded transition-colors hover:text-[#72AEC8] hover:bg-[#F3F3F3]"
                              style={{
                                color: "#AEAEAE",
                              }}
                            >
                              {item.label}
                            </Link>
                          </NavigationMenuLink>
                        ))}
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                </NavigationMenuList>
              </NavigationMenu>
            </div>{" "}
            {/* User Actions */}
            <div className="flex items-center space-x-2">
              {/* Mobile Search */}
              <Link href="/products">
                <Button
                  variant="ghost"
                  size="sm"
                  className="md:hidden h-8 w-8 p-0"
                >
                  <Search className="h-4 w-4" />
                </Button>
              </Link>

              {/* User */}
              <AuthButton />
              {/* <Button
                variant="ghost"
                size="sm"
                className="hidden sm:flex h-8 w-8 p-0"
              >
                <User className="h-4 w-4" />
              </Button> */}

              {/* Cart */}
              <Link href="/cart">
                <Button
                  variant="ghost"
                  size="sm"
                  className="relative h-8 w-8 p-0"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {cartItemCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {cartItemCount > 99 ? "99+" : cartItemCount}
                    </span>
                  )}
                </Button>
              </Link>

              {/* Mobile Menu */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="lg:hidden h-8 w-8 p-0"
                  >
                    <Menu className="h-4 w-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80">
                  <div className="flex flex-col h-full">
                    <div className="flex items-center justify-between mb-8">
                      <Image
                        src="/images/main-logo.png"
                        alt="MiniStore Logo"
                        width={120}
                        height={40}
                        className="h-8 w-auto"
                      />
                    </div>

                    <nav className="flex-1">
                      <div className="space-y-4">
                        {" "}
                        {navigationItems.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            className="block py-2 text-sm font-medium transition-colors uppercase hover:text-[#72AEC8]"
                            style={{ color: "#717171" }}
                          >
                            {item.label}
                          </Link>
                        ))}
                        <div className="border-t pt-4">
                          <h3
                            className="text-sm font-medium mb-2 uppercase"
                            style={{ color: "#717171" }}
                          >
                            Pages
                          </h3>{" "}
                          <div className="space-y-2 pl-4">
                            {pageItems.map((item) => (
                              <Link
                                key={item.href}
                                href={item.href}
                                className="block py-1 text-sm transition-colors hover:text-[#72AEC8]"
                                style={{ color: "#AEAEAE" }}
                              >
                                {item.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      </div>
                    </nav>

                    <div className="border-t pt-4">
                      <div className="flex items-center justify-center space-x-4">
                        <Link href="/products">
                          <Button variant="ghost" size="sm">
                            <Search className="h-5 w-5" />
                          </Button>
                        </Link>
                        <Button variant="ghost" size="sm">
                          <User className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
};

export default Header;
