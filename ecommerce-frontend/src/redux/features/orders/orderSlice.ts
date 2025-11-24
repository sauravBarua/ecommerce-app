import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface OrderItem {
  productId: string;
  quantity: number;
}

interface OrderState {
  itemData: OrderItem[];
}

const initialState: OrderState = {
  itemData: [], // ✅ Initialize as empty array
};

const orderSlice = createSlice({
  name: "order",
  initialState,
  reducers: {
    setOrderData: (state, action: PayloadAction<OrderItem[]>) => {
      state.itemData = action.payload ?? []; // ✅ Ensure itemData is always an array
    },
    clearOrderData: (state) => {
      state.itemData = [];
    },
  },
});

export const { setOrderData, clearOrderData } = orderSlice.actions;
export default orderSlice.reducer;
