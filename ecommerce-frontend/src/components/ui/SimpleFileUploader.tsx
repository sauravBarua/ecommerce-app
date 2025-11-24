import React, { useState, useCallback } from "react";
import { Upload, X, File, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface FileWithPreview extends File {
  preview?: string;
}

interface SimpleFileUploaderProps {
  onFilesChange?: (files: File[]) => void;
  maxFiles?: number;
  maxSize?: number; // in bytes
  accept?: string;
  className?: string;
  disabled?: boolean;
}

const SimpleFileUploader: React.FC<SimpleFileUploaderProps> = ({
  onFilesChange,
  maxFiles = 10,
  maxSize = 5 * 1024 * 1024, // 5MB
  accept = "image/*",
  className,
  disabled = false,
}) => {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [dragActive, setDragActive] = useState(false);

  const addFiles = useCallback(
    (newFiles: FileList | File[]) => {
      const validateFile = (file: File): string | null => {
        if (file.size > maxSize) {
          return `File "${file.name}" is too large. Max size: ${(
            maxSize /
            (1024 * 1024)
          ).toFixed(1)}MB`;
        }
        return null;
      };

      const fileArray = Array.from(newFiles);
      const validFiles: FileWithPreview[] = [];
      const errors: string[] = [];

      fileArray.forEach((file) => {
        const error = validateFile(file);
        if (error) {
          errors.push(error);
        } else if (files.length + validFiles.length < maxFiles) {
          const fileWithPreview = file as FileWithPreview;
          if (file.type.startsWith("image/")) {
            fileWithPreview.preview = URL.createObjectURL(file);
          }
          validFiles.push(fileWithPreview);
        }
      });

      if (errors.length > 0) {
        alert(errors.join("\n"));
      }

      if (validFiles.length > 0) {
        const updatedFiles = [...files, ...validFiles];
        setFiles(updatedFiles);
        onFilesChange?.(updatedFiles);
      }
    },
    [files, maxFiles, maxSize, onFilesChange]
  );

  const removeFile = useCallback(
    (index: number) => {
      const fileToRemove = files[index];
      if (fileToRemove.preview) {
        URL.revokeObjectURL(fileToRemove.preview);
      }

      const updatedFiles = files.filter((_, i) => i !== index);
      setFiles(updatedFiles);
      onFilesChange?.(updatedFiles);
    },
    [files, onFilesChange]
  );

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (disabled) return;

    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles.length > 0) {
      addFiles(droppedFiles);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (selectedFiles && selectedFiles.length > 0) {
      addFiles(selectedFiles);
    }
    // Reset input value to allow uploading the same file again
    e.target.value = "";
  };

  const renderFilePreview = (file: FileWithPreview, index: number) => {
    const isImage = file.type.startsWith("image/");

    return (
      <div
        key={index}
        className="relative group bg-gray-50 rounded-lg p-3 border"
      >
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            {isImage && file.preview ? (
              <div className="w-12 h-12 relative rounded overflow-hidden">
                <Image
                  src={file.preview}
                  alt={file.name}
                  fill
                  className="object-cover"
                  sizes="48px"
                />
              </div>
            ) : (
              <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center">
                {isImage ? (
                  <ImageIcon className="w-6 h-6 text-gray-400" />
                ) : (
                  <File className="w-6 h-6 text-gray-400" />
                )}
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {file.name}
            </p>
            <p className="text-xs text-gray-500">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>

          <button
            type="button"
            onClick={() => removeFile(index)}
            className="flex-shrink-0 p-1 rounded-full hover:bg-gray-200 transition-colors"
          >
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* Upload Area */}
      <div
        className={cn(
          "border-2 border-dashed rounded-lg p-6 text-center transition-colors",
          dragActive ? "border-blue-400 bg-blue-50" : "border-gray-300",
          disabled
            ? "opacity-50 cursor-not-allowed"
            : "cursor-pointer hover:border-gray-400"
        )}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="space-y-2">
          <Upload className="mx-auto h-8 w-8 text-gray-400" />
          <div>
            <Button
              variant="outline"
              disabled={disabled || files.length >= maxFiles}
              className="relative"
            >
              Choose Files
              <input
                type="file"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={handleFileInput}
                accept={accept}
                multiple={maxFiles > 1}
                disabled={disabled || files.length >= maxFiles}
              />
            </Button>
          </div>
          <p className="text-sm text-gray-500">or drag and drop files here</p>
          <p className="text-xs text-gray-400">
            {accept === "image/*" ? "Images" : "Files"} up to{" "}
            {(maxSize / (1024 * 1024)).toFixed(1)}MB • Max {maxFiles} files
          </p>
        </div>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-gray-900">
            Uploaded Files ({files.length}/{maxFiles})
          </h3>
          <div className="space-y-2">
            {files.map((file, index) => renderFilePreview(file, index))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SimpleFileUploader;
