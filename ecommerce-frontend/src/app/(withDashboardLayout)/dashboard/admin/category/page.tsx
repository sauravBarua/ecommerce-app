"use client";
import { useState } from "react";
import { toast } from "sonner";
import {
  useDeleteCategoryMutation,
  useGetAllcategoriesQuery,
} from "@/redux/api/categoryApi";
import CategoryModal from "./components/CategoryModal";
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

const CategoriesPage = () => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const { data, isLoading } = useGetAllcategoriesQuery({});
  const [deleteCategory] = useDeleteCategoryMutation();

  // Debug log to see what data we're getting
  console.log("Categories data:", data);

  const handleDelete = async (id: string) => {
    try {
      const res = await deleteCategory(id).unwrap();
      if (res?.id) {
        toast.success("Category deleted successfully!!!");
      }
    } catch (err) {
      console.error((err as any).message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <Button onClick={() => setIsModalOpen(true)}>Create Category</Button>
        <Input
          placeholder="Search Categories"
          className="w-full sm:w-auto sm:max-w-sm"
        />
      </div>

      <CategoryModal open={isModalOpen} setOpen={setIsModalOpen} />

      {!isLoading ? (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-center">Name</TableHead>
                <TableHead className="text-center">Icon</TableHead>
                <TableHead className="text-center">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.map((category: any) => (
                <TableRow key={category.id}>
                  <TableCell className="text-center font-medium">
                    {category.name}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center items-center">
                      {category.icon ? (
                        <Image
                          src={category.icon}
                          width={30}
                          height={30}
                          alt={`${category.name} icon`}
                          className="rounded"
                          onError={(e) => {
                            console.log("Image load error for:", category.icon);
                          }}
                        />
                      ) : (
                        <div className="w-[30px] h-[30px] bg-gray-200 rounded flex items-center justify-center">
                          <span className="text-xs text-gray-500">No Icon</span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(category.id)}
                      className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Delete category</span>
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

export default CategoriesPage;
