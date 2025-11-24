import { baseApi } from "./api/baseApi";
import cartReducer from "./features/products/cartSlice";
import orderReducer from "./features/orders/orderSlice";

export const reducer = {
  cart: cartReducer,
  order: orderReducer,
  [baseApi.reducerPath]: baseApi.reducer,
};
