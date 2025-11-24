export interface ICustomer {
  id: string;
  name: string;
  email: string;
  profilePhoto?: string;
  address: string;
  file?: File | string; // Add the 'file' property
}
