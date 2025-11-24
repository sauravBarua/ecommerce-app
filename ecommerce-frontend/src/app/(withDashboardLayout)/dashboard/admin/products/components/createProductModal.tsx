// /* eslint-disable react-hooks/exhaustive-deps */
// import { useState, useEffect } from "react";
// import { useForm, FieldValues } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { z } from "zod";
// import { toast } from "sonner";

// // API imports
// import { useGetAllcategoriesQuery } from "@/redux/api/categoryApi";
// import { useGetAllBrandsQuery } from "@/redux/api/brandApi";
// import { useCreateProductMutation } from "@/redux/api/productApi";
// import { modifyPayload } from "@/utils/modifyPayload";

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

// // Define product validation schema for creating new products
// const createProductSchema = z.object({
//   name: z.string().min(1, "Product name is required"),
//   description: z.string().min(1, "Description is required"),
//   price: z.coerce.number().min(0, "Price must be a positive number"),
//   stockQuantity: z.coerce
//     .number()
//     .int()
//     .min(0, "Stock quantity must be a non-negative integer"),
//   onStock: z.string(),
//   categoryId: z.string().optional(),
//   brandId: z.string().optional(),
//   files: z.array(z.any()).min(1, "Please upload at least one image"),
// });

// type CreateProductFormValues = z.infer<typeof createProductSchema>;

// type TProps = {
//   open: boolean;
//   setOpen: React.Dispatch<React.SetStateAction<boolean>>;
// };

// const capitalizeFirstLetter = (value: string) => {
//   return value.charAt(0).toUpperCase() + value.slice(1);
// };

// const CreateProductModal = ({ open, setOpen }: TProps) => {
//   const { data: allCategories } = useGetAllcategoriesQuery(undefined);
//   const { data: allBrands } = useGetAllBrandsQuery(undefined);
//   const [selectedIds, setSelectedIds] = useState<string[]>([]);
//   const [selectedBrandIds, setSelectedBrandIds] = useState<string[]>([]);
//   const [createProduct] = useCreateProductMutation();

//   // Initialize form for creating products
//   const form = useForm<CreateProductFormValues>({
//     resolver: zodResolver(createProductSchema),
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

//   // Reset form when modal opens/closes
//   useEffect(() => {
//     if (open) {
//       // Reset for new product
//       setSelectedBrandIds([]);
//       setSelectedIds([]);
//       form.reset({
//         name: "",
//         description: "",
//         price: 0,
//         stockQuantity: 0,
//         onStock: "false",
//         categoryId: "",
//         brandId: "",
//         files: undefined,
//       });
//     }
//   }, [form, open]);

//   const handleFormSubmit = async (values: FieldValues) => {
//     if (values) {
//       // Validate required selections
//       if (!selectedIds.length && !values.categoryId) {
//         toast.error("Please select a category.");
//         return;
//       }

//       if (!selectedBrandIds.length && !values.brandId) {
//         toast.error("Please select a brand.");
//         return;
//       }

//       // Check if files are provided
//       if (!values.files || values.files.length === 0) {
//         toast.error("Please upload at least one image.");
//         return;
//       }

//       // Format values
//       const formattedValues: any = {
//         name: capitalizeFirstLetter(values.name.trim()),
//         description: values.description.trim(),
//         price: Number(values.price),
//         stockQuantity: Number(values.stockQuantity),
//         onStock: values.onStock === "true",
//       };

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

//       // Handle files
//       formattedValues.files = values.files;

//       const data = modifyPayload(formattedValues);

//       try {
//         const res = await createProduct(data).unwrap();

//         // Check for success
//         const hasId = res?.id || res?.data?.id;
//         const isSuccess = hasId || res?.success || res?.data?.success || res;

//         if (isSuccess) {
//           toast.success("Product created successfully!");
//           setOpen(false);
//           // Reset form and states after successful creation
//           form.reset();
//           setSelectedIds([]);
//           setSelectedBrandIds([]);
//         } else {
//           toast.error("Failed to create product. Please try again.");
//         }
//       } catch (err) {
//         // Error handling
//         const errorMessage = err as any;
//         if (errorMessage?.data?.message) {
//           toast.error(errorMessage.data.message);
//         } else if (errorMessage?.message) {
//           toast.error(errorMessage.message);
//         } else {
//           toast.error("Failed to create the product. Please try again.");
//         }
//       }
//     }
//   };

//   return (
//     <Dialog open={open} onOpenChange={setOpen}>
//       <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
//         <DialogHeader>
//           <DialogTitle className="text-xl font-semibold">
//             Create New Product
//           </DialogTitle>
//         </DialogHeader>

//         <Form {...form}>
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
//                   label="Upload Product Images"
//                   className="w-full"
//                   multiple={true}
//                   accept="image/*"
//                   maxSize={5 * 1024 * 1024} // 5MB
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
//                 Create Product
//               </Button>
//             </div>
//           </form>
//         </Form>
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default CreateProductModal;
