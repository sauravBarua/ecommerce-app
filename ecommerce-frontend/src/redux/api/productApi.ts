import { baseApi } from "./baseApi";
import { tagTypes } from "../tag-types";
import { IMeta } from "@/types/common";
import { IProduct } from "@/types/product";

export const productApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createProduct: build.mutation({
      query: (data) => ({
        url: "/product/create-product",
        method: "POST",
        contentType: "multipart/form-data",
        data,
      }),
      invalidatesTags: [tagTypes.product],
    }),

    getAllProducts: build.query<
      { products: IProduct[]; meta: IMeta },
      Record<string, any>
    >({
      query: (arg) => ({
        url: "/product",
        method: "GET",
        params: arg,
      }),
      // transformResponse: (response: IProduct[], meta: IMeta) => ({
      //   products: response,
      //   meta,
      // }),
      transformResponse: (response: { data: IProduct[]; meta: IMeta }) => {
        return {
          products: response.data,
          meta: response.meta,
        };
      },

      providesTags: [tagTypes.product],
    }),

    getProductById: build.query<IProduct, string>({
      query: (id) => ({
        url: `/product/${id}`,
        method: "GET",
      }),
      transformResponse: (response: { data: IProduct }) => {
        return response.data;
      },
      providesTags: [tagTypes.product],
    }),

    deleteProduct: build.mutation<void, string>({
      query: (id) => ({
        url: `/product/${id}/delete`,
        method: "DELETE",
      }),
      invalidatesTags: [tagTypes.product],
    }),

    updateProduct: build.mutation({
      query: (data) => {
        return {
          url: `/product/${data.id}`,
          method: "PATCH",
          data: data.body,
        };
      },
      invalidatesTags: [tagTypes.product],
    }),
  }),
});

export const {
  useCreateProductMutation,
  useGetAllProductsQuery,
  useGetProductByIdQuery,
  useDeleteProductMutation,
  useUpdateProductMutation,
} = productApi;
