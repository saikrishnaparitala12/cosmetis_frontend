import getApiClient, { type ApiResponse } from "./client";
import { getAdminClient } from "./admin";

export interface Review {
  id: string;
  product_id: string;
  user_id?: string;
  reviewer_name?: string;
  rating: number;
  title?: string;
  body?: string;
  is_approved?: boolean;
  created_at?: string;
}

const reviewsApi = {
  getByProduct: async (productId: string): Promise<Review[]> => {
    const { data } = await getApiClient().get<ApiResponse<Review[]>>(`/api/products/${productId}/reviews`);
    return data.data;
  },
  adminGetByProduct: async (productId: string): Promise<Review[]> => {
    const { data } = await getAdminClient().get<ApiResponse<Review[]>>(`/api/admin/products/${productId}/reviews`);
    return data.data;
  },
  adminGetAll: async (): Promise<Review[]> => {
    const { data } = await getAdminClient().get<ApiResponse<Review[]>>("/api/reviews");
    return data.data;
  },
  create: async (
    payload: { product_id: string; rating: number; title?: string; body?: string },
    token: string,
  ): Promise<Review> => {
    const { data } = await getApiClient().post<ApiResponse<Review>>("/api/reviews", payload, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data.data;
  },
  adminCreate: async (payload: { product_id: string; rating: number; reviewer_name?: string; title?: string; body?: string }): Promise<Review> => {
    const { data } = await getAdminClient().post<ApiResponse<Review>>("/api/reviews", payload);
    return data.data;
  },
  adminDelete: async (id: string): Promise<void> => {
    await getAdminClient().delete(`/api/reviews/${id}`);
  },
};

export default reviewsApi;
