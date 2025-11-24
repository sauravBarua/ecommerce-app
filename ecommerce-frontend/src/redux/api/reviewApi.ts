import { tagTypes } from "../tag-types";
import { baseApi } from "./baseApi";

const reviewsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createReview: build.mutation({
      query: (data) => ({
        url: "/review",
        method: "POST",
        data,
      }),
      invalidatesTags: [tagTypes.reviews],
    }),

    getAllReviews: build.query({
      query: () => ({
        url: "/review",
        method: "GET",
      }),
      providesTags: [tagTypes.reviews],
    }),

    getProductReviews: build.query({
      query: (productId: string) => ({
        url: `/review/${productId}`,
        method: "GET",
      }),
      providesTags: [tagTypes.reviews],
    }),
  }),
});

export const {
  useCreateReviewMutation,
  useGetAllReviewsQuery,
  useGetProductReviewsQuery,
} = reviewsApi;
