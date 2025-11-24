import { Controller, useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { FormMessage } from "@/components/ui/form";

type TInputProps = {
  name: string;
  label?: string;
  type?: string;
  className?: string;
  placeholder?: string;
  required?: boolean;
};

const FormInput = ({
  name,
  label,
  type = "text",
  className,
  placeholder,
  required,
}: TInputProps) => {
  const { control } = useFormContext();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState: { error } }) => (
        <div className="space-y-2">
          {label && (
            <Label htmlFor={name} className={required ? "required" : ""}>
              {label}
            </Label>
          )}{" "}
          <Input
            id={name}
            {...field}
            type={type}
            placeholder={placeholder || label}
            className={cn("w-full", className)}
            aria-invalid={!!error}
            aria-describedby={error ? `${name}-error` : undefined}
          />
          {error && (
            <FormMessage className="text-destructive text-xs mt-1">
              {error.message}
            </FormMessage>
          )}
        </div>
      )}
    />
  );
};

export default FormInput;
