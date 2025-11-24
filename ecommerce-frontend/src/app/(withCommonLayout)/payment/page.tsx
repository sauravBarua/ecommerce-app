"use client";

import { CheckCircle, X, AlertCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface PropTypes {
  searchParams: { status: string };
}

const PaymentStatusPage = ({ searchParams }: PropTypes) => {
  const status = searchParams.status; // could be success, cancel, failed

  let icon;
  let title;
  switch (status) {
    case "success":
      icon = <CheckCircle className="w-24 h-24 text-green-600" />;
      title = "Payment Successful";
      break;
    case "cancel":
      icon = <X className="w-24 h-24 text-red-600" />;
      title = "Payment Cancelled";
      break;
    case "failed":
      icon = <AlertCircle className="w-24 h-24 text-red-600" />;
      title = "Payment Failed";
      break;
    default:
      icon = null;
      title = "Unknown Status!";
  }
  return (
    <div className="container mx-auto px-4">
      <Card className="mx-auto w-full max-w-md mt-10 md:mt-20">
        <CardContent className="py-8 px-4">
          <div className="flex flex-col items-center justify-center space-y-4">
            {icon}
            <h2 className="text-2xl font-semibold text-center">{title}</h2>
            {status === "success" && (
              <Button size="sm" variant="outline" asChild>
                <Link href="/dashboard/customer/orders">Go To Dashboard</Link>
              </Button>
            )}
            {status !== "success" && (
              <Button size="sm" variant="outline" asChild>
                <Link href="/products">Book Again</Link>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentStatusPage;
