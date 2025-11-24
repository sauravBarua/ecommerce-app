import { tagTypes } from "../tag-types";
import { baseApi } from "./baseApi";

const categoriesApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createCategory: build.mutation({
      query: (data) => ({
        url: "/category",
        method: "POST",
        contentType: "multipart/form-data",
        data,
      }),
      invalidatesTags: [tagTypes.category],
    }),

    getAllcategories: build.query({
      query: () => ({
        url: "/category",
        method: "GET",
      }),
      transformResponse: (response: { data: any }) => {
        return response?.data;
      },
      providesTags: [tagTypes.category],
    }),

    deleteCategory: build.mutation({
      query: (id) => ({
        url: `/category/${id}/delete`,
        method: "DELETE",
      }),
      invalidatesTags: [tagTypes.category],
    }),
  }),
});

export const {
  useCreateCategoryMutation,
  useGetAllcategoriesQuery,
  useDeleteCategoryMutation,
} = categoriesApi;
