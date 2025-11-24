interface IOrderItem {
  productId: string;
  quantity: number;
}

export interface ICreateOrderPayload {
  items: IOrderItem[];
}
