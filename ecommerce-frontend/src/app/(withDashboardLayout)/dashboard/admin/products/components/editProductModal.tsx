// /* eslint-disable react-hooks/exhaustive-deps */
// import { useState, useEffect } from "react";
// import { useForm, FieldValues } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { z } from "zod";
// import { toast } from "sonner";

// // API imports
// import { useGetAllcategoriesQuery } from "@/redux/api/categoryApi";
// import { useGetAllBrandsQuery } from "@/redux/api/brandApi";
// import { useUpdateProductMutation } from "@/redux/api/productApi";
// import { modifyPayload } from "@/utils/modifyPayload";
// import { IProduct } from "@/types/product";

// // UI components
// import { Button } from "@/components/ui/button";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import { Form } from "@/components/ui/form";

// // Form components
// import CategorySelectChip from "./CategorySelectChip";
// import BrandSelectChip from "./BrandSelectChip";
// import EComSelectField from "@/widgets/forms/EComSelectField";
// import FormInput from "@/widgets/forms/FormInput";
// import EComFileUploader from "@/widgets/forms/EComFileUploader";

// // Define product validation schema for editing products (all fields optional)
// const editProductSchema = z
//   .object({
//     name: z.string().optional(),
//     description: z.string().optional(),
//     price: z.coerce.number().optional(),
//     stockQuantity: z.coerce.number().int().optional(),
//     onStock: z.string().optional(),
//     categoryId: z.string().optional(),
//     brandId: z.string().optional(),
//     files: z.any().optional(),
//   })
//   .partial();

// type EditProductFormValues = z.infer<typeof editProductSchema>;

// type TProps = {
//   open: boolean;
//   setOpen: React.Dispatch<React.SetStateAction<boolean>>;
//   product?: IProduct | undefined;
//   productId?: string | null;
// };

// const capitalizeFirstLetter = (value: string) => {
//   return value.charAt(0).toUpperCase() + value.slice(1);
// };

// const EditProductModal = ({ open, setOpen, product, productId }: TProps) => {
//   const { data: allCategories } = useGetAllcategoriesQuery(undefined);
//   const { data: allBrands } = useGetAllBrandsQuery(undefined);
//   const [selectedIds, setSelectedIds] = useState<string[]>(
//     product?.categoriesId || product?.categoryId
//       ? [product.categoriesId || product.categoryId!]
//       : []
//   );
//   const [selectedBrandIds, setSelectedBrandIds] = useState<string[]>(
//     product?.brandId ? [product.brandId] : []
//   );
//   const [updateProduct] = useUpdateProductMutation();
//   const [previewImages, setPreviewImages] = useState<string[]>(
//     Array.isArray(product?.productImages)
//       ? product.productImages
//       : product?.productImages
//       ? [product.productImages]
//       : []
//   );

//   // Initialize form for editing products
//   const form = useForm<EditProductFormValues>({
//     resolver: zodResolver(editProductSchema),
//     defaultValues: {
//       name: "",
//       description: "",
//       price: 0,
//       stockQuantity: 0,
//       onStock: "false",
//       categoryId: "",
//       brandId: "",
//       files: undefined,
//     },
//   });

//   // Update form values when product changes or modal opens
//   useEffect(() => {
//     if (open && product && productId) {
//       // Update brand selection
//       setSelectedBrandIds(product.brandId ? [product.brandId] : []);

//       // Update category selection
//       setSelectedIds(
//         product.categoriesId || product.categoryId
//           ? [product.categoriesId || product.categoryId!]
//           : []
//       );

//       // Update preview images
//       const existingImages = Array.isArray(product.productImages)
//         ? product.productImages
//         : product.productImages
//         ? [product.productImages]
//         : [];
//       setPreviewImages(existingImages);

//       // Reset form with product data for editing
//       form.reset({
//         name: product.title || product.name || "",
//         description: product.description || "",
//         price: product.price || 0,
//         stockQuantity: product.stockQuantity || 0,
//         onStock: product.onStock?.toString() || "false",
//         categoryId: product.categoriesId || product.categoryId || "",
//         brandId: product.brandId || "",
//         files: undefined,
//       });
//     }
//   }, [product, form, open, productId]);

//   const handleFormSubmit = async (values: FieldValues) => {
//     if (values && productId) {
//       // Format values - only include non-empty values for editing
//       const formattedValues: any = {};

//       // Only include fields that have values or are being updated
//       if (values.name && values.name.trim()) {
//         formattedValues.name = capitalizeFirstLetter(values.name);
//       }

//       if (values.description && values.description.trim()) {
//         formattedValues.description = values.description;
//       }

//       // Handle price - only include if it's a valid positive number
//       if (
//         values.price !== undefined &&
//         values.price !== null &&
//         values.price !== ""
//       ) {
//         const priceValue = Number(values.price);
//         if (!isNaN(priceValue) && priceValue > 0) {
//           formattedValues.price = priceValue;
//         }
//       }

//       // Handle stock quantity - only include if it's a valid non-negative integer
//       if (
//         values.stockQuantity !== undefined &&
//         values.stockQuantity !== null &&
//         values.stockQuantity !== ""
//       ) {
//         const stockValue = Number(values.stockQuantity);
//         if (!isNaN(stockValue) && stockValue >= 0) {
//           formattedValues.stockQuantity = stockValue;
//         }
//       }

