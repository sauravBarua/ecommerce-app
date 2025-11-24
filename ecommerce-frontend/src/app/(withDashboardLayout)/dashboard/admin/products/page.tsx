"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  useDeleteProductMutation,
  useGetAllProductsQuery,
} from "@/redux/api/productApi";
import { useDebounced } from "@/redux/hooks";
import Image from "next/image";
import { IProduct } from "@/types/product";
import ProductModal from "./components/productModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pencil, Trash2 } from "lucide-react";
import { Pagination } from "@/components/Shared/Pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const ProductPage = () => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null
  );
  const [selectedProduct, setSelectedProduct] = useState<IProduct | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const productsPerPage = 10; // Number of products per page for admin

  const debouncedTerm = useDebounced({
    searchQuery: searchTerm,
    delay: 600,
  });

  const query: Record<string, any> = {
    page: currentPage,
    limit: productsPerPage,
  };

  if (!!debouncedTerm) {
    query["searchTerm"] = searchTerm;
  }

  const { data, isLoading } = useGetAllProductsQuery({ ...query });

  const [deleteProduct] = useDeleteProductMutation();

  // Use the transformed data structure: { products: IProduct[], meta: IMeta }
  const products = data?.products || [];
  const meta = data?.meta;

  // Calculate pagination info from meta data
  const totalPages = meta ? Math.ceil(meta.total / meta.limit) : 1;
  const totalItems = meta?.total || 0;
  const currentPageFromMeta = meta?.page || currentPage;

  // Handle search term changes
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset to first page when searching
  };

  // Handle page changes
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: string) => {
    try {
      console.log("Attempting to delete product with ID:", id);

      // Check if user is authenticated
      const authToken = localStorage.getItem("ecommerce-auth-token");
      console.log("Auth token exists:", !!authToken);

      const result = await deleteProduct(id).unwrap();
      console.log("Delete result:", result);

      toast.success("Product deleted successfully!!!");
    } catch (err) {
      // More detailed error handling
      console.error("Delete product error:", err);
      const errorMessage = err as any;

      // Log the full error structure
      console.error("Error details:", {
        status: errorMessage?.status,
        statusCode: errorMessage?.statusCode,
        data: errorMessage?.data,
        message: errorMessage?.message,
        originalStatus: errorMessage?.originalStatus,
      });

      // Check for authentication errors
      if (errorMessage?.status === 401 || errorMessage?.statusCode === 401) {
        toast.error("Authentication failed. Please login again.");
      } else if (
        errorMessage?.status === 403 ||
        errorMessage?.statusCode === 403
      ) {
        toast.error(
          "Permission denied. You don't have access to delete products."
        );
      } else if (
        errorMessage?.status === 404 ||
        errorMessage?.statusCode === 404
      ) {
        toast.error("Product not found. It may have already been deleted.");
      } else if (errorMessage?.data?.message) {
        toast.error(`Failed to delete: ${errorMessage.data.message}`);
      } else if (errorMessage?.message) {
        toast.error(`Failed to delete: ${errorMessage.message}`);
      } else if (errorMessage?.status) {
        toast.error(`Failed to delete: Server returned ${errorMessage.status}`);
      } else {
        toast.error(
          "Failed to delete the product. Please check the console for details."
        );
      }
    }
  };

  const handleEditClick = (id: string) => {
    const productToEdit = products?.find(
      (product: IProduct) => product.id === id
    );
    if (productToEdit) {
      setSelectedProduct(productToEdit);
      setSelectedProductId(id);
      setIsModalOpen(true);
    }
  };

  const handleCreateClick = () => {
    // Reset selected product and product ID
    setSelectedProduct(null);
    setSelectedProductId(null);
    setIsModalOpen(true);
  };
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <Button onClick={handleCreateClick}>Create New Product</Button>
          <ProductModal
            open={isModalOpen}
            setOpen={setIsModalOpen}
            product={selectedProduct || undefined} // Convert null to undefined
            productId={selectedProductId}
          />
        </div>
        <Input
          onChange={handleSearchChange}
          placeholder="Search products"
          className="w-full sm:w-auto sm:max-w-sm"
          value={searchTerm}
        />
      </div>

      {/* Results Summary */}
      {!isLoading && totalItems > 0 && (
        <div className="flex justify-between items-center text-sm text-muted-foreground">
          <span>
            Showing {(currentPage - 1) * productsPerPage + 1}-
            {Math.min(currentPage * productsPerPage, totalItems)} of{" "}
            {totalItems} products
          </span>
          <span>
            Page {currentPage} of {totalPages}
          </span>
        </div>
      )}

      {!isLoading ? (
        products.length > 0 ? (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-center">Product Images</TableHead>
                  <TableHead className="text-center">Name</TableHead>
                  <TableHead className="text-center">Brand</TableHead>
                  <TableHead className="text-center">Category</TableHead>
                  <TableHead className="text-center">Description</TableHead>
                  <TableHead className="text-center">Stock Quantity</TableHead>
                  <TableHead className="text-center">On Stock</TableHead>
                  <TableHead className="text-center">Price</TableHead>
                  <TableHead className="text-center">Update</TableHead>
                  <TableHead className="text-center">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products?.map((product: IProduct) => (
                  <TableRow key={product.id}>
                    <TableCell className="text-center">
                      <div className="flex justify-center items-center">
                        {Array.isArray(product.productImages) &&
                        product.productImages.length > 0 ? (
                          <div className="flex gap-1">
                            <Image
                              src={product.productImages[0]}
                              width={90}
                              height={90}
                              alt="Product Image"
                              className="rounded object-cover"
                            />
                            {product.productImages.length > 1 && (
                              <div className="flex items-center justify-center w-6 h-6 bg-gray-200 rounded text-xs">
                                +{product.productImages.length - 1}
                              </div>
                            )}
                          </div>
                        ) : typeof product.productImages === "string" ? (
                          <Image
                            src={product.productImages}
                            width={90}
                            height={90}
                            alt="Product Image"
                            className="rounded object-cover"
                          />
                        ) : (
                          <Image
                            src="/placeholder-image.jpg"
                            width={90}
                            height={90}
                            alt="No Image"
                            className="rounded object-cover"
                          />
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {product.title || product.name}
                    </TableCell>
                    <TableCell className="text-center">
                      {product.brands?.name ||
                        product.brand?.name ||
                        product.productBrand ||
                        "N/A"}
                    </TableCell>
                    <TableCell className="text-center">
                      {product.categories?.name || "N/A"}
                    </TableCell>
                    <TableCell className="text-center">
                      {product.description}
                    </TableCell>
                    <TableCell className="text-center">
                      {product.stockQuantity}
                    </TableCell>
                    <TableCell className="text-center">
                      {product.onStock ? "Yes" : "No"}
                    </TableCell>
                    <TableCell className="text-center">
                      ${product.price}
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditClick(product.id)}
                        className="h-8 w-8 p-0"
                      >
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only">Edit product</span>
                      </Button>
                    </TableCell>
                    <TableCell className="text-center">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete product</span>
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Are you absolutely sure?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will
                              permanently delete the product &quot;
                              {product.title || product.name}&quot; and remove
                              all associated data from our servers.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(product.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete Product
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="flex justify-center py-12">
            <div className="text-center">
              <p className="text-muted-foreground">
                {searchTerm
                  ? `No products found for "${searchTerm}"`
                  : "No products available"}
              </p>
              {searchTerm && (
                <p className="text-sm text-muted-foreground mt-2">
                  Try adjusting your search terms
                </p>
              )}
            </div>
          </div>
        )
      ) : (
        <div className="flex justify-center py-8">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      )}

      {/* Pagination */}
      {!isLoading && totalPages > 1 && (
        <div className="mt-8">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            showFirstLast={totalPages > 7}
            maxVisiblePages={5}
            size="sm"
            className="justify-center"
          />
        </div>
      )}
    </div>
  );
};

export default ProductPage;
