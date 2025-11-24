export interface IProduct {
  id: string;
  title: string;
  name?: string; // Backend field name
  productBrand: string;
  brandId?: string;
  productImages?: string | string[]; // Can be single string or array
  description: string;
  price: number;
  stockQuantity: number;
  quantity: number;
  onStock: boolean;
  averageRating?: number;
  categoriesId: string; // Keep for frontend compatibility
  categoryId?: string; // Backend field name
  files?: File[] | string[]; // Array of files for multiple images
  // Nested objects from API response
  categories?: {
    id: string;
    name: string;
    slug: string;
    description?: string;
    icon?: string;
  };
  brand?: {
    id: string;
    name: string;
    description?: string;
    icon?: string;
  };
  brands?: {
    id: string;
    name: string;
    logo?: string;
    isActive?: boolean;
    createdAt?: string;
    updatedAt?: string;
  };
}
