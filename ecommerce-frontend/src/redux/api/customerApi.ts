import { baseApi } from "./baseApi";
import { tagTypes } from "../tag-types";
import { IMeta } from "@/types/common";
import { ICustomer } from "@/types/customer";

export const customerApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createCustomer: build.mutation({
      query: (data) => ({
        url: "/user/create-customer",
        method: "POST",
        contentType: "multipart/form-data",
        data,
      }),
      invalidatesTags: [tagTypes.customer],
    }),

    getAllCustomers: build.query({
      query: (arg: Record<string, any>) => ({
        url: "/customer",
        method: "GET",
        params: arg,
      }),
      transformResponse: (response: ICustomer[], meta: IMeta) => {
        return {
          doctors: response,
          meta,
        };
      },
      providesTags: [tagTypes.customer],
    }),

    deleteCustomer: build.mutation({
      query: (id) => ({
        url: `/customer/soft/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [tagTypes.customer],
    }),
    //get single customer
    getCustomer: build.query({
      query: (id: string | string[] | undefined) => ({
        url: `/customer/${id}`,
        method: "GET",
      }),
      providesTags: [tagTypes.customer],
    }),
    // update a customer
    updateCustomer: build.mutation({
      query: (data) => {
        return {
          url: `/customer/${data.id}`,
          method: "PATCH",
          data: data.body,
        };
      },
      invalidatesTags: [tagTypes.customer, tagTypes.user],
    }),
  }),
});

export const {
  useCreateCustomerMutation,
  useGetAllCustomersQuery,
  useGetCustomerQuery,
  useDeleteCustomerMutation,
  useUpdateCustomerMutation,
} = customerApi;
