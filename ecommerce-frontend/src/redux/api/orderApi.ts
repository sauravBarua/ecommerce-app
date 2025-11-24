import { tagTypes } from "../tag-types";
import { baseApi } from "./baseApi";

export const orderApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    creteOrder: build.mutation({
      query: (data) => ({
        url: "/order",
        method: "POST",
        data,
      }),
      invalidatesTags: [tagTypes.order],
    }),
    getAllOrder: build.query({
      query: () => ({
        url: `/order`,
        method: "GET",
      }),
      providesTags: [tagTypes.order],
    }),
    getMyOrder: build.query({
      query: () => ({
        url: `/order/my-order`,
        method: "GET",
      }),
      providesTags: [tagTypes.order],
    }),
    UpdateOrderStatus: build.mutation({
      query: ({ id, data }) => ({
        url: `/order/${id}/status`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: [tagTypes.order],
    }),

    deleteOrder: build.mutation({
      query: (id) => ({
        url: `/order/delete/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [tagTypes.order],
    }),
  }),
});

export const {
  useCreteOrderMutation,
  useGetAllOrderQuery,
  useGetMyOrderQuery,
  useUpdateOrderStatusMutation,
  useDeleteOrderMutation,
} = orderApi;
