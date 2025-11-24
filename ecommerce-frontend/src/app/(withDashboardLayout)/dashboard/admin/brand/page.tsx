"use client";
import { useState } from "react";
import { toast } from "sonner";
import {
  useDeleteBrandMutation,
  useGetAllBrandsQuery,
} from "@/redux/api/brandApi";
import BrandModal from "./components/BrandModal";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Trash2 } from "lucide-react";

const BrandsPage = () => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const { data, isLoading } = useGetAllBrandsQuery({});

  const [deleteBrand] = useDeleteBrandMutation();

  const handleDelete = async (id: string) => {
    try {
      const res = await deleteBrand(id).unwrap();
      if (res?.id) {
        toast.success("Brand deleted successfully!!!");
      }
    } catch (err) {
      console.error((err as any).message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <Button onClick={() => setIsModalOpen(true)}>Create Brand</Button>
        <Input
          placeholder="Search Brands"
          className="w-full sm:w-auto sm:max-w-sm"
        />
      </div>

      <BrandModal open={isModalOpen} setOpen={setIsModalOpen} />

      {!isLoading ? (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-center">Name</TableHead>
                <TableHead className="text-center">Logo</TableHead>
                <TableHead className="text-center">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.map((brand: any) => (
                <TableRow key={brand.id}>
                  <TableCell className="text-center font-medium">
                    {brand.name}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center items-center">
                      <Image
                        src={brand.icon || brand.logo}
                        width={30}
                        height={30}
                        alt="logo"
                        className="rounded"
                      />
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(brand.id)}
                      className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Delete brand</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="flex justify-center py-8">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      )}
    </div>
  );
};

export default BrandsPage;
