import getApiClient, { type ApiResponse } from "./client";
import type { Product, ProductVariant } from "./products";

export interface CartRecord {
  id: string;
  product_id: string;
  qty: number;
  variant_id?: string;
  variant?: ProductVariant | null;
  product?: Product;
}

export interface WishlistRecord {
  id: string;
  product_id: string;
  product?: Product;
}

const cartApi = {
  async get(token: string): Promise<CartRecord[]> {
    const { data } = await getApiClient().get<ApiResponse<CartRecord[]>>("/api/cart", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data.data;
  },
  async upsert(
    payload: { product_id: string; qty: number; variant_id?: string; variant?: ProductVariant },
    token: string,
  ): Promise<CartRecord> {
    const { data } = await getApiClient().post<ApiResponse<CartRecord>>("/api/cart", payload, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data.data;
  },
  async update(id: string, qty: number, token: string): Promise<CartRecord> {
    const { data } = await getApiClient().patch<ApiResponse<CartRecord>>(
      `/api/cart/${id}`,
      { qty },
      { headers: { Authorization: `Bearer ${token}` } },
    );
    return data.data;
  },
  async remove(id: string, token: string): Promise<void> {
    await getApiClient().delete(`/api/cart/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },
  async clear(token: string): Promise<void> {
    await getApiClient().delete("/api/cart", { headers: { Authorization: `Bearer ${token}` } });
  },
  async getWishlist(token: string): Promise<WishlistRecord[]> {
    const { data } = await getApiClient().get<ApiResponse<WishlistRecord[]>>("/api/wishlist", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data.data;
  },
  async addWish(product_id: string, token: string): Promise<WishlistRecord> {
    const { data } = await getApiClient().post<ApiResponse<WishlistRecord>>(
      "/api/wishlist",
      { product_id },
      { headers: { Authorization: `Bearer ${token}` } },
    );
    return data.data;
  },
  async removeWish(id: string, token: string): Promise<void> {
    await getApiClient().delete(`/api/wishlist/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },
};

export default cartApi;
