export interface BrandQuery {
  search?: string;
  page?: number | string;
  limit?: number | string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  [key: string]: unknown;
}