//       if (
//         values.onStock !== undefined &&
//         values.onStock !== null &&
//         values.onStock !== ""
//       ) {
//         formattedValues.onStock = values.onStock === "true";
//       }

//       // Handle category and brand selection
//       if (selectedIds.length > 0) {
//         formattedValues.categoryId = selectedIds[0];
//       } else if (values.categoryId) {
//         formattedValues.categoryId = values.categoryId;
//       }

//       if (selectedBrandIds.length > 0) {
//         formattedValues.brandId = selectedBrandIds[0];
//       } else if (values.brandId) {
//         formattedValues.brandId = values.brandId;
//       }

//       // Handle files - include new images if provided
//       if (values.files && values.files.length > 0) {
//         formattedValues.files = values.files;
//         console.log("📤 Processing files for UPDATE");
//         console.log("📁 Files to upload:", values.files.length);

//         // Log file details for debugging
//         values.files.forEach((file: any, index: number) => {
//           console.log(`📄 File ${index + 1}:`, {
//             name: file.name,
//             size: file.size,
//             type: file.type,
//           });
//         });
//       }

//       const data = modifyPayload(formattedValues);

//       // Debug: Check if files are being included in the payload
//       if (values.files && values.files.length > 0) {
//         console.log("🔍 Files included in payload for UPDATE");
//         console.log("📁 Number of files:", values.files.length);
//         console.log("📋 FormData check:", data instanceof FormData);
//       }

//       try {
//         const res = await updateProduct({
//           id: productId,
//           body: data,
//         }).unwrap();

//         // Check for success
//         const hasId = res?.id || res?.data?.id;
//         const isSuccess = hasId || res?.success || res?.data?.success || res;

//         if (isSuccess) {
//           console.log("✅ Product update successful:", res);

//           // Log the new image URLs to confirm they changed
//           if (res?.data?.productImages) {
//             console.log("🆕 Updated product images:", res.data.productImages);
//           }

//           toast.success("Product updated successfully!");
//           setOpen(false);
//           // Reset form and states after successful update
//           form.reset();
//           setSelectedIds([]);
//           setSelectedBrandIds([]);
//           setPreviewImages([]);
//         } else {
//           toast.error("Failed to update product. Please try again.");
//         }
//       } catch (err) {
//         // Error handling
//         const errorMessage = err as any;
//         if (errorMessage?.data?.message) {
//           toast.error(errorMessage.data.message);
//         } else if (errorMessage?.message) {
//           toast.error(errorMessage.message);
//         } else {
//           toast.error("Failed to update the product. Please try again.");
//         }
//       }
//     }
//   };

//   return (
//     <Dialog open={open} onOpenChange={setOpen}>
//       <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
//         <DialogHeader>
//           <DialogTitle className="text-xl font-semibold">
//             Edit Product
//           </DialogTitle>
//         </DialogHeader>

//         <Form {...form} key={productId || "edit"}>
//           <form
//             onSubmit={form.handleSubmit((data) => {
//               handleFormSubmit(data);
//             })}
//             className="space-y-6"
//           >
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <div className="space-y-4">
//                 <EComFileUploader
//                   name="files"
//                   label="Upload New Product Images"
//                   className="w-full"
//                   multiple={true}
//                   accept="image/*"
//                   maxSize={5 * 1024 * 1024} // 5MB
//                   existingImage={
//                     typeof product?.productImages === "string"
//                       ? product.productImages
//                       : Array.isArray(product?.productImages) &&
//                         product.productImages.length > 0
//                       ? product.productImages[0]
//                       : undefined
//                   }
//                 />
//               </div>

//               <div className="space-y-4">
//                 <FormInput
//                   name="name"
//                   label="Product Name"
//                   type="string"
//                   className="w-full"
//                 />
//               </div>

//               <div className="space-y-4">
//                 <FormInput
//                   name="description"
//                   label="Description"
//                   className="w-full"
//                 />
//               </div>

//               <div className="space-y-4">
//                 <FormInput
//                   name="price"
//                   label="Price"
//                   type="number"
//                   className="w-full"
//                 />
//               </div>

//               <div className="space-y-4">
//                 <FormInput
//                   name="stockQuantity"
//                   label="Stock Quantity"
//                   type="number"
//                   className="w-full"
//                 />
//               </div>

//               <div className="space-y-4">
//                 <EComSelectField
//                   items={[
//                     { label: "Yes", value: "true" },
//                     { label: "No", value: "false" },
//                   ]}
//                   name="onStock"
//                   label="On Stock"
//                   className="w-full"
//                 />
//               </div>

//               <div className="space-y-4">
//                 <CategorySelectChip
//                   allCategories={allCategories}
//                   selectedIds={selectedIds}
//                   setSelectedIds={setSelectedIds}
//                 />
//               </div>

//               <div className="space-y-4">
//                 <BrandSelectChip
//                   allBrands={allBrands}
//                   selectedIds={selectedBrandIds}
//                   setSelectedIds={setSelectedBrandIds}
//                   placeholder="Select brands..."
//                 />
//               </div>
//             </div>

//             <div className="flex justify-center pt-6">
//               <Button type="submit" className="w-full max-w-md">
//                 Update Product
//               </Button>
//             </div>
//           </form>
//         </Form>
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default EditProductModal;
