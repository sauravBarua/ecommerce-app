import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { IProduct } from "@/types/product";

interface ICard {
  products: IProduct[];
  total: number;
}

const initialState: ICard = {
  products: [],
  total: 0,
};

const cardSlice = createSlice({
  name: "card",
  initialState,
  reducers: {
    addToCard: (state, action: PayloadAction<IProduct>) => {
      const existing = state.products.find(
        (product) => product.id === action.payload.id
      );

      if (existing) {
        existing.quantity = (existing.quantity ?? 0) + 1;
      } else {
        state.products.push({ ...action.payload, quantity: 1 });
      }

      state.total += action.payload.price;
    },
    removeOne: (state, action: PayloadAction<IProduct>) => {
      const existing = state.products.find(
        (product) => product.id === action.payload.id
      );

      if (existing && existing.quantity > 1) {
        existing.quantity -= 1;
        state.total = Math.max(0, state.total - existing.price);
      } else {
        state.products = state.products.filter(
          (product) => product.id !== action.payload.id
        );
      }
    },
    updateQuantity: (
      state,
      action: PayloadAction<{ id: string; type: "increment" | "decrement" }>
    ) => {
      const product = state.products.find((p) => p.id === action.payload.id);

      if (product) {
        if (action.payload.type === "increment") {
          product.quantity += 1;
          state.total += product.price;
        } else if (
          action.payload.type === "decrement" &&
          product.quantity > 1
        ) {
          product.quantity = Math.max(1, product.quantity - 1);
          state.total = Math.max(0, state.total - product.price);
        }
      }
    },
    removeFromCard: (state, action: PayloadAction<{ id: string }>) => {
      const product = state.products.find((p) => p.id === action.payload.id);
      if (product) {
        state.total = Math.max(
          0,
          state.total - product.price * product.quantity
        );
      }
      state.products = state.products.filter(
        (product) => product.id !== action.payload.id
      );
    },
    clearCard: (state) => {
      state.products = [];
      state.total = 0;
    },
  },
});

export const {
  addToCard,
  removeFromCard,
  removeOne,
  updateQuantity,
  clearCard,
} = cardSlice.actions;
export default cardSlice.reducer;
