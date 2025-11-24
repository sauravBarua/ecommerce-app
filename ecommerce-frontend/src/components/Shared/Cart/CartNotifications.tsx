"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle, X, ShoppingCart } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface CartNotification {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

const CartNotifications: React.FC = () => {
  const [notifications, setNotifications] = useState<CartNotification[]>([]);

  useEffect(() => {
    const handleCartNotification = (event: CustomEvent) => {
      const { message, type } = event.detail;
      const id = Date.now().toString();

      const newNotification: CartNotification = {
        id,
        message,
        type: type || "success",
      };

      setNotifications((prev) => [...prev, newNotification]);

      // Auto remove after 3 seconds
      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, 3000);
    };

    window.addEventListener(
      "cart-notification",
      handleCartNotification as EventListener
    );

    return () => {
      window.removeEventListener(
        "cart-notification",
        handleCartNotification as EventListener
      );
    };
  }, []);

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "error":
        return <X className="h-5 w-5 text-red-500" />;
      default:
        return <ShoppingCart className="h-5 w-5 text-blue-500" />;
    }
  };

  const getBackgroundColor = (type: string) => {
    switch (type) {
      case "success":
        return "bg-green-50 border-green-200";
      case "error":
        return "bg-red-50 border-red-200";
      default:
        return "bg-blue-50 border-blue-200";
    }
  };

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {notifications.map((notification) => (
        <Card
          key={notification.id}
          className={`${getBackgroundColor(
            notification.type
          )} shadow-lg animate-in slide-in-from-right-full duration-300`}
        >
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              {getIcon(notification.type)}
              <span className="text-sm font-medium text-gray-900 flex-1">
                {notification.message}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeNotification(notification.id)}
                className="p-1 h-auto hover:bg-transparent"
              >
                <X className="h-4 w-4 text-gray-500" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default CartNotifications;
