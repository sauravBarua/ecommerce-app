import { ICategory } from "../Category/category.interface";

export type IProductFilterRequest = {
  title?: string;
  name?: string;
  description?: string;
  searchTerm?: string;
  stockQuantity?: number;
  onStock?: boolean;
  price?: number;
  categories?: string;
  category?: string;
  slug?: string;
};

export type Icategories = {
  categoriesId: string;
  isDeleted?: null;
};

export interface ICreateProductInput {
  name: string;
  description: string;
  brandId: string;
  price: number;
  stockQuantity: number;
  onStock: boolean;
  categoryId: string;
  slug?: string; // Optional as it can be auto-generated
}
