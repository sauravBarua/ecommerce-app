export interface ICategory {
  id: string;
  name: string;
  title?: string; // Keep for backward compatibility
  slug: string;
  description?: string;
  icon?: string;
}
