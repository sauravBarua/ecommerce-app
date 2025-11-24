export interface IPaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface IPaginationResult {
  page: number;
  limit: number;
  skip: number;
  sortBy: string;
  sortOrder: "asc" | "desc";
}

export interface IFilterOptions {
  searchTerm?: string;
  [key: string]: any;
}

export interface IFilterableFields {
  searchableFields: string[];
  filterableFields: string[];
  relationalFields?: string[];
  relationalFieldsMapper?: { [key: string]: string };
}
