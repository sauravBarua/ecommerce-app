import { tagTypes } from "../tag-types";
import { baseApi } from "./baseApi";

const brandsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createBrand: build.mutation({
      query: (data) => ({
        url: "/brand",
        method: "POST",
        contentType: "multipart/form-data",
        data,
      }),
      invalidatesTags: [tagTypes.brand],
    }),

    getAllBrands: build.query({
      query: () => ({
        url: "/brand",
        method: "GET",
      }),
      transformResponse: (response: { data: any }) => {
        return response?.data;
      },
      providesTags: [tagTypes.brand],
    }),

    deleteBrand: build.mutation({
      query: (id) => ({
        url: `/brand/${id}/delete`,
        method: "DELETE",
      }),
      invalidatesTags: [tagTypes.brand],
    }),
  }),
});

export const {
  useCreateBrandMutation,
  useGetAllBrandsQuery,
  useDeleteBrandMutation,
} = brandsApi;
