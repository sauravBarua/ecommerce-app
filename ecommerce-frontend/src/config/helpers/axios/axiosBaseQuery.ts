import { IMeta } from "@/types";
import type { BaseQueryFn } from "@reduxjs/toolkit/query";

import type { AxiosRequestConfig, AxiosError } from "axios";
import { instance as axiosInstance } from "./axiosInstance";

export const axiosBaseQuery =
  (
    { baseUrl }: { baseUrl: string } = { baseUrl: "" }
  ): BaseQueryFn<
    {
      url: string;
      method?: AxiosRequestConfig["method"];
      data?: AxiosRequestConfig["data"];
      params?: AxiosRequestConfig["params"];
      headers?: AxiosRequestConfig["headers"];
      meta?: IMeta;
      contentType?: string;
    },
    unknown,
    unknown
  > =>
  async ({ url, method, data, params, headers, contentType }) => {
    try {
      // Don't set Content-Type for FormData - let browser set it with boundary
      const requestHeaders: any = { ...headers };
      if (contentType && !(data instanceof FormData)) {
        requestHeaders["Content-Type"] = contentType;
      } else if (!contentType && !(data instanceof FormData)) {
        requestHeaders["Content-Type"] = "application/json";
      }

      const result = await axiosInstance({
        url: baseUrl + url,
        method,
        data,
        params,
        headers: requestHeaders,
      });

      // Return in RTK Query format with proper data structure
      return { data: result.data };
    } catch (axiosError) {
      const err = axiosError as AxiosError;
      
      return {
        error: {
          status: err.response?.status,
          data: err.response?.data || err.message,
        },
      };
    }
  };
