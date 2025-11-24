"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Key, Check } from "lucide-react";
import { FieldValues } from "react-hook-form";
import { useForgotPasswordMutation } from "@/redux/api/authApi";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import EComForm from "@/widgets/forms/EComForm";
import FormInput from "@/widgets/forms/FormInput";

const validationSchema = z.object({
  email: z.string().email("Please enter a valid email address!"),
});

const ForgotPassword = () => {
  const [forgotPassword, { isSuccess }] = useForgotPasswordMutation();

  const onSubmit = async (values: FieldValues) => {
    try {
      const res = await forgotPassword(values);

      if ("data" in res && res.data.status === 200) {
        toast.success("Check Your Email for Reset Link");
      } else {
        throw new Error("Something Went Wrong, Try Again");
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardContent className="p-6">
          <div className="text-center mb-6">
            <div className="mx-auto w-24 h-24 flex items-center justify-center rounded-full bg-blue-100 mb-4">
              <Key className="w-12 h-12 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Forgot password
            </h2>
          </div>

          {isSuccess && (
            <Alert className="mb-4">
              <Check className="h-4 w-4" />
              <span>
                An Email with reset password link was sent to your email
              </span>
            </Alert>
          )}

          {!isSuccess && (
            <EComForm
              onSubmit={onSubmit}
              defaultValues={{ email: "" }}
              resolver={zodResolver(validationSchema)}
            >
              <div className="space-y-4">
                <FormInput
                  name="email"
                  type="email"
                  label="Your email"
                  placeholder="Enter your email address"
                  className="w-full"
                />
              </div>

              <Button type="submit" className="w-full mt-6">
                Send Reset Link
              </Button>
            </EComForm>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ForgotPassword;
