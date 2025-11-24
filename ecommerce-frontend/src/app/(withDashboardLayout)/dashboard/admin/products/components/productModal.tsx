/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import { useForm, FieldValues } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";

// API imports
import { useGetAllcategoriesQuery } from "@/redux/api/categoryApi";
import { useGetAllBrandsQuery } from "@/redux/api/brandApi";
import {
  useCreateProductMutation,
  useUpdateProductMutation,
} from "@/redux/api/productApi";
import { modifyPayload } from "@/utils/modifyPayload";
import { IProduct } from "@/types/product";

// UI components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

// MultipleSelectChip is already using shadcn/ui components
import CategorySelectChip from "./CategorySelectChip";
import BrandSelectChip from "./BrandSelectChip";
import EComSelectField from "@/widgets/forms/EComSelectField";
import FormInput from "@/widgets/forms/FormInput";
import EComFileUploader from "@/widgets/forms/EComFileUploader";

// Define product validation schema for creating new products
const createProductSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  description: z.string().min(1, "Description is required"),
  price: z.coerce.number().min(0, "Price must be a positive number"),
  stockQuantity: z.coerce
    .number()
    .int()
    .min(0, "Stock quantity must be a non-negative integer"),
  onStock: z.string(),
  categoryId: z.string().optional(),
  brandId: z.string().optional(),
  files: z.any().optional(),
});

// Define product validation schema for editing products (all fields optional, no minimum validations)
const editProductSchema = z
  .object({
    name: z.string().optional(),
    description: z.string().optional(),
    price: z.coerce.number().optional(),
    stockQuantity: z.coerce.number().int().optional(),
    onStock: z.string().optional(),
    categoryId: z.string().optional(),
    brandId: z.string().optional(),
    files: z.any().optional(),
  })
  .partial();

type CreateProductFormValues = z.infer<typeof createProductSchema>;
type EditProductFormValues = z.infer<typeof editProductSchema>;
type ProductFormValues = CreateProductFormValues | EditProductFormValues;

type TProps = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  product?: IProduct | undefined;
  productId?: string | null;
};

const capitalizeFirstLetter = (value: string) => {
  return value.charAt(0).toUpperCase() + value.slice(1);
};

