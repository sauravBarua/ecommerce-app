import * as React from "react";
import { Upload } from "lucide-react";
import { Controller, useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Image from "next/image";

type TProps = {
  name: string;
  label?: string;
  className?: string;
  existingImage?: string; // URL for the existing image
  multiple?: boolean; // Support multiple files
  accept?: string; // File type restrictions
  maxSize?: number; // Max file size in bytes
};

export default function EComFileUploader({
  name,
  label,
  className,
  existingImage,
  multiple = false,
  accept = "image/*",
  maxSize = 5 * 1024 * 1024, // 5MB default
}: TProps) {
  const { control } = useFormContext();
  const [dragActive, setDragActive] = React.useState(false);
  const [preview, setPreview] = React.useState<string[]>([]);
  const [allSelectedFiles, setAllSelectedFiles] = React.useState<File[]>([]);

  const validateFile = (file: File): string | null => {
    if (file.size > maxSize) {
      return `File size should be less than ${(maxSize / (1024 * 1024)).toFixed(
        1
      )}MB`;
    }
    return null;
  };

  const checkImageDimensions = (
    file: File
  ): Promise<{ width: number; height: number; isSquare: boolean }> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = document.createElement("img");
        img.onload = () => {
          const isSquare = img.width === img.height;
          resolve({ width: img.width, height: img.height, isSquare });
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFiles = async (
    files: FileList | null,
    onChange: (value: any) => void
  ) => {
    if (!files) return;

    const fileArray = Array.from(files);
    const validFiles: File[] = [];
    const errors: string[] = [];
    const warnings: string[] = [];

    for (const file of fileArray) {
      const error = validateFile(file);
      if (error) {
        errors.push(`${file.name}: ${error}`);
      } else {
        validFiles.push(file);

        // Check if image is square
        if (file.type.startsWith("image/")) {
          const dimensions = await checkImageDimensions(file);
          if (!dimensions.isSquare) {
            warnings.push(
              `${file.name}: ${dimensions.width}x${dimensions.height} - Recommended: Square images (e.g., 800x800) for best display`
            );
          }
        }
      }
    }

    if (errors.length > 0) {
      alert(errors.join("\n"));
    }

    if (warnings.length > 0) {
      console.warn("Image dimension warnings:\n" + warnings.join("\n"));
    }

    if (validFiles.length > 0) {
      if (multiple) {
        // For multiple files, accumulate all selected files
        const updatedFiles = [...allSelectedFiles, ...validFiles];
        setAllSelectedFiles(updatedFiles);

        // Create preview URLs for all files
        const allPreviewUrls = updatedFiles.map((file) =>
          URL.createObjectURL(file)
        );
        setPreview(allPreviewUrls);

        // Return all accumulated files
        onChange(updatedFiles);
      } else {
        // For single file, replace existing
        const previewUrls = validFiles.map((file) => URL.createObjectURL(file));
        setPreview(previewUrls);
        setAllSelectedFiles(validFiles);

        onChange(validFiles[0]);
      }
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent, onChange: (value: any) => void) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    handleFiles(files, onChange);
  };

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { onChange, value, ...field } }) => {
        return (
          <div className="space-y-4">
            {/* Display existing image if it exists */}
            {existingImage && (
              <div className="relative w-full h-[200px]">
                <Image
                  src={existingImage}
                  alt="Existing Product"
                  fill
                  style={{ objectFit: "cover", borderRadius: "4px" }}
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
            )}

            {/* File Upload Area */}
            <div
              className={cn(
                "relative border-2 border-dashed border-gray-300 rounded-lg p-6 transition-colors",
                dragActive && "border-blue-400 bg-blue-50",
                className
              )}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={(e) => handleDrop(e, onChange)}
            >
              <div className="text-center">
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <div className="mt-4">
                  <Button variant="outline" className="relative">
                    <span className="flex items-center gap-2">
                      <Upload className="h-4 w-4" />
                      {label || "Upload files"}
                    </span>
                    <input
                      {...field}
                      type="file"
                      accept={accept}
                      multiple={multiple}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        handleFiles(e.target.files, onChange);
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </Button>
                </div>
                <p className="mt-2 text-sm text-gray-500">
                  or drag and drop files here
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {accept === "image/*" ? "Images only" : accept} • Max{" "}
                  {(maxSize / (1024 * 1024)).toFixed(1)}MB
                </p>
                <p className="text-xs text-blue-600 font-medium mt-2">
                  💡 Tip: Upload square images (e.g., 800x800 or 1000x1000) for
                  perfect cart thumbnails
                </p>
              </div>
            </div>

            {/* Preview Images */}
            {preview.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {preview.map((url, index) => (
                  <div key={index} className="relative group">
                    <div className="relative w-full h-24 bg-gray-100 rounded-md overflow-hidden">
                      <Image
                        src={url}
                        alt={`Preview ${index + 1}`}
                        fill
                        style={{ objectFit: "cover" }}
                        sizes="150px"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const newPreview = preview.filter(
                          (_, i) => i !== index
                        );
                        setPreview(newPreview);

                        // Update accumulated files
                        const newFiles = allSelectedFiles.filter(
                          (_, i) => i !== index
                        );
                        setAllSelectedFiles(newFiles);

                        // Clean up the revoked URL
                        URL.revokeObjectURL(url);

                        // Update form value
                        if (multiple) {
                          onChange(newFiles.length > 0 ? newFiles : null);
                        } else {
                          onChange(null);
                          setAllSelectedFiles([]);
                        }
                      }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }}
    />
  );
}
