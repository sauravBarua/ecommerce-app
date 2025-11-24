"use client";

import Link from "next/link";
import Image from "next/image";
import { Facebook, Youtube, Twitter, Instagram, Linkedin } from "lucide-react";

const Footer = () => {
  return (
    <footer
      style={{ backgroundColor: "#FFFFFF" }}
      className="text-gray-800 w-full"
    >
      <div className="w-[80%] mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {" "}
          {/* Company Info */}
          <div>
            <h3 className="text-xl font-semibold mb-4 text-gray-800">
              Paris E Com
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              ElectroHub is your trusted online destination for cutting-edge
              electronics, offering a curated selection of 50,000+ products from
              top brands since 2015. With a focus on quality, sustainability,
              and seamless shopping, we empower everyone to embrace technology
              effortlessly.
            </p>
            <div className="flex space-x-4">
              <Link
                href="#"
                className="text-gray-600 hover:text-blue-600 transition-colors"
              >
                <Facebook className="h-5 w-5" />
              </Link>
              <Link
                href="#"
                className="text-gray-600 hover:text-blue-600 transition-colors"
              >
                <Youtube className="h-5 w-5" />
              </Link>
              <Link
                href="#"
                className="text-gray-600 hover:text-blue-600 transition-colors"
              >
                <Twitter className="h-5 w-5" />
              </Link>
              <Link
                href="#"
                className="text-gray-600 hover:text-blue-600 transition-colors"
              >
                <Instagram className="h-5 w-5" />
              </Link>
              <Link
                href="#"
                className="text-gray-600 hover:text-blue-600 transition-colors"
              >
                <Linkedin className="h-5 w-5" />
              </Link>
            </div>
          </div>{" "}
          {/* Quick Links */}
          <div>
            {" "}
            <h3 className="text-lg font-semibold mb-5 uppercase text-gray-800">
              Quick Links
            </h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/"
                  className="text-gray-600 hover:text-blue-600 transition-colors text-sm"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-gray-600 hover:text-blue-600 transition-colors text-sm"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="text-gray-600 hover:text-blue-600 transition-colors text-sm"
                >
                  Shop
                </Link>
              </li>{" "}
              <li>
                <Link
                  href="/blogs"
                  className="text-gray-600 hover:text-blue-600 transition-colors text-sm"
                >
                  Blogs
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-gray-600 hover:text-blue-600 transition-colors text-sm"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>{" "}
          {/* Help & Info */}
          <div>
            <h3 className="text-lg font-semibold mb-5 uppercase text-gray-800">
              Help & Info
            </h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="#"
                  className="text-gray-600 hover:text-blue-600 transition-colors text-sm"
                >
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="text-gray-600 hover:text-blue-600 transition-colors text-sm"
                >
                  Returns Policies
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="text-gray-600 hover:text-blue-600 transition-colors text-sm"
                >
                  Shipping + Delivery
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="text-gray-600 hover:text-blue-600 transition-colors text-sm"
                >
                  Contact Us
                </Link>
              </li>{" "}
              <li>
                <Link
                  href="#"
                  className="text-gray-600 hover:text-blue-600 transition-colors text-sm"
                >
                  FAQ&apos;s
                </Link>
              </li>
            </ul>
          </div>{" "}
          {/* Contact Us */}
          <div>
            <h3 className="text-lg font-semibold mb-5 uppercase text-gray-800">
              Contact Us
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              Do you have any queries or suggestions?
            </p>
            <p className="text-gray-600 text-sm mb-4">
              <Link
                href="mailto:yourinfo@gmail.com"
                className="hover:text-blue-600 transition-colors"
              >
                yourinfo@gmail.com
              </Link>
            </p>
            <p className="text-gray-600 text-sm mb-1">
              If you need support? Just give us a call.
            </p>
            <p className="text-gray-800 text-base font-medium">
              +55 111 222 333 44
            </p>
          </div>
        </div>{" "}
        <div className="border-t border-gray-400 mt-8 pt-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            <div className="flex items-center">
              <p className="text-gray-600 text-sm mr-2">We ship with:</p>
              <div className="flex space-x-2">
                {" "}
                <Image
                  src="/images/dhl.png"
                  alt="DHL"
                  width={40}
                  height={24}
                  className="h-6 w-auto"
                />
                <Image
                  src="/images/shippingcard.png"
                  alt="Shipping"
                  width={40}
                  height={24}
                  className="h-6 w-auto"
                />
              </div>
            </div>{" "}
            <div className="flex justify-center items-center">
              <p className="text-gray-600 text-sm mr-2">Payment options:</p>
              <div className="flex space-x-2">
                {" "}
                <Image
                  src="/images/visa.jpg"
                  alt="Visa"
                  width={40}
                  height={24}
                  className="h-6 w-auto"
                />
                <Image
                  src="/images/mastercard.jpg"
                  alt="Mastercard"
                  width={40}
                  height={24}
                  className="h-6 w-auto"
                />
                <Image
                  src="/images/paypal.jpg"
                  alt="PayPal"
                  width={40}
                  height={24}
                  className="h-6 w-auto"
                />
              </div>
            </div>{" "}
            <div className="flex flex-col md:flex-row md:justify-end">
              <p className="text-gray-600 text-sm">
                © Copyright 2025
                <a href="#" className="hover:text-blue-600"></a>
              </p>
              <p className="text-gray-600 text-sm ml-0 md:ml-1">
                <a href="#" className="hover:text-blue-600"></a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