const ProductModal = ({ open, setOpen, product, productId }: TProps) => {
  const isEditing = !!productId;
  const { isSuccess, data: allCategories } =
    useGetAllcategoriesQuery(undefined);
  const { data: allBrands } = useGetAllBrandsQuery(undefined);
  const [selectedIds, setSelectedIds] = useState<string[]>(
    product?.categoriesId || product?.categoryId
      ? [product.categoriesId || product.categoryId!]
      : []
  );
  const [selectedBrandIds, setSelectedBrandIds] = useState<string[]>(
    product?.brandId ? [product.brandId] : []
  );
  const [createProduct] = useCreateProductMutation();
  const [updateProduct] = useUpdateProductMutation();
  const [error, setError] = useState("");
  const [previewImages, setPreviewImages] = useState<string[]>(
    Array.isArray(product?.productImages)
      ? product.productImages
      : product?.productImages
      ? [product.productImages]
      : []
  );

  // Initialize form with appropriate schema based on create/edit mode
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(isEditing ? editProductSchema : createProductSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      stockQuantity: 0,
      onStock: "false",
      categoryId: "",
      brandId: "",
      files: undefined,
    },
  });

  // Update form values and selected IDs when product changes or modal opens
  useEffect(() => {
    if (open) {
      if (product && isEditing) {
        // Update brand selection
        setSelectedBrandIds(product.brandId ? [product.brandId] : []);

        // Update category selection
        setSelectedIds(
          product.categoriesId || product.categoryId
            ? [product.categoriesId || product.categoryId!]
            : []
        );

        // Update preview images
        const existingImages = Array.isArray(product.productImages)
          ? product.productImages
          : product.productImages
          ? [product.productImages]
          : [];
        setPreviewImages(existingImages);

        // Reset form with product data for editing
        form.reset({
          name: product.title || product.name || "",
          description: product.description || "",
          price: product.price || 0,
          stockQuantity: product.stockQuantity || 0,
          onStock: product.onStock?.toString() || "false",
          categoryId: product.categoriesId || product.categoryId || "",
          brandId: product.brandId || "",
          files: undefined,
        });
      } else {
        // Reset for new product
        setSelectedBrandIds([]);
        setSelectedIds([]);
        setPreviewImages([]);
        form.reset({
          name: "",
          description: "",
          price: 0,
          stockQuantity: 0,
          onStock: "false",
          categoryId: "",
          brandId: "",
          files: undefined,
        });
      }
    }
  }, [product, form, open, isEditing]);

  const handleFormSubmit = async (values: FieldValues) => {
    if (values) {
      // Log the operation type at the start
      if (isEditing) {
        console.log("✏️ EDITING PRODUCT - Starting form submission:", {
          productId,
          productName: product?.name || product?.title,
          operation: "UPDATE",
        });
      } else {
        console.log("➕ CREATING PRODUCT - Starting form submission:", {
          operation: "CREATE",
        });
      }

      // For creating new products, validate required selections
      if (!isEditing) {
        console.log("🔍 CREATE MODE - Validating required fields:", {
          hasCategory: selectedIds.length > 0 || !!values.categoryId,
          hasBrand: selectedBrandIds.length > 0 || !!values.brandId,
          hasFiles: !!values.files,
        });

        if (!selectedIds.length && !values.categoryId) {
          console.log("❌ CREATE MODE - Missing category");
          toast.error("Please select a category.");
          return;
        }

        if (!selectedBrandIds.length && !values.brandId) {
          console.log("❌ CREATE MODE - Missing brand");
          toast.error("Please select a brand.");
          return;
        }

        // Check if files are provided for new products
        if (!values.files) {
          console.log("❌ CREATE MODE - Missing files");
          toast.error("Please upload at least one image.");
          return;
        }
      } else {
        console.log(
          "🔍 EDIT MODE - Optional validation (all fields optional):",
          {
            hasName: !!values.name,
            hasDescription: !!values.description,
            hasPrice:
              values.price !== undefined &&
              values.price !== null &&
              values.price !== "",
            hasStock:
              values.stockQuantity !== undefined &&
              values.stockQuantity !== null &&
              values.stockQuantity !== "",
            hasFiles: !!values.files,
            hasCategory: selectedIds.length > 0 || !!values.categoryId,
            hasBrand: selectedBrandIds.length > 0 || !!values.brandId,
          }
        );

        // Additional logging for edit mode files
        if (values.files) {
          console.log("🔍 EDIT MODE - Files detected:", {
            filesValue: values.files,
            isArray: Array.isArray(values.files),
            length: Array.isArray(values.files)
              ? values.files.length
              : "not array",
          });
        } else {
          console.log(
            "🔍 EDIT MODE - No new files uploaded (keeping existing images)"
          );
        }
      }

      // Format values - only include non-empty values for editing
      const formattedValues: any = {};

      console.log(
        `📝 ${isEditing ? "EDIT" : "CREATE"} MODE - Processing form values:`,
        values
      );

      // Only include fields that have values or are being updated
      if (values.name && values.name.trim()) {
        formattedValues.name = capitalizeFirstLetter(values.name);
        console.log(
          `✅ ${isEditing ? "EDIT" : "CREATE"} MODE - Added name:`,
          formattedValues.name
        );
      }

      if (values.description && values.description.trim()) {
        formattedValues.description = values.description;
      }

      // Handle price - only include if it's a valid positive number
      if (
        values.price !== undefined &&
        values.price !== null &&
        values.price !== ""
      ) {
        const priceValue = Number(values.price);
        if (!isNaN(priceValue) && priceValue > 0) {
          formattedValues.price = priceValue;
        }
      }

      // Handle stock quantity - only include if it's a valid non-negative integer
      if (
        values.stockQuantity !== undefined &&
        values.stockQuantity !== null &&
        values.stockQuantity !== ""
      ) {
        const stockValue = Number(values.stockQuantity);
        if (!isNaN(stockValue) && stockValue >= 0) {
          formattedValues.stockQuantity = stockValue;
        }
      }

      if (
        values.onStock !== undefined &&
        values.onStock !== null &&
        values.onStock !== ""
      ) {
        formattedValues.onStock = values.onStock === "true";
      }

      // Handle category and brand selection
      if (selectedIds.length > 0) {
        formattedValues.categoryId = selectedIds[0];
      } else if (values.categoryId) {
        formattedValues.categoryId = values.categoryId;
      }

      if (selectedBrandIds.length > 0) {
        formattedValues.brandId = selectedBrandIds[0];
      } else if (values.brandId) {
        formattedValues.brandId = values.brandId;
      }

      // Handle files - only include if provided
      if (values.files) {
        formattedValues.files = values.files;
        console.log("📁 Files being processed:", {
          filesCount: Array.isArray(values.files) ? values.files.length : 1,
          filesType: typeof values.files,
          fileNames: Array.isArray(values.files)
            ? values.files.map((f: File) => f.name)
            : values.files?.name || "unknown",
          fileSizes: Array.isArray(values.files)
            ? values.files.map((f: File) => f.size)
            : values.files?.size || 0,
          fileTypes: Array.isArray(values.files)
            ? values.files.map((f: File) => f.type)
            : values.files?.type || "unknown",
        });
      } else {
        console.log("⚠️ No files provided in form values");
      }

      console.log("🚀 Final formatted values:", formattedValues);

      // Create FormData with direct field mapping (not JSON data field)
      const data = new FormData();

      // Append each field directly to FormData
      Object.keys(formattedValues).forEach((key) => {
        if (key !== "files") {
          data.append(key, formattedValues[key]);
          console.log(
            `📝 Added field to FormData: ${key} = ${formattedValues[key]}`
          );
        }
      });

      // Handle files separately
      if (formattedValues.files) {
        if (Array.isArray(formattedValues.files)) {
          formattedValues.files.forEach((file: File) => {
            data.append("file", file);
            console.log(`📁 Added file to FormData: ${file.name}`);
          });
        } else {
          data.append("file", formattedValues.files);
          console.log(
            `📁 Added single file to FormData: ${formattedValues.files.name}`
          );
        }
      }

      // Detailed FormData inspection
      console.log("📦 FormData created for backend:");
      console.log("- Has 'data' field:", data.has("data"));
      console.log("- Has 'file' field:", data.has("file"));
      console.log("- Data content:", data.get("data"));

      // Log all files in FormData
      const allFiles = data.getAll("file");
      console.log("- Number of files in FormData:", allFiles.length);
      allFiles.forEach((file, index) => {
        if (file instanceof File) {
          console.log(`- File ${index + 1}:`, {
            name: file.name,
            size: file.size,
            type: file.type,
          });
        }
      });

      // Log all FormData entries
      console.log("📋 All FormData entries:");
      const entries = Array.from(data.entries());
      for (let i = 0; i < entries.length; i++) {
        const [key, value] = entries[i];
        if (value instanceof File) {
          console.log(`- ${key}: File(${value.name}, ${value.size} bytes)`);
        } else {
          console.log(`- ${key}:`, value);
        }
      }

      try {
        let res;
        if (productId) {
          // Update existing product
          console.log("🔄 PATCH REQUEST - Updating product:", {
            productId,
            endpoint: `PATCH /products/${productId}`,
            hasFiles: data.has("file"),
            formDataFields: Array.from(data.keys()),
            formDataEntries: Object.fromEntries(
              Array.from(data.entries()).map(([key, value]) => [
                key,
                value instanceof File ? `File(${value.name})` : value,
              ])
            ),
          });
          res = await updateProduct({
            id: productId,
            body: data, // Use the modified payload for update as well
          }).unwrap();
          console.log("✅ PATCH RESPONSE - Update successful:", res);
        } else {
          // Create new product
          console.log("➕ POST REQUEST - Creating new product:", {
            endpoint: "POST /products",
            hasFiles: data.has("file"),
            formDataFields: Array.from(data.keys()),
            formDataEntries: Object.fromEntries(
              Array.from(data.entries()).map(([key, value]) => [
                key,
                value instanceof File ? `File(${value.name})` : value,
              ])
            ),
          });
          res = await createProduct(data).unwrap();
          console.log("✅ POST RESPONSE - Create successful:", res);
        }

        // Check for success in various possible response structures
        const hasId = res?.id || res?.data?.id;
        const isSuccess = hasId || res?.success || res?.data?.success || res;

        if (isSuccess) {
          toast.success(
            `Product ${productId ? "updated" : "created"} successfully!`
          );
          setOpen(false);
          // Reset form and states after successful operation
          form.reset();
          setSelectedIds([]);
          setSelectedBrandIds([]);
          setPreviewImages([]);
        } else {
          toast.error("Failed to save product. Please try again.");
        }
      } catch (err) {
        // More detailed error handling
        const errorMessage = err as any;
        if (errorMessage?.data?.message) {
          toast.error(errorMessage.data.message);
        } else if (errorMessage?.message) {
          toast.error(errorMessage.message);
        } else {
          toast.error(
            `Failed to ${
              productId ? "update" : "create"
            } the product. Please check the console for details.`
          );
        }
      }
    }
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            {productId ? "Edit Product" : "Create New Product"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form} key={productId || "new"}>
          <form
            onSubmit={form.handleSubmit((data) => {
              handleFormSubmit(data);
            })}
            className="space-y-8"
          >
            {/* Grid Layout: Image Upload Section and Other Input Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column: Upload Product Images Section */}
              <div className="space-y-4">
                <div className="border rounded-lg p-6 bg-gray-50/50">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Product Images
                  </h3>
                  <EComFileUploader
                    name="files"
                    label="Upload Product Images"
                    className="w-full"
                    multiple={true}
                    accept="image/*"
                    maxSize={5 * 1024 * 1024} // 5MB
                    existingImage={
                      typeof product?.productImages === "string"
                        ? product.productImages
                        : Array.isArray(product?.productImages) &&
                          product.productImages.length > 0
                        ? product.productImages[0]
                        : undefined
                    }
                  />
                </div>
              </div>

              {/* Right Column: Other Input Sections */}
              <div className="space-y-6">
                <div className="border rounded-lg p-6 bg-gray-50/50">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Product Information
                  </h3>
                  <div className="grid grid-cols-1 gap-4">
                    <FormInput
                      name="name"
                      label="Product Name"
                      type="string"
                      className="w-full"
                    />

                    <FormInput
                      name="description"
                      label="Description"
                      className="w-full"
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormInput
                        name="price"
                        label="Price"
                        type="number"
                        className="w-full"
                      />

                      <FormInput
                        name="stockQuantity"
                        label="Stock Quantity"
                        type="number"
                        className="w-full"
                      />
                    </div>

                    <EComSelectField
                      items={[
                        { label: "Yes", value: "true" },
                        { label: "No", value: "false" },
                      ]}
                      name="onStock"
                      label="On Stock"
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="border rounded-lg p-6 bg-gray-50/50">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Categories & Brands
                  </h3>
                  <div className="space-y-4">
                    <CategorySelectChip
                      allCategories={allCategories}
                      selectedIds={selectedIds}
                      setSelectedIds={setSelectedIds}
                    />

                    <BrandSelectChip
                      allBrands={allBrands}
                      selectedIds={selectedBrandIds}
                      setSelectedIds={setSelectedBrandIds}
                      placeholder="Select brands..."
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center pt-6">
              <Button type="submit" className="w-full max-w-md">
                {productId ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default ProductModal;
