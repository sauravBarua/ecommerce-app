"use client";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import React, { ReactNode } from "react";

interface IFileUploadButton {
  name: string;
  label?: string;
  accept?: string;
  className?: string;
  icon?: ReactNode;
  variant?:
    | "default"
    | "outline"
    | "secondary"
    | "ghost"
    | "link"
    | "destructive";
  onFileUpload: (file: File) => void;
}

const AutoFileUploader = ({
  name,
  label,
  accept,
  className,
  icon,
  variant = "default",
  onFileUpload,
}: IFileUploadButton) => {
  return (
    <div>
      <Button variant={variant} className={cn("relative", className)}>
        <span className="flex items-center gap-2">
          {icon ? icon : <Upload className="h-4 w-4" />}
          {label || "Upload file"}
        </span>
        <input
          type="file"
          id={name}
          name={name}
          accept={accept}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              onFileUpload(file);
            }
          }}
        />
      </Button>
    </div>
  );
};

export default AutoFileUploader;
